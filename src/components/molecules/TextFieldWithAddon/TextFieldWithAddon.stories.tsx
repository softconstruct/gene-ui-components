import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import TextFieldWithAddon, { ITextFieldWithAddonProps } from "./index";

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
        "aria-label": args({ control: "text", ...propCategory.others })
    },
    args: {
        size: "medium",
        status: "rest",
        label: "Label",
        helperText: "Helper text",
        placeholder: "Placeholder"
    }
};

export default meta;

type Story = StoryObj<ITextFieldWithAddonProps>;

export const Default: Story = {};
