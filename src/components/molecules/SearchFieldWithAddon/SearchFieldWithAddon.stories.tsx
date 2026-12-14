import React, { FC } from "react";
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
        addonOptions: args({ control: "object", ...propCategory.content }),
        addonValues: args({ control: "object", ...propCategory.content }),
        defaultAddonValues: args({ control: "object", ...propCategory.content }),
        onAddonChange: args({ control: "false", ...propCategory.action }),
        selectAllLabel: args({ control: "text", ...propCategory.content }),
        clearLabel: args({ control: "text", ...propCategory.content }),
        value: args({ control: "text", ...propCategory.content }),
        defaultValue: args({ control: "text", ...propCategory.content }),
        clearable: args({ control: "boolean", ...propCategory.functionality }),
        onChange: args({ control: "false", ...propCategory.action }),
        onKeyDown: args({ control: "false", ...propCategory.action }),
        onClear: args({ control: "false", ...propCategory.action }),
        "aria-label": args({ control: "text", ...propCategory.others })
    },
    args: {
        size: "medium",
        placeholder: "Search",
        addonText: "Filter",
        addonOptions: [
            { value: "name", label: "Name" },
            { value: "email", label: "Email" },
            { value: "phone", label: "Phone" },
            { value: "id", label: "ID" }
        ],
        defaultAddonValues: ["name", "email", "phone", "id"],
        selectAllLabel: "Select All",
        clearLabel: "Clear",
        "aria-label": "Search"
    }
};

export default meta;

type Story = StoryObj<ISearchFieldWithAddonProps>;

const StoryTemplate: FC<ISearchFieldWithAddonProps> = (props) => {
    return (
        <div style={{ width: 300 }}>
            <SearchFieldWithAddon {...props} />
        </div>
    );
};

export const Default: Story = {
    render: (props) => <StoryTemplate {...props} />
};

export const Disabled: Story = {
    render: (props) => <StoryTemplate {...props} />,
    args: {
        disabled: true
    }
};
