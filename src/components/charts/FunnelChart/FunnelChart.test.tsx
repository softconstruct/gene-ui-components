import React from "react";
import { mount, ReactWrapper } from "enzyme";
import HighchartsReact from "highcharts-react-official";
import { act } from "react-dom/test-utils";

// Components
import Loader from "@components/atoms/Loader";
import Empty from "@components/molecules/Empty";
import GeneUIProvider from "@components/providers/GeneUIProvider";

import ChartLegend from "@internal/components/ChartLegend";
import ChartTooltip from "@internal/components/ChartTooltip";

import FunnelChart from "./index";

interface IMockOptions {
    chart: { animation?: boolean; type?: string; events: { render: () => void } };
    plotOptions: {
        series?: { animation?: boolean };
        funnel: { point: { events: { mouseOver: () => void; mouseOut: () => void } } };
    };
    series: { data: { name: string; y: number; visible: boolean }[] }[];
}

jest.mock("highcharts-react-official", () => {
    const MockHighchartsReact = ({ options }: { options: IMockOptions }) => (
        <div
            className="highcharts-react-mock"
            data-animation={String(options?.chart?.animation)}
            data-series-animation={String(options?.plotOptions?.series?.animation)}
            data-type={options?.chart?.type}
            data-points={options?.series?.[0]?.data.map(({ name, y }) => `${name}:${y}`).join(",")}
            data-visible={options?.series?.[0]?.data.map(({ visible }) => visible).join(",")}
        />
    );

    return {
        __esModule: true,
        default: MockHighchartsReact
    };
});

jest.mock("highcharts", () => ({}));

jest.mock("highcharts/modules/funnel", () => jest.fn());

describe("FunnelChart", () => {
    const series = [
        { name: "Channel 1", value: 60, color: "#b91c1c" },
        { name: "Channel 2", value: 40, color: "#0057b8" }
    ];

    const stackedSeries = [
        {
            name: "Channel 1",
            subChannels: [
                { name: "Sub channel 1", value: 30 },
                { name: "Sub channel 2", value: 10 }
            ]
        },
        series[1]
    ];

    const chart = {
        plotLeft: 0,
        plotTop: 0,
        series: [
            {
                points: [0, 1].map((index) => ({
                    index,
                    visible: true,
                    plotX: 250,
                    plotY: 32 + index * 64,
                    dlBox: { y: index * 64, topWidth: 500 - index * 60, bottomWidth: 440 - index * 60, height: 64 }
                }))
            }
        ]
    };

    const getOptions = (wrapper: ReactWrapper) => wrapper.find(HighchartsReact).prop("options") as IMockOptions;

    const mountFunnelChart = (props = {}) =>
        mount(<FunnelChart series={series} {...props} />, {
            wrappingComponent: GeneUIProvider
        });

    it("should render without crashing", () => {
        const wrapper = mountFunnelChart();
        expect(wrapper.exists()).toBeTruthy();
        expect(wrapper.find(".highcharts-react-mock").exists()).toBeTruthy();
    });

    it("should render className prop correctly", () => {
        expect(mountFunnelChart({ className: "test-class" }).find(".funnelChart").hasClass("test-class")).toBeTruthy();
    });

    it("should render series prop correctly", () => {
        const mock = mountFunnelChart().find(".highcharts-react-mock");
        expect(mock.prop("data-type")).toBe("funnel");
        expect(mock.prop("data-points")).toBe("Channel 1:1,Channel 2:1");
    });

    it("should render subtitle prop correctly", () => {
        expect(mountFunnelChart({ subtitle: "Subtitle" }).find(".funnelChart__subtitle").first().text()).toBe(
            "Subtitle"
        );
    });

    it("should render loading state", () => {
        const wrapper = mountFunnelChart({ loading: true, loadingText: "Loading Info" });
        expect(wrapper.find(Loader).exists()).toBeTruthy();
        expect(wrapper.find(".highcharts-react-mock").exists()).toBeFalsy();
    });

    it.each([undefined, [], [{ name: "Channel 1", value: 0 }]])(
        "should render empty state when series is %p",
        (emptySeries) => {
            const wrapper = mountFunnelChart({ series: emptySeries, emptyTitle: "No Data Available" });
            expect(wrapper.find(Empty).exists()).toBeTruthy();
            expect(wrapper.find(".highcharts-react-mock").exists()).toBeFalsy();
        }
    );

    it("should render showLegend prop correctly", () => {
        expect(mountFunnelChart().find(ChartLegend).exists()).toBeTruthy();
        expect(mountFunnelChart({ showLegend: false }).find(ChartLegend).exists()).toBeFalsy();
    });

    it("should toggle a stage when its legend item is clicked", () => {
        const wrapper = mountFunnelChart();
        wrapper.find(".chartLegend__button").first().simulate("click");
        expect(wrapper.find(".highcharts-react-mock").prop("data-visible")).toBe("false,true");
    });

    it("should render subChannels as labelled segments of their stage", () => {
        const wrapper = mountFunnelChart({ series: stackedSeries });

        act(() => {
            getOptions(wrapper).chart.events.render.call(chart);
        });
        wrapper.update();

        const breakdown = wrapper.find(".funnelChart__breakdown");
        expect(breakdown).toHaveLength(1);
        expect(breakdown.prop("aria-label")).toBe("Channel 1");
        expect(breakdown.prop("style")).toEqual({ left: 15, top: 0, width: 470, height: 64 });
        expect(breakdown.find("li.funnelChart__subChannel").map((segment) => segment.text())).toEqual([
            "Sub channel 1:75%",
            "Sub channel 2:25%"
        ]);
    });

    it("should show the stage share in the tooltip on hover", () => {
        const wrapper = mountFunnelChart();

        act(() => {
            getOptions(wrapper).plotOptions.funnel.point.events.mouseOver.call({
                ...chart.series[0].points[0],
                series: { chart }
            });
        });
        wrapper.update();

        expect(wrapper.find(ChartTooltip).prop("open")).toBeTruthy();
        expect(wrapper.find(ChartTooltip).prop("items")).toEqual([
            { name: "Channel 1", value: "60%", color: "#b91c1c" }
        ]);

        act(() => {
            getOptions(wrapper).plotOptions.funnel.point.events.mouseOut.call({});
        });
        wrapper.update();

        expect(wrapper.find(ChartTooltip).prop("open")).toBeFalsy();
        wrapper.unmount();
    });

    it("should list the sub-channels of a stage in the tooltip on hover", () => {
        const wrapper = mountFunnelChart({ series: stackedSeries, valueFormatter: (value: number) => `${value}` });

        act(() => {
            getOptions(wrapper).plotOptions.funnel.point.events.mouseOver.call({
                ...chart.series[0].points[0],
                series: { chart }
            });
        });
        wrapper.update();

        expect(wrapper.find(ChartTooltip).prop("items")).toEqual([
            {
                name: "Sub channel 1",
                value: "30",
                color: "var(--guit-sem-color-background-accent-purple-2)",
                showSwatch: false
            },
            {
                name: "Sub channel 2",
                value: "10",
                color: "var(--guit-sem-color-background-accent-purple-2)",
                showSwatch: false
            }
        ]);
        wrapper.unmount();
    });

    it("should disable chart animations by default", () => {
        const mock = mountFunnelChart().find(".highcharts-react-mock");
        expect(mock.prop("data-animation")).toBe("false");
        expect(mock.prop("data-series-animation")).toBe("false");
    });
});
