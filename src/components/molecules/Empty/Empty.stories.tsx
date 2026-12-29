import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import Empty, { IEmptyProps } from "./index";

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

export const NoResult: Story = {
    args: {
        appearance: "noResult"
    }
};

export const Success: Story = {
    args: {
        appearance: "success"
    }
};

export const Warning: Story = {
    args: {
        appearance: "warning"
    }
};

export const Info: Story = {
    args: {
        appearance: "info"
    }
};

export const Error: Story = {
    args: {
        appearance: "error"
    }
};

export const NotFound: Story = {
    args: {
        appearance: "notFound"
    }
};

export const Forbidden: Story = {
    args: {
        appearance: "forbidden"
    }
};

export const ServerError: Story = {
    args: {
        appearance: "serverError"
    }
};
