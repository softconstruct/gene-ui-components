import React, { FC, useLayoutEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames";
import Highcharts from "highcharts";
import highchartsTreemap from "highcharts/modules/treemap";
import HighchartsReact from "highcharts-react-official";

// Components
import Loader from "@components/atoms/Loader";
import Empty from "@components/molecules/Empty";

import ChartLegend from "@internal/components/ChartLegend";
import ChartSubtitle from "@internal/components/ChartSubtitle";
import ChartTooltip, { IChartTooltipItem } from "@internal/components/ChartTooltip";

// Helpers
import {
    getDefaultGroupedChartSeriesColorToken,
    mergeChartOptions,
    resolveChartSeriesColor,
    resolveGroupedChartSeriesColor
} from "../../../helpers/charts";

// Styles
import "./TreeMap.scss";

interface ITreeMapSeries {
    /**
     * Item name shown on its block and in the tooltip. Channel names are also shown in the legend.
     */
    name: string;
    /**
     * Numeric value of the item. Its block is sized by its share of its siblings.
     * Ignored when `subChannels` is passed: the item then takes the sum of its sub-channel values.
     */
    value?: number;
    /**
     * Optional item color. Channels default to the grouped chart accent palette; nested items default to
     * their parent's color, a step lighter on each nesting level.
     * CSS variables / custom-property names are resolved through a DOM probe for Highcharts.
     */
    color?: string;
    /**
     * Optional breakdown of the item, nested to any depth. An item with sub-channels is drawn as a titled
     * group of blocks inside its parent, on every level. Clicking a group, or a block inside it, renders
     * that group on the whole plot under the titles of all its parents; clicking a parent there opens it,
     * clicking the group goes one level back.
     */
    subChannels?: ITreeMapSeries[];
}

interface ITreeMapProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Channels of the tree map, one block per item. Pass `subChannels` on an item to break it down.
     */
    series?: ITreeMapSeries[];
    /**
     * Optional subtitle rendered above the chart body.
     */
    subtitle?: string;
    /**
     * Shows the external chart legend under the plot.
     */
    showLegend?: boolean;
    /**
     * Displays the shared Loader instead of the plot.
     */
    loading?: boolean;
    /**
     * Loader supporting text.
     */
    loadingText?: string;
    /**
     * Empty state title. Forwarded to `Empty`.
     */
    emptyTitle?: string;
    /**
     * Empty state description. Forwarded to `Empty`.
     */
    emptyDescription?: string;
    /**
     * Label of the legend toggle shown when legend items wrap past one row and the legend is collapsed.
     * Either a string, or a function that receives the number of hidden items, so translations can handle
     * plural forms and word order.
     * @default (hiddenCount) => `Show ${hiddenCount} more`
     */
    legendShowMoreText?: string | ((hiddenCount: number) => string);
    /**
     * Label of the legend toggle while the legend is expanded.
     * @default "Show less"
     */
    legendShowLessText?: string;
    /**
     * Formats a value for the block label and the tooltip. Receives the raw value and its share (0–100):
     * a channel's share of the visible total, a sub-channel's share of its parent. Returns the display string.
     * @default (value) => `${value}`
     */
    valueFormatter?: (value: number, percentage: number) => string;
    /**
     * Deep-merged Highcharts options override for chart-level tweaks (plotOptions, etc.).
     * Note: `series` is managed via the `series` prop and is ignored here, so the plot stays
     * in sync with the legend, tooltip, and visibility toggles.
     */
    options?: Highcharts.Options;
}

interface ITreeMapNode {
    name: string;
    value: number;
    color: string;
    children: ITreeMapNode[];
}

interface ITreeMapPointCustom {
    node: ITreeMapNode;
    parent?: ITreeMapNode;
    percentage?: number;
    isGroup?: boolean;
    target?: number[];
}

interface ITreeMapTooltipState {
    open: boolean;
    items: IChartTooltipItem[];
    pointIndex: number | null;
    left: number;
    top: number;
}

interface ITreeMapLayoutArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface ITreeMapLayoutSeries {
    yAxis: { len: number };
    squarified: (parent: ITreeMapLayoutArea, children: unknown[]) => ITreeMapLayoutArea[];
}

interface ITreeMapHighcharts {
    seriesTypes: { treemap: { prototype: Record<string, unknown> } };
}

type TreeMapPoint = Highcharts.Point & {
    dataLabel?: Highcharts.SVGElement;
    firePointEvent: (eventType: string) => void;
};

