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
import ChartTooltip from "@internal/components/ChartTooltip";

// Helpers
import {
    getDefaultGroupedChartSeriesColorToken,
    mergeChartOptions,
    resolveGroupedChartSeriesColor
} from "../../../helpers/charts";
// Constants
import {
    CHANNEL_HEADER_OFFSET,
    CLOSED_TOOLTIP,
    HOVER_BRIGHTNESS,
    LABEL_LINE_HEIGHT,
    SUB_CHANNELS_LAYOUT
} from "./constants";
import {
    defaultValueFormatter,
    fitsChannelFrame,
    getPointCustom,
    getPoints,
    getValue,
    renderChannelBackgrounds,
    resolveNode,
    subChannelsLayout
} from "./helpers";
// Types
import { ITreeMapNode, ITreeMapSeries, ITreeMapTooltipState } from "./types";

// Styles
import "./TreeMap.scss";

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

interface ITreeMapHighcharts {
    seriesTypes: { treemap: { prototype: Record<string, unknown> } };
}

// Highcharts is a factory function, not an object, when it is imported without a `window` (SSR).
if (typeof Highcharts === "object") {
    // Highcharts 11 ships modules as factories; from 12 they self-register on import.
    if (typeof highchartsTreemap === "function") {
        highchartsTreemap(Highcharts);
    }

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
    const [tooltip, setTooltip] = useState<ITreeMapTooltipState>(CLOSED_TOOLTIP);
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
        hide: () => setTooltip(CLOSED_TOOLTIP),
        click: (point) => {
            const target = getPointCustom(point)?.target;

            if (target) {
                setFocusPath(target);
                setTooltip(CLOSED_TOOLTIP);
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
                            fontFamily: "var(--guit-sem-font-label-medium-default-medium-font-family)",
                            fontSize: "var(--guit-sem-font-label-medium-default-medium-font-size)",
                            fontWeight: "var(--guit-sem-font-label-medium-default-medium-font-weight)",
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

export { ITreeMapProps, TreeMap as default };
