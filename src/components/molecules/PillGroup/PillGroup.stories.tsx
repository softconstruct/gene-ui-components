import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import PillGroup, { IPillGroupProps } from "./index";

const meta: Meta<IPillGroupProps> = {
    title: "Molecules/PillGroup",
    component: PillGroup,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance })
        // fill PillGroup component argTypes
    },
    args: {
        // fill PillGroup component args
    }
};

export default meta;

type Story = StoryObj<IPillGroupProps>;

export const Default: Story = {};
