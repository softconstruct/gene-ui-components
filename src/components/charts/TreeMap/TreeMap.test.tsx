import React from "react";
import { mount, ReactWrapper } from "enzyme";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { act } from "react-dom/test-utils";

// Components
import Loader from "@components/atoms/Loader";
import Empty from "@components/molecules/Empty";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import ChartLegend from "@internal/components/ChartLegend";
import ChartTooltip from "@internal/components/ChartTooltip";

import TreeMap from "./index";

interface IMockPoint {
    name: string;
    value?: number;
    parent?: string;
}

jest.mock("highcharts-react-official", () => {
    const MockHighchartsReact = ({
        options
    }: {
        options: {
            chart?: { animation?: boolean; type?: string };
            plotOptions?: { series?: { animation?: boolean } };
            series?: { data: IMockPoint[] }[];
        };
    }) => (
        <div
            className="highcharts-react-mock"
            data-animation={String(options?.chart?.animation)}
            data-series-animation={String(options?.plotOptions?.series?.animation)}
            data-type={options?.chart?.type}
            data-points={options?.series?.[0]?.data
                .map(({ name, value, parent }) => `${parent ? `${parent}>` : ""}${name}:${value}`)
                .join(",")}
        />
    );

    return {
        __esModule: true,
        default: MockHighchartsReact
    };
});

jest.mock("highcharts", () => ({
    seriesTypes: { treemap: { prototype: {} } },
    color: (input: string) => ({ tweenTo: () => `tint(${input})` })
}));

jest.mock("highcharts/modules/treemap", () => jest.fn());

