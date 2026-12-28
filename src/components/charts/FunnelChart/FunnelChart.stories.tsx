import React from "react";
import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import FunnelChart, { IFunnelChartProps } from "./index";

const sampleSeries = [
    { name: "Channel 1", value: 500 },
    { name: "Channel 2", value: 400 },
    { name: "Channel 3", value: 300 },
    { name: "Channel 4", value: 200 },
    { name: "Channel 5", value: 100 }
];

const stackedSeries = [
    {
        name: "Channel 1",
        subChannels: [
            { name: "Channel 1", value: 30 },
            { name: "Channel 2", value: 25 },
            { name: "Channel 3", value: 10 },
            { name: "Channel 4", value: 35 }
        ]
    },
    {
        name: "Channel 2",
        subChannels: [
            { name: "Channel 1", value: 30 },
            { name: "Channel 2", value: 40 },
            { name: "Channel 3", value: 30 }
        ]
    },
    {
        name: "Channel 3",
        subChannels: [
            { name: "Channel 1", value: 60 },
            { name: "Channel 2", value: 40 }
        ]
    },
    {
        name: "Channel 4",
        subChannels: [
            { name: "Channel 1", value: 45 },
            { name: "Channel 2", value: 55 }
        ]
    },
    {
        name: "Channel 5",
        subChannels: [
            { name: "Channel 1", value: 45 },
            { name: "Channel 2", value: 55 }
        ]
    }
];

const meta: Meta<IFunnelChartProps> = {
    title: "Charts/FunnelChart",
    component: FunnelChart,
    decorators: [
        (Story) => (
            <div style={{ height: "38.8rem" }}>
                <Story />
            </div>
        )
    ],
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        series: args({ control: "object", ...propCategory.content }),
        subtitle: args({ control: "text", ...propCategory.content }),
        showLegend: args({ control: "boolean", ...propCategory.appearance }),
        loading: args({ control: "boolean", ...propCategory.states }),
        loadingText: args({ control: "text", ...propCategory.content }),
        emptyTitle: args({ control: "text", ...propCategory.content }),
        emptyDescription: args({ control: "text", ...propCategory.content }),
        legendShowMoreText: args({ control: "text", ...propCategory.content }),
        legendShowLessText: args({ control: "text", ...propCategory.content }),
        options: args({ control: "object", ...propCategory.others }),
        valueFormatter: args({ control: "false", ...propCategory.functionality })
    },
    args: {
        series: sampleSeries,
        subtitle: "Subtitle",
        showLegend: true,
        loading: false,
        loadingText: "Loading Info",
        emptyTitle: "No Data Available",
        emptyDescription: "No data is available for display at this moment.",
        legendShowMoreText: (hiddenCount) => `Show ${hiddenCount} more`,
        legendShowLessText: "Show less",
        valueFormatter: (_value, percentage) => `${Math.round(percentage * 10) / 10}%`
    },
    parameters: {
        chromatic: { delay: 1000 }
    }
};

export default meta;

type Story = StoryObj<IFunnelChartProps>;

export const Default: Story = {};

export const Stacked: Story = {
    args: {
        series: stackedSeries
    }
};

export const States: Story = {
    render: (props) => (
        <div style={{ display: "flex", gap: 24, height: "100%" }}>
            <FunnelChart {...props} subtitle="Loading" loading />
            <FunnelChart {...props} subtitle="Empty" series={[]} />
        </div>
    )
};
