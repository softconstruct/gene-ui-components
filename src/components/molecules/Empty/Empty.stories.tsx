import React from "react";
import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import Empty, { IEmptyProps } from "./index";

const appearances: NonNullable<IEmptyProps["appearance"]>[] = [
    "noData",
    "noResult",
    "success",
    "warning",
    "info",
    "error",
    "notFound",
    "forbidden",
    "serverError"
];

const meta: Meta<IEmptyProps> = {
    title: "Molecules/Empty",
    component: Empty,
    argTypes: {
        size: args({ control: "select", ...propCategory.appearance }),
        className: args({ control: "false", ...propCategory.appearance }),
        title: args({ control: "text", ...propCategory.content }),
        description: args({ control: "text", ...propCategory.content }),
        src: args({ control: "text", ...propCategory.content }),
        actions: args({ control: "false", ...propCategory.functionality }),
        appearance: args({ control: "select", ...propCategory.appearance })
    },
    args: {
        title: "Empty title",
        size: "medium",
        description: "Some detailed description for the Empty component",
        appearance: "noData",
        actions: [
            {
                children: "Secondary",
                appearance: "secondary",
                layout: "outline"
            },
            {
                children: "Primary",
                appearance: "primary"
            }
        ]
    }
};

export default meta;

type Story = StoryObj<IEmptyProps>;

export const Default: Story = {};

export const Appearances: Story = {
    render: (props) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4rem" }}>
            {appearances.map((appearance) => (
                <Empty key={appearance} {...props} appearance={appearance} title={appearance} />
            ))}
        </div>
    ),
    args: {
        description: undefined,
        actions: undefined
    },
    argTypes: {
        appearance: { control: false },
        title: { control: false }
    }
};
