import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import FunnelChart, { IFunnelChartProps } from "./index";

const meta: Meta<IFunnelChartProps> = {
    title: "Charts/FunnelChart",
    component: FunnelChart,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance })
        // fill FunnelChart component argTypes
    },
    args: {
        // fill FunnelChart component args
    }
};

export default meta;

type Story = StoryObj<IFunnelChartProps>;

export const Default: Story = {};
