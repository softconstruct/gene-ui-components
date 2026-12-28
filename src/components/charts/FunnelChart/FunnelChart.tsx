import React, { FC, useMemo, useRef, useState } from "react";
import classNames from "classnames";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

// Components
import Loader from "@components/atoms/Loader";
import Text from "@components/atoms/Text";
import Empty from "@components/molecules/Empty";

import ChartLegend from "@internal/components/ChartLegend";
import ChartSubtitle from "@internal/components/ChartSubtitle";
import ChartTooltip, { IChartTooltipItem } from "@internal/components/ChartTooltip";

// Helpers
import { mergeChartOptions, resolveChartSeriesColor } from "../../../helpers/charts";

// Styles
import "./FunnelChart.scss";

// Highcharts modules
import "highcharts/modules/funnel";

interface IFunnelChartSubChannel {
    /**
     * Sub-channel name shown on its segment and in the tooltip.
     */
    name: string;
    /**
     * Numeric value of the sub-channel. Its segment is sized by its share of the stage.
     */
    value: number;
}

interface IFunnelChartSeries {
    /**
     * Stage name shown in the legend and tooltip.
     */
    name: string;
    /**
     * Numeric value of the stage, shown in the tooltip. Every stage is drawn at the same height whatever its value.
     * Ignored when `subChannels` is passed: the stage then takes the sum of its sub-channel values.
     */
    value?: number;
    /**
     * Optional stage color. Defaults cycle through the funnel accent palette.
     * Accepts any CSS color; a CSS variable or a custom-property name (`--name`) follows the theme.
     */
    color?: string;
    /**
     * Optional breakdown of the stage. A stage with sub-channels is split into segments in the stage color,
     * each labelled with its name and value.
     */
    subChannels?: IFunnelChartSubChannel[];
}

interface IFunnelChartProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Stages of the funnel, one item per stage, drawn from top to bottom in the given order.
     * Pass `subChannels` on an item to break it down.
     */
    series?: IFunnelChartSeries[];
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
     * Formats a value for the tooltip and the segment label. Receives the raw value and its share (0–100):
     * a stage's share of the visible total, a sub-channel's share of its stage. Returns the display string.
     * @default (_value, percentage) => `${Math.round(percentage * 10) / 10}%`
     */
    valueFormatter?: (value: number, percentage: number) => string;
    /**
     * Deep-merged Highcharts options override for chart-level tweaks (plotOptions, etc.).
     * Note: `series` is managed via the `series` prop and is ignored here, so the plot stays
     * in sync with the legend, tooltip, and visibility toggles.
     */
    options?: Highcharts.Options;
}

interface IFunnelChartStage {
    name: string;
    value: number;
    color: string;
    subChannels: IFunnelChartSubChannel[];
}

interface IFunnelChartBreakdown {
    index: number;
    left: number;
    top: number;
    width: number;
    height: number;
}

interface IFunnelChartTooltipState {
    open: boolean;
    items: IChartTooltipItem[];
    pointIndex: number | null;
    left: number;
    top: number;
}

type FunnelPoint = Highcharts.Point & {
    dlBox?: { y: number; topWidth: number; bottomWidth: number; height: number };
};

const FUNNEL_COLOR_TOKENS = [
    "--guit-sem-color-background-accent-purple-2",
    "--guit-sem-color-background-accent-lagoon-2",
    "--guit-sem-color-background-accent-green-2",
    "--guit-sem-color-background-accent-orange-2",
    "--guit-sem-color-background-accent-red-2",
    "--guit-sem-color-background-accent-blue-2",
    "--guit-sem-color-background-accent-magenta-2",
    "--guit-sem-color-background-accent-slate-2"
];

const defaultValueFormatter = (_value: number, percentage: number) => `${Math.round(percentage * 10) / 10}%`;

const closedTooltip: IFunnelChartTooltipState = { open: false, items: [], pointIndex: null, left: 0, top: 0 };

const getValue = ({ value = 0, subChannels = [] }: IFunnelChartSeries) => {
    const total = subChannels.reduce((sum, subChannel) => sum + Math.max(subChannel.value, 0), 0);

    return total > 0 ? total : value;
};

