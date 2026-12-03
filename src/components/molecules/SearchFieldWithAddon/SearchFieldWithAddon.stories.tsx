import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import SearchFieldWithAddon, { ISearchFieldWithAddonProps } from "./index";

const meta: Meta<ISearchFieldWithAddonProps> = {
    title: "Molecules/SearchFieldWithAddon",
    component: SearchFieldWithAddon,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance })
    }
};

export default meta;

type Story = StoryObj<ISearchFieldWithAddonProps>;

export const Default: Story = {};
