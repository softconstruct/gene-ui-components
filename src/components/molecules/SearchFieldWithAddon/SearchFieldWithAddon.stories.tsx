import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import SearchFieldWithAddon, { ISearchFieldWithAddonProps } from "./index";

const meta: Meta<ISearchFieldWithAddonProps> = {
    title: "Molecules/SearchFieldWithAddon",
    component: SearchFieldWithAddon,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        size: args({ control: "select", ...propCategory.appearance }),
        disabled: args({ control: "boolean", ...propCategory.states }),
        placeholder: args({ control: "text", ...propCategory.content }),
        addonText: args({ control: "text", ...propCategory.content }),
        "aria-label": args({ control: "text", ...propCategory.others })
    },
    args: {
        size: "medium",
        placeholder: "Search",
        addonText: "Filter",
        "aria-label": "Search"
    }
};

export default meta;

type Story = StoryObj<ISearchFieldWithAddonProps>;

export const Default: Story = {};

export const Disabled: Story = {
    args: {
        disabled: true
    }
};
