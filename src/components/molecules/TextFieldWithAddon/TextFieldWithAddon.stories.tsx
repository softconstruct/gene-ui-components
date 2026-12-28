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

const columnOptions: IDropdownOption[] = [
    { id: 1, label: "Name", value: "name" },
    { id: 2, label: "Email", value: "email" },
    { id: 3, label: "Country", value: "country" },
    { id: 4, label: "Status", value: "status" },
    { id: 5, label: "Created", value: "created" }
];

const meta: Meta<ITextFieldWithAddonProps> = {
    title: "Molecules/TextFieldWithAddon",
    component: TextFieldWithAddon,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        id: args({ control: "text", ...propCategory.others }),
        name: args({ control: "text", ...propCategory.others }),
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
        addonConfig: { options: currencyOptions, defaultValue: "usd", "aria-label": "Currency" }
    }
};

export default meta;

type Story = StoryObj<ITextFieldWithAddonProps>;

export const Default: Story = {};

const WithIconsStory = (renderProps: ITextFieldWithAddonProps) => {
    const [protocol, setProtocol] = useState<string | null>("https");

    return (
        <TextFieldWithAddon
            {...renderProps}
            addonConfig={{
                position: "before",
                options: protocolOptions,
                value: protocol,
                "aria-label": "Protocol",
                onChange: (option) => {
                    if (!Array.isArray(option)) setProtocol(option?.value ?? null);
                }
            }}
        />
    );
};

export const WithIcons: Story = {
    args: {
        label: "Website",
        placeholder: "example.com",
        defaultValue: "example.com",
        IconBefore: Globe,
        IconAfter: Info,
        clearable: true
    },
    render: (renderProps) => <WithIconsStory {...renderProps} />
};

export const MultiSelect: Story = {
    args: {
        label: "Search",
        placeholder: "Search in columns",
        addonConfig: {
            variant: "multi",
            options: columnOptions,
            defaultValues: ["name", "email", "country"],
            placeholder: "Columns",
            "aria-label": "Search columns",
            selectAllLabel: "Select all",
            clearLabel: "Clear"
        }
    }
};

const caseStyle = { width: 300 } as const;
const casesStyle = { display: "flex", flexWrap: "wrap", gap: "2rem" } as const;

const readOnlyCases: ({ key: string } & Partial<ITextFieldWithAddonProps>)[] = [
    {
        key: "single",
        label: "Single select",
        addonConfig: { options: currencyOptions, defaultValue: "usd", "aria-label": "Currency" }
    },
    {
        key: "multiOneValue",
        label: "Multi select, one value",
        addonConfig: {
            variant: "multi",
            options: columnOptions,
            defaultValues: ["name"],
            "aria-label": "Search columns"
        }
    },
    {
        key: "multiSeveralValues",
        label: "Multi select, several values",
        addonConfig: {
            variant: "multi",
            options: columnOptions,
            defaultValues: ["name", "email", "country"],
            "aria-label": "Search columns"
        }
    }
];

export const ReadOnly: Story = {
    args: { readOnly: true, defaultValue: "Value" },
    render: (renderProps) => (
        <div style={casesStyle}>
            {readOnlyCases.map(({ key, ...item }) => (
                <div key={key} style={caseStyle}>
                    <TextFieldWithAddon {...renderProps} {...item} />
                </div>
            ))}
        </div>
    )
};