const CHANNEL_PADDING = 8;
const CHANNEL_HEADER_HEIGHT = 28;
const CHANNEL_HEADER_OFFSET = { x: 16, y: 4 };
const LABEL_LINE_HEIGHT = 20;
const SUB_CHANNEL_TINT = 0.14;
const SUB_CHANNELS_LAYOUT = "geneUISubChannels";
const CLICKABLE_CLASS = "treeMap__clickable";
const HOVER_BRIGHTNESS = 0.1;

const defaultValueFormatter = (value: number) => `${value}`;

const closedTooltip: ITreeMapTooltipState = { open: false, items: [], pointIndex: null, left: 0, top: 0 };

const getPointCustom = (point: Highcharts.Point) => point.options.custom as ITreeMapPointCustom | undefined;

const getValue = (item: ITreeMapSeries): number => {
    const total = (item.subChannels ?? []).reduce((sum, subChannel) => sum + Math.max(getValue(subChannel), 0), 0);

    return total > 0 ? total : (item.value ?? 0);
};

const getShade = (color: string, level: number) =>
    level ? String(Highcharts.color(color).tweenTo(Highcharts.color("#ffffff"), level * SUB_CHANNEL_TINT)) : color;

const resolveNode = (item: ITreeMapSeries, probe: HTMLElement | null, baseColor: string, level = 0): ITreeMapNode => ({
    name: item.name,
    value: getValue(item),
    color: getShade(baseColor, level),
    children: (item.subChannels ?? [])
        .filter((subChannel) => getValue(subChannel) > 0)
        .map((subChannel) => {
            const ownColor = subChannel.color && (resolveChartSeriesColor(probe, subChannel.color) || subChannel.color);

            return ownColor
                ? resolveNode(subChannel, probe, ownColor)
                : resolveNode(subChannel, probe, baseColor, level + 1);
        })
});

const getNode = (nodes: ITreeMapNode[], path: number[]) =>
    path.reduce<ITreeMapNode | undefined>(
        (node, index, depth) => (depth ? node?.children[index] : nodes[index]),
        undefined
    );

const getNodeId = (path: number[]) => `node-${path.join("-")}`;

const fitsChannelFrame = (width: number, height: number) =>
    width >= 2 * CHANNEL_PADDING + LABEL_LINE_HEIGHT &&
    height >= CHANNEL_HEADER_HEIGHT + CHANNEL_PADDING + LABEL_LINE_HEIGHT;

const getPoints = (
    nodes: ITreeMapNode[],
    hiddenIndexes: Record<number, boolean>,
    focusPath: number[],
    isRtl: boolean
): Highcharts.PointOptionsObject[] => {
    const visibleTotal = nodes.reduce((total, { value }, index) => (hiddenIndexes[index] ? total : total + value), 0);

    const getShare = (node: ITreeMapNode, parent?: ITreeMapNode) =>
        (node.value / (parent ? parent.value : visibleTotal)) * 100;

    const getGroup = (
        node: ITreeMapNode,
        path: number[],
        target: number[],
        parent?: ITreeMapNode
    ): Highcharts.PointOptionsObject => ({
        id: getNodeId(path),
        name: node.name,
        color: node.color,
        ...(parent && { parent: getNodeId(path.slice(0, -1)), borderColor: node.color }),
        custom: { node, parent, percentage: getShare(node, parent), isGroup: true, target },
        dataLabels: {
            enabled: true,
            align: isRtl ? "right" : "left",
            verticalAlign: "top",
            x: isRtl ? -CHANNEL_HEADER_OFFSET.x : CHANNEL_HEADER_OFFSET.x,
            y: CHANNEL_HEADER_OFFSET.y,
            style: { fontWeight: "600", pointerEvents: "none" }
        }
    });

    const getChildren = (parent: ITreeMapNode, path: number[]): Highcharts.PointOptionsObject[] =>
        parent.children.reduce<Highcharts.PointOptionsObject[]>((points, node, index) => {
            const childPath = [...path, index];

            if (node.children.length) {
                return [...points, getGroup(node, childPath, childPath, parent), ...getChildren(node, childPath)];
            }

            const target = getNodeId(path) === getNodeId(focusPath) ? undefined : path;

            return [
                ...points,
                {
                    id: getNodeId(childPath),
                    parent: getNodeId(path),
                    name: node.name,
                    value: node.value,
                    color: node.color,
                    borderColor: parent.color,
                    className: target && CLICKABLE_CLASS,
                    dataLabels: target && { style: { cursor: "pointer" } },
                    custom: { node, parent, percentage: getShare(node, parent), target }
                }
            ];
        }, []);

    const focused = getNode(nodes, focusPath);

    if (focused?.children.length) {
        return [
            ...focusPath.map((_, depth) => {
                const path = focusPath.slice(0, depth + 1);
                const parentPath = path.slice(0, -1);

                return getGroup(
                    getNode(nodes, path) as ITreeMapNode,
                    path,
                    depth === focusPath.length - 1 ? parentPath : path,
                    getNode(nodes, parentPath)
                );
            }),
            ...getChildren(focused, focusPath)
        ];
    }

    return nodes.reduce<Highcharts.PointOptionsObject[]>((points, node, index) => {
        if (hiddenIndexes[index] || node.value <= 0) {
            return points;
        }

        if (node.children.length) {
            return [...points, getGroup(node, [index], [index]), ...getChildren(node, [index])];
        }

        return [
            ...points,
            {
                id: getNodeId([index]),
                name: node.name,
                value: node.value,
                color: node.color,
                custom: { node, percentage: getShare(node) }
            }
        ];
    }, []);
};

