import React, { useState } from "react";
import { Meta, StoryObj } from "@storybook/react";

import { Globe, Info } from "@geneui/icons";

// Components
import { IDropdownOption } from "@components/molecules/Dropdown";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import TextFieldWithAddon, { ITextFieldWithAddonProps } from "./index";

const currencyOptions: IDropdownOption[] = [
    { id: 1, label: "USD", value: "usd" },
    { id: 2, label: "EUR", value: "eur" },
    { id: 3, label: "AMD", value: "amd" }
];

const protocolOptions: IDropdownOption[] = [
    { id: 1, label: "https://", value: "https" },
    { id: 2, label: "http://", value: "http" }
];

const meta: Meta<ITextFieldWithAddonProps> = {
    title: "Molecules/TextFieldWithAddon",
    component: TextFieldWithAddon,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        id: args({ control: "text", ...propCategory.others }),
        size: args({ control: "select", ...propCategory.appearance }),
        label: args({ control: "text", ...propCategory.content }),
        required: args({ control: "boolean", ...propCategory.validation }),
        infoText: args({ control: "text", ...propCategory.content }),
        helperText: args({ control: "text", ...propCategory.content }),
        status: args({ control: "select", ...propCategory.validation }),
        placeholder: args({ control: "text", ...propCategory.content }),
        disabled: args({ control: "boolean", ...propCategory.states }),
        readOnly: args({ control: "boolean", ...propCategory.states }),
        "aria-label": args({ control: "text", ...propCategory.others }),
        value: args({ control: "text", ...propCategory.content }),
        defaultValue: args({ control: "text", ...propCategory.content }),
        clearable: args({ control: "boolean", ...propCategory.functionality }),
        IconBefore: args({ control: "false", ...propCategory.appearance }),
        IconAfter: args({ control: "false", ...propCategory.appearance }),
        onChange: args({ control: "false", ...propCategory.action }),
        onFocus: args({ control: "false", ...propCategory.action }),
        onBlur: args({ control: "false", ...propCategory.action }),
        onKeyDown: args({ control: "false", ...propCategory.action }),
        onClear: args({ control: "false", ...propCategory.action }),
        addonConfig: args({ control: "object", ...propCategory.content })
    },
    args: {
        size: "medium",
        status: "rest",
        label: "Label",
        helperText: "Helper text",
        placeholder: "Placeholder",
        addonConfig: { options: currencyOptions, defaultValue: "usd" }
    }
};

export default meta;

type Story = StoryObj<ITextFieldWithAddonProps>;

export const Default: Story = {};

export const WithIcons: Story = {
    args: {
        label: "Website",
        placeholder: "example.com",
        defaultValue: "example.com",
        IconBefore: Globe,
        IconAfter: Info,
        clearable: true,
        addonConfig: { position: "before", options: protocolOptions, defaultValue: "https" }
    }
};

const ControlledAddonStory = (renderProps: ITextFieldWithAddonProps) => {
    const [currency, setCurrency] = useState<string | null>("eur");

    return (
        <TextFieldWithAddon
            {...renderProps}
            addonConfig={{
                options: currencyOptions,
                value: currency,
                onChange: (option) => setCurrency(option?.value ?? null)
            }}
        />
    );
};

export const ControlledAddon: Story = {
    render: (renderProps) => <ControlledAddonStory {...renderProps} />
};
