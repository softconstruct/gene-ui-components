import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import AdvancedSearch, { IAdvancedSearchProps } from "./index";

const meta: Meta<IAdvancedSearchProps> = {
    title: "Molecules/AdvancedSearch",
    component: AdvancedSearch,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance })
        // fill AdvancedSearch component argTypes
    },
    args: {
        // fill AdvancedSearch component args
    }
};

export default meta;

type Story = StoryObj<IAdvancedSearchProps>;

export const Default: Story = {};