function subChannelsLayout(this: ITreeMapLayoutSeries, parent: ITreeMapLayoutArea, children: unknown[]) {
    const pixel = 100 / this.yAxis.len;

    if (!fitsChannelFrame(parent.width / pixel, parent.height / pixel)) {
        return this.squarified(parent, children);
    }

    return this.squarified(
        {
            ...parent,
            x: parent.x + CHANNEL_PADDING * pixel,
            y: parent.y + CHANNEL_HEADER_HEIGHT * pixel,
            width: parent.width - 2 * CHANNEL_PADDING * pixel,
            height: parent.height - (CHANNEL_HEADER_HEIGHT + CHANNEL_PADDING) * pixel
        },
        children
    );
}

const channelBackgrounds = new WeakMap<Highcharts.Chart, Highcharts.SVGElement>();

function renderChannelBackgrounds(this: Highcharts.Chart) {
    channelBackgrounds.get(this)?.destroy();

    const group = this.renderer.g().attr({ zIndex: 1 }).add();
    channelBackgrounds.set(this, group);

    (this.series[0]?.points as TreeMapPoint[] | undefined)?.forEach((point) => {
        const custom = getPointCustom(point);

        if (!custom?.isGroup) {
            return;
        }

        const { x = 0, y = 0, width = 0, height = 0 } = point.shapeArgs ?? {};
        const fill = point.options.color as string;
        const background = this.renderer
            .rect(this.plotLeft + x, this.plotTop + y, width, height)
            .attr({ fill })
            .add(group)
            .on("mouseover", () => {
                background.attr({ fill: Highcharts.color(fill).brighten(HOVER_BRIGHTNESS).get() });
                point.firePointEvent("mouseOver");
            })
            .on("mouseout", () => {
                background.attr({ fill });
                point.firePointEvent("mouseOut");
            });

        if (custom.target) {
            background.addClass(CLICKABLE_CLASS).on("click", () => point.firePointEvent("click"));
        }

        point.dataLabel?.css({ width: Math.max(width - 2 * CHANNEL_HEADER_OFFSET.x, 0) });
    });
}

// Highcharts is a factory function, not an object, when it is imported without a `window` (SSR).
if (typeof Highcharts === "object") {
    highchartsTreemap(Highcharts);
    (Highcharts as unknown as ITreeMapHighcharts).seriesTypes.treemap.prototype[SUB_CHANNELS_LAYOUT] =
        subChannelsLayout;
}

/**
 * Tree map chart built on Highcharts. Use it to compare the shares of many channels at a glance;
 * a channel can be broken down into sub-channels to any depth, and a group takes the whole plot on click.
 * Hover shows the values, legend items toggle channels. Chart animations are disabled by default.
 */