/**
 * Funnel chart built on Highcharts. Use it to show the stages of a process narrowing from top to bottom;
 * a stage can be broken down into sub-channels. Hover shows the values, legend items toggle stages.
 * Chart animations are disabled by default.
 */
const FunnelChart: FC<IFunnelChartProps> = ({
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
    const bodyRef = useRef<HTMLDivElement>(null);

    const resolvedSeries = useMemo<IFunnelChartStage[]>(
        () =>
            series?.some((stage) => getValue(stage) > 0)
                ? series.map((stage, index) => ({
                      name: stage.name,
                      value: getValue(stage),
                      color: resolveChartSeriesColor(
                          stage.color?.trim() || FUNNEL_COLOR_TOKENS[index % FUNNEL_COLOR_TOKENS.length]
                      ),
                      subChannels: (stage.subChannels ?? []).filter(({ value }) => value > 0)
                  }))
                : [],
        [series]
    );
    const [tooltip, setTooltip] = useState<IFunnelChartTooltipState>(closedTooltip);
    const [hiddenSeriesIndexes, setHiddenSeriesIndexes] = useState<Record<number, boolean>>({});
    const [breakdowns, setBreakdowns] = useState<IFunnelChartBreakdown[]>([]);
    const [frozenBodyHeight, setFrozenBodyHeight] = useState<number | null>(null);
    const hasData = resolvedSeries.length > 0;
    const isLegendExpanded = frozenBodyHeight !== null;

    const handleLegendExpandedChange = (expanded: boolean) => {
        setFrozenBodyHeight(expanded ? (bodyRef.current?.offsetHeight ?? null) : null);
    };

    const chartHandlersRef = useRef<{
        show: (point: Highcharts.Point) => void;
        hide: () => void;
        layout: (chart: Highcharts.Chart) => void;
    }>({
        show: () => undefined,
        hide: () => undefined,
        layout: () => undefined
    });

    chartHandlersRef.current = {
        show: (point) => {
            const stage = resolvedSeries[point.index];

            if (!stage) {
                return;
            }

            const { chart } = point.series;
            const visibleTotal = resolvedSeries.reduce(
                (total, { value }, index) => (hiddenSeriesIndexes[index] ? total : total + value),
                0
            );

            setTooltip({
                open: true,
                pointIndex: point.index,
                left: chart.plotLeft + (point.plotX ?? 0),
                top: chart.plotTop + (point.plotY ?? 0),
                items: stage.subChannels.length
                    ? stage.subChannels.map(({ name, value }) => ({
                          name,
                          value: valueFormatter(value, (value / stage.value) * 100),
                          color: stage.color,
                          showSwatch: false
                      }))
                    : [
                          {
                              name: stage.name,
                              value: valueFormatter(stage.value, (stage.value / visibleTotal) * 100),
                              color: stage.color
                          }
                      ]
            });
        },
        hide: () => setTooltip(closedTooltip),
        layout: (chart) => {
            const rows = ((chart.series[0]?.points ?? []) as FunnelPoint[])
                .filter(({ index, visible, dlBox }) => visible && dlBox && resolvedSeries[index]?.subChannels.length)
                .map(({ index, plotX = 0, dlBox }) => {
                    const { y, topWidth, bottomWidth, height } = dlBox as NonNullable<FunnelPoint["dlBox"]>;
                    const width = (topWidth + bottomWidth) / 2;

                    return {
                        index,
                        left: chart.plotLeft + plotX - width / 2,
                        top: chart.plotTop + y,
                        width,
                        height
                    };
                });

            setBreakdowns((previous) => (JSON.stringify(previous) === JSON.stringify(rows) ? previous : rows));
        }
    };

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
        chartHandlersRef.current.hide();
    };

    const chartOptions = useMemo(() => {
        if (!resolvedSeries.length) {
            return {};
        }

        const baseOptions: Highcharts.Options = {
            chart: {
                type: "funnel",
                height: null,
                animation: false,
                backgroundColor: "transparent",
                spacing: [0, 0, 0, 0],
                style: {
                    fontFamily: "inherit"
                },
                events: {
                    render(this: Highcharts.Chart) {
                        chartHandlersRef.current.layout(this);
                    }
                }
            },
            title: { text: undefined },
            subtitle: { text: undefined },
            credits: { enabled: false },
            legend: { enabled: false },
            tooltip: {
                enabled: false
            },
            plotOptions: {
                series: {
                    animation: false
                },
                funnel: {
                    animation: false,
                    width: "100%",
                    height: "100%",
                    neckWidth: "40%",
                    neckHeight: 0,
                    borderColor: "var(--guit-sem-color-border-neutral-1)",
                    borderWidth: resolvedSeries.some(({ subChannels }) => subChannels.length) ? 1 : 0,
                    dataLabels: { enabled: false },
                    states: {
                        hover: {
                            brightness: 0,
                            opacity: 0.8
                        },
                        inactive: {
                            enabled: false
                        }
                    },
                    point: {
                        events: {
                            mouseOver(this: Highcharts.Point) {
                                chartHandlersRef.current.show(this);
                            },
                            mouseOut() {
                                chartHandlersRef.current.hide();
                            }
                        }
                    }
                }
            },
            series: [
                {
                    type: "funnel" as const,
                    animation: false,
                    data: resolvedSeries.map(({ name, color }, index) => ({
                        name,
                        y: 1,
                        color,
                        visible: !hiddenSeriesIndexes[index]
                    }))
                }
            ]
        };

        let optionsOverride = options;
        if (options && "series" in options) {
            optionsOverride = { ...options };
            delete optionsOverride.series;
        }

        return mergeChartOptions(baseOptions, optionsOverride);
    }, [hiddenSeriesIndexes, options, resolvedSeries]);

    const plotContainerProps = useMemo(
        () => ({
            className: "funnelChart__plot",
            role: "img",
            "aria-label": subtitle
        }),
        [subtitle]
    );

    return (
        <div
            className={classNames("funnelChart", className, {
                funnelChart_legendExpanded: isLegendExpanded
            })}
        >
            {subtitle && <ChartSubtitle className="funnelChart__subtitle">{subtitle}</ChartSubtitle>}
            <div
                ref={bodyRef}
                className={classNames("funnelChart__body", {
                    funnelChart__body_frozen: isLegendExpanded
                })}
                style={frozenBodyHeight !== null ? { height: frozenBodyHeight } : undefined}
            >
                {loading && (
                    <div className="funnelChart__state">
                        <Loader loading text={loadingText} textPosition="below" size="large" appearance="brand" />
                    </div>
                )}
                {!loading && !hasData && (
                    <div className="funnelChart__state">
                        <Empty appearance="noData" title={emptyTitle} description={emptyDescription} size="small" />
                    </div>
                )}
                {!loading && hasData && (
                    <div className="funnelChart__chart">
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
                        {breakdowns.map(({ index, ...position }) => {
                            const stage = resolvedSeries[index];

                            return (
                                stage && (
                                    <ul
                                        key={index}
                                        className="funnelChart__breakdown"
                                        style={position}
                                        aria-label={stage.name}
                                    >
                                        {stage.subChannels.map(({ name, value }) => {
                                            const percentage = (value / stage.value) * 100;

                                            return (
                                                <li
                                                    key={`${name}-${value}`}
                                                    className="funnelChart__subChannel"
                                                    style={{ width: `${percentage}%` }}
                                                >
                                                    <Text
                                                        as="span"
                                                        variant="labelMediumMedium"
                                                        className="ellipsis-text funnelChart__subChannelName"
                                                    >
                                                        {`${name}:`}
                                                    </Text>
                                                    <Text
                                                        as="span"
                                                        variant="labelMediumMedium"
                                                        className="ellipsis-text funnelChart__subChannelValue"
                                                    >
                                                        {valueFormatter(value, percentage)}
                                                    </Text>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )
                            );
                        })}
                    </div>
                )}
            </div>
            {showLegend && !loading && hasData && (
                <ChartLegend
                    className="funnelChart__legend"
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

export { IFunnelChartProps, IFunnelChartSeries, IFunnelChartSubChannel, FunnelChart as default };