describe("TreeMap", () => {
    const series = [
        { name: "Channel 1", value: 40, color: "#b91c1c" },
        { name: "Channel 2", value: 60, color: "#0057b8" }
    ];

    const clickPoint = (chart: ReactWrapper, name: string) => {
        const options = chart.find(HighchartsReact).prop("options") as {
            plotOptions: { treemap: { point: { events: { click: () => void } } } };
            series: { data: { name: string }[] }[];
        };

        act(() => {
            options.plotOptions.treemap.point.events.click.call({
                options: options.series[0].data.find((point) => point.name === name)
            });
        });
        chart.update();
    };

    const mountTreeMap = (props = {}) =>
        mount(<TreeMap series={series} {...props} />, {
            wrappingComponent: GeneUIProvider
        });

    it("should render without crashing", () => {
        const wrapper = mountTreeMap();
        expect(wrapper.exists()).toBeTruthy();
        expect(wrapper.find(".highcharts-react-mock").exists()).toBeTruthy();
    });

    it("should render className prop correctly", () => {
        expect(mountTreeMap({ className: "test-class" }).find(".treeMap").hasClass("test-class")).toBeTruthy();
    });

    it("should render series prop correctly", () => {
        const mock = mountTreeMap().find(".highcharts-react-mock");
        expect(mock.prop("data-type")).toBe("treemap");
        expect(mock.prop("data-points")).toBe("Channel 1:40,Channel 2:60");
    });

    it("should render subChannels as children of their channel", () => {
        const wrapper = mountTreeMap({
            series: [
                {
                    name: "Channel 1",
                    color: "#b91c1c",
                    subChannels: [
                        { name: "Sub channel 1", value: 30 },
                        { name: "Sub channel 2", value: 10 }
                    ]
                },
                series[1]
            ]
        });

        expect(wrapper.find(".highcharts-react-mock").prop("data-points")).toBe(
            "Channel 1:undefined,node-0>Sub channel 1:30,node-0>Sub channel 2:10,Channel 2:60"
        );
    });

    it("should render every level of subChannels", () => {
        const wrapper = mountTreeMap({
            series: [6, 5, 4, 3, 2, 1].reduce<object[]>(
                (subChannels, level) => [
                    { name: `Level ${level}`, ...(subChannels.length ? { subChannels } : { value: 30 }) }
                ],
                []
            )
        });

        expect(wrapper.find(".highcharts-react-mock").prop("data-points")).toBe(
            "Level 1:undefined,node-0>Level 2:undefined,node-0-0>Level 3:undefined,node-0-0-0>Level 4:undefined,node-0-0-0-0>Level 5:undefined,node-0-0-0-0-0>Level 6:30"
        );
    });

    it("should show the tooltip of a group for its own level", () => {
        const wrapper = mountTreeMap({
            series: [
                {
                    name: "Channel 1",
                    color: "#b91c1c",
                    subChannels: [
                        { name: "Sub channel 1", subChannels: [{ name: "Segment 1", value: 30 }] },
                        { name: "Sub channel 2", value: 10 }
                    ]
                }
            ]
        });
        const options = wrapper.find(HighchartsReact).prop("options") as {
            plotOptions: { treemap: { point: { events: { mouseOver: () => void } } } };
            series: { data: { name: string }[] }[];
        };
        const hoverPoint = (name: string) => {
            act(() => {
                options.plotOptions.treemap.point.events.mouseOver.call({
                    options: options.series[0].data.find((point) => point.name === name),
                    series: { chart: { plotLeft: 0, plotTop: 0 } }
                });
            });
            wrapper.update();

            return wrapper
                .find(ChartTooltip)
                .prop("items")
                .map((item: { name: string; value: string }) => `${item.name}:${item.value}`);
        };

        expect(hoverPoint("Channel 1")).toEqual(["Channel 1:40"]);
        expect(hoverPoint("Sub channel 1")).toEqual(["Sub channel 1:30", "Sub channel 2:10"]);
    });

    it("should render a clicked group with all its parents and go back", () => {
        const wrapper = mountTreeMap({
            series: [
                {
                    name: "Channel 1",
                    color: "#b91c1c",
                    subChannels: [
                        { name: "Sub channel 1", subChannels: [{ name: "Segment 1", value: 30 }] },
                        { name: "Sub channel 2", value: 10 }
                    ]
                },
                series[1]
            ]
        });
        const getPoints = () => wrapper.find(".highcharts-react-mock").prop("data-points");
        const channel =
            "Channel 1:undefined,node-0>Sub channel 1:undefined,node-0-0>Segment 1:30,node-0>Sub channel 2:10";

        clickPoint(wrapper, "Sub channel 1");
        expect(getPoints()).toBe("Channel 1:undefined,node-0>Sub channel 1:undefined,node-0-0>Segment 1:30");

        clickPoint(wrapper, "Sub channel 1");
        expect(getPoints()).toBe(channel);

        clickPoint(wrapper, "Channel 1");
        expect(getPoints()).toBe(`${channel},Channel 2:60`);

        clickPoint(wrapper, "Sub channel 2");
        expect(getPoints()).toBe(channel);
    });

    it("should render loading state", () => {
        const wrapper = mountTreeMap({ loading: true, loadingText: "Loading Info" });
        expect(wrapper.find(Loader).exists()).toBeTruthy();
        expect(wrapper.find(".highcharts-react-mock").exists()).toBeFalsy();
    });

    it.each([undefined, [], [{ name: "Channel 1", value: 0 }], [{ name: "Channel 1", subChannels: [] }]])(
        "should render empty state when series is %p",
        (emptySeries) => {
            const wrapper = mountTreeMap({ series: emptySeries, emptyTitle: "No Data Available" });
            expect(wrapper.find(Empty).exists()).toBeTruthy();
            expect(wrapper.find(".highcharts-react-mock").exists()).toBeFalsy();
        }
    );

    it("should render showLegend prop correctly", () => {
        expect(mountTreeMap().find(ChartLegend).exists()).toBeTruthy();
        expect(mountTreeMap({ showLegend: false }).find(ChartLegend).exists()).toBeFalsy();
    });

    it("should hide a channel when its legend item is clicked", () => {
        const wrapper = mountTreeMap();
        wrapper.find(".chartLegend__button").first().simulate("click");
        expect(wrapper.find(".highcharts-react-mock").prop("data-points")).toBe("Channel 2:60");
    });

    it("should disable chart animations by default", () => {
        const mock = mountTreeMap().find(".highcharts-react-mock");
        expect(mock.prop("data-animation")).toBe("false");
        expect(mock.prop("data-series-animation")).toBe("false");
    });

    it("should lay sub-channels out inside the channel frame", () => {
        mountTreeMap();

        const { geneUISubChannels } = (
            Highcharts as unknown as {
                seriesTypes: {
                    treemap: {
                        prototype: Record<string, (this: object, area: object, children: object[]) => object[]>;
                    };
                };
            }
        ).seriesTypes.treemap.prototype;
        const treemapSeries = { yAxis: { len: 200 }, squarified: (area: object) => [area] };

        expect(geneUISubChannels.call(treemapSeries, { x: 0, y: 0, width: 100, height: 100 }, [])).toEqual([
            { x: 4, y: 14, width: 92, height: 82 }
        ]);
        expect(geneUISubChannels.call(treemapSeries, { x: 0, y: 0, width: 100, height: 20 }, [])).toEqual([
            { x: 0, y: 0, width: 100, height: 20 }
        ]);
    });
});