const TreeMap: FC<ITreeMapProps> = ({
    className,
    series,
    subtitle,
    showLegend = true,
    loading = false,
    loadingText,
    emptyTitle,
    emptyDescription,
    legendShowMoreText,
    legendShowLessText,
    valueFormatter = defaultValueFormatter,
    options
}) => {
    const colorProbeRef = useRef<HTMLSpanElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);

    const [resolvedSeries, setResolvedSeries] = useState<ITreeMapNode[]>([]);
    const [tooltip, setTooltip] = useState<ITreeMapTooltipState>(closedTooltip);
    const [hiddenSeriesIndexes, setHiddenSeriesIndexes] = useState<Record<number, boolean>>({});
    const [focusPath, setFocusPath] = useState<number[]>([]);
    const [frozenBodyHeight, setFrozenBodyHeight] = useState<number | null>(null);
    const hasData = Boolean(series?.some((channel) => getValue(channel) > 0));
    const isLegendExpanded = frozenBodyHeight !== null;
    const isRtl = typeof document !== "undefined" && document.dir === "rtl";

    const handleLegendExpandedChange = (expanded: boolean) => {
        setFrozenBodyHeight(expanded ? (bodyRef.current?.offsetHeight ?? null) : null);
    };

    const chartHandlersRef = useRef<{
        show: (point: Highcharts.Point) => void;
        hide: () => void;
        click: (point: Highcharts.Point) => void;
        formatValue: NonNullable<ITreeMapProps["valueFormatter"]>;
    }>({
        show: () => undefined,
        hide: () => undefined,
        click: () => undefined,
        formatValue: valueFormatter
    });

    chartHandlersRef.current = {
        show: (point) => {
            const custom = getPointCustom(point);

            if (!custom) {
                return;
            }

            const { node, parent, percentage = 0, isGroup } = custom;
            const { chart } = point.series;
            const { x = 0, y = 0, width = 0, height = 0 } = point.shapeArgs ?? {};

            setTooltip({
                open: true,
                pointIndex: point.index,
                left: chart.plotLeft + x + width / 2,
                top: chart.plotTop + y + (isGroup ? CHANNEL_HEADER_OFFSET.y : height / 2 - LABEL_LINE_HEIGHT / 2),
                items: parent
                    ? parent.children.map((child) => ({
                          name: child.name,
                          value: valueFormatter(child.value, (child.value / parent.value) * 100),
                          color: child.color,
                          showSwatch: false
                      }))
                    : [{ name: node.name, value: valueFormatter(node.value, percentage), color: node.color }]
            });
        },
        hide: () => setTooltip(closedTooltip),
        click: (point) => {
            const target = getPointCustom(point)?.target;

            if (target) {
                setFocusPath(target);
                setTooltip(closedTooltip);
            }
        },
        formatValue: valueFormatter
    };

    useLayoutEffect(() => {
        if (!series?.some((channel) => getValue(channel) > 0)) {
            setResolvedSeries([]);
            return;
        }

        const probe = colorProbeRef.current;

        setResolvedSeries(
            series.map((channel, index) => {
                const color =
                    resolveGroupedChartSeriesColor(probe, channel.color, index) ||
                    channel.color ||
                    `var(${getDefaultGroupedChartSeriesColorToken(index)})`;

                return resolveNode(channel, probe, color);
            })
        );
    }, [series]);

    const legendItems = useMemo(
        () =>
            resolvedSeries.map(({ name, color }, index) => ({
                name,
                color,
                visible: !hiddenSeriesIndexes[index]
            })),
        [hiddenSeriesIndexes, resolvedSeries]
    );

    const handleLegendItemClick = (_item: { name: string }, index: number) => {
        setHiddenSeriesIndexes((previous) => ({
            ...previous,
            [index]: !previous[index]
        }));
        setFocusPath([]);
        chartHandlersRef.current.hide();
    };

    const chartOptions = useMemo(() => {
        if (!resolvedSeries.length) {
            return {};
        }

        const baseOptions: Highcharts.Options = {
            chart: {
                type: "treemap",
                height: null,
                animation: false,
                backgroundColor: "transparent",
                spacing: [0, 0, 0, 0],
                style: {
                    fontFamily: "inherit"
                },
                events: {
                    render: renderChannelBackgrounds
                }
            },
            title: { text: undefined },
            subtitle: { text: undefined },
            credits: { enabled: false },
            legend: { enabled: false },
            tooltip: {
                enabled: false
            },
            xAxis: {
                reversed: isRtl
            },
            plotOptions: {
                series: {
                    animation: false
                },
                treemap: {
                    animation: false,
                    layoutAlgorithm: SUB_CHANNELS_LAYOUT as Highcharts.OptionsLayoutAlgorithmValue,
                    levels: [
                        {
                            level: 1,
                            layoutAlgorithm: "squarified",
                            borderColor: "var(--guit-sem-color-border-neutral-1)",
                            borderWidth: 1
                        }
                    ],
                    dataLabels: {
                        padding: 0,
                        style: {
                            color: "var(--guit-sem-color-foreground-inverse)",
                            fontSize: "1.4rem",
                            fontWeight: "500",
                            textOutline: "none",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                        },
                        formatter(this: Highcharts.PointLabelObject) {
                            const { point } = this;
                            const custom = getPointCustom(point);
                            const { width = 0, height = 0 } = point.shapeArgs ?? {};

                            if (!custom) {
                                return undefined;
                            }

                            if (custom.isGroup) {
                                return fitsChannelFrame(width, height) ? point.name : undefined;
                            }

                            return height >= LABEL_LINE_HEIGHT
                                ? `${point.name}: ${chartHandlersRef.current.formatValue(custom.node.value, custom.percentage ?? 0)}`
                                : undefined;
                        }
                    },
                    states: {
                        hover: {
                            brightness: HOVER_BRIGHTNESS
                        }
                    },
                    point: {
                        events: {
                            mouseOver(this: Highcharts.Point) {
                                chartHandlersRef.current.show(this);
                            },
                            mouseOut() {
                                chartHandlersRef.current.hide();
                            },
                            click(this: Highcharts.Point) {
                                chartHandlersRef.current.click(this);
                            }
                        }
                    }
                }
            },
            series: [
                {
                    type: "treemap" as const,
                    // A series per view: Highcharts otherwise reuses the points whose id stays between
                    // views and keeps their previous options (parent, class name, data label).
                    id: `view-${focusPath.join("-")}`,
                    animation: false,
                    data: getPoints(resolvedSeries, hiddenSeriesIndexes, focusPath, isRtl)
                }
            ]
        };

        let optionsOverride = options;
        if (options && "series" in options) {
            optionsOverride = { ...options };
            delete optionsOverride.series;
        }

        return mergeChartOptions(baseOptions, optionsOverride);
    }, [focusPath, hiddenSeriesIndexes, isRtl, options, resolvedSeries]);

    // `HighchartsReact` is memoized; a new `containerProps` object per render would call
    // `chart.update()` on every hover and reset the hovered block's state.
    const plotContainerProps = useMemo(
        () => ({
            className: "treeMap__plot",
            role: "img",
            "aria-label": subtitle
        }),
        [subtitle]
    );

    return (
        <div
            className={classNames("treeMap", className, {
                treeMap_legendExpanded: isLegendExpanded
            })}
        >
            <span
                ref={colorProbeRef}
                className="treeMap__colorProbe"
                style={{ backgroundColor: `var(${getDefaultGroupedChartSeriesColorToken(0)})` }}
                aria-hidden
            />
            {subtitle && <ChartSubtitle className="treeMap__subtitle">{subtitle}</ChartSubtitle>}
            <div
                ref={bodyRef}
                className={classNames("treeMap__body", {
                    treeMap__body_frozen: isLegendExpanded
                })}
                style={frozenBodyHeight !== null ? { height: frozenBodyHeight } : undefined}
            >
                {loading && (
                    <div className="treeMap__state">
                        <Loader loading text={loadingText} textPosition="below" size="large" appearance="brand" />
                    </div>
                )}
                {!loading && !hasData && (
                    <div className="treeMap__state">
                        <Empty appearance="noData" title={emptyTitle} description={emptyDescription} size="small" />
                    </div>
                )}
                {!loading && hasData && resolvedSeries.length > 0 && (
                    <>
                        <ChartTooltip
                            open={tooltip.open}
                            items={tooltip.items}
                            left={tooltip.left}
                            top={tooltip.top}
                            pointKey={tooltip.pointIndex ?? "idle"}
                            onClose={() => chartHandlersRef.current.hide()}
                        />
                        <HighchartsReact
                            highcharts={Highcharts}
                            options={chartOptions}
                            containerProps={plotContainerProps}
                        />
                    </>
                )}
            </div>
            {showLegend && !loading && hasData && resolvedSeries.length > 0 && (
                <ChartLegend
                    className="treeMap__legend"
                    items={legendItems}
                    onItemClick={handleLegendItemClick}
                    onExpandedChange={handleLegendExpandedChange}
                    showMoreText={legendShowMoreText}
                    showLessText={legendShowLessText}
                />
            )}
        </div>
    );
};

export { ITreeMapProps, ITreeMapSeries, TreeMap as default };
