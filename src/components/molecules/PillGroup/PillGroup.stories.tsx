import React from "react";
import { Meta, StoryObj } from "@storybook/react";

// Components
import Pill from "@components/atoms/Pill";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
import PillGroup, { IPillGroupProps } from "./index";

const currencies = "AMD USD EUR GBP CHF JPY CAD AUD NZD SEK NOK DKK PLN CZK HUF RON BGN TRY GEL KZT".split(" ");

const renderPills = (values: string[]) =>
    values.map((value) => <Pill key={value} text={value} appearance="neutral" filled withDot={false} />);

const meta: Meta<IPillGroupProps> = {
    title: "Molecules/PillGroup",
    component: PillGroup,
    argTypes: {
        label: args({ control: "text", ...propCategory.content }),
        children: args({ control: "false", ...propCategory.content }),
        maxVisible: args({ control: "number", ...propCategory.functionality }),
        renderMoreAriaLabel: args({ control: "false", ...propCategory.functionality }),
        size: args({ control: "select", ...propCategory.appearance }),
        className: args({ control: "false", ...propCategory.appearance })
    },
    args: {
        label: "Supported currencies",
        size: "small",
        renderMoreAriaLabel: (hiddenCount) => `Show ${hiddenCount} more currencies`,
        children: renderPills(currencies.slice(0, 8))
    }
};

export default meta;

type Story = StoryObj<IPillGroupProps>;

export const Default: Story = {};

export const WithMaxVisible: Story = {
    args: {
        maxVisible: 3
    }
};

export const DifferentCounts: Story = {
    argTypes: {
        label: { control: false }
    },
    render: ({ label: _label, children: _children, ...props }) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {[1, 2, 4, 8, 20].map((count) => (
                <PillGroup key={count} {...props} label={`Currencies: ${count}`}>
                    {renderPills(currencies.slice(0, count))}
                </PillGroup>
            ))}
        </div>
    )
};

export const WithoutLabel: Story = {
    args: {
        label: undefined
    }
};
