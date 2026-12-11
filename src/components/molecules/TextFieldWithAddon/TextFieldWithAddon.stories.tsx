import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import TextFieldWithAddon, { ITextFieldWithAddonProps } from "./index";

const meta: Meta<ITextFieldWithAddonProps> = {
    title: "Molecules/TextFieldWithAddon",
    component: TextFieldWithAddon,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance })
    }
};

export default meta;

type Story = StoryObj<ITextFieldWithAddonProps>;

export const Default: Story = {};
