import React, { FC } from "react";
import { Meta, StoryObj } from "@storybook/react";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import TextArea, { ITextAreaProps } from "./index";

const meta: Meta<ITextAreaProps> = {
    title: "Molecules/TextArea",
    component: TextArea,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        size: args({ control: "select", ...propCategory.appearance }),
        status: args({ control: "select", ...propCategory.appearance }),
        disabled: args({ control: "boolean", ...propCategory.states }),
        readOnly: args({ control: "boolean", ...propCategory.states }),
        required: args({ control: "boolean", ...propCategory.states }),
        label: args({ control: "text", ...propCategory.content }),
        infoText: args({ control: "text", ...propCategory.content }),
        placeholder: args({ control: "text", ...propCategory.content }),
        defaultValue: args({ control: "text", ...propCategory.content }),
        value: args({ control: "text", ...propCategory.content }),
        helperText: args({ control: "text", ...propCategory.content }),
        characterLimit: args({ control: "number", ...propCategory.content }),
        copyTooltipText: args({ control: "text", ...propCategory.content }),
        copiedTooltipText: args({ control: "text", ...propCategory.content }),
        copyable: args({ control: "boolean", ...propCategory.functionality }),
        resize: args({ control: "select", ...propCategory.functionality }),
        autoFocus: args({ control: "boolean", ...propCategory.functionality }),
        id: args({ control: "text", ...propCategory.others }),
        name: args({ control: "text", ...propCategory.others }),
        onChange: args({ control: "false", ...propCategory.action }),
        onFocus: args({ control: "false", ...propCategory.action }),
        onBlur: args({ control: "false", ...propCategory.action }),
        onKeyDown: args({ control: "false", ...propCategory.action })
    },
    args: {
        size: "large",
        status: "rest",
        resize: "vertical",
        label: "Label",
        placeholder: "Placeholder",
        helperText: "Helper Text",
        characterLimit: 100,
        copyTooltipText: "Copy",
        copiedTooltipText: "Copied!"
    }
};

export default meta;

type Story = StoryObj<ITextAreaProps>;

const StoryTemplate: FC<ITextAreaProps> = (props) => {
    return (
        <div style={{ width: 280 }}>
            <TextArea {...props} />
        </div>
    );
};

const sampleText = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam rhoncus nibh ac nisi.";

export const Default: Story = {
    render: (props) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <StoryTemplate {...props} />
            <StoryTemplate {...props} label={undefined} helperText={undefined} characterLimit={undefined} />
        </div>
    )
};

export const Copyable: Story = {
    render: (props) => <StoryTemplate {...props} />,
    args: {
        copyable: true,
        defaultValue: sampleText
    }
};

const states: { label: string; props: ITextAreaProps }[] = [
    { label: "Rest", props: {} },
    { label: "Error", props: { status: "error" } },
    { label: "Warning", props: { status: "warning" } },
    { label: "Disabled", props: { disabled: true } },
    { label: "Read only", props: { readOnly: true } }
];

export const States: Story = {
    render: (props) => (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 280px)", gap: 24, alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {states.map((state) => (
                    <TextArea key={state.label} {...props} {...state.props} size="large" label={state.label} />
                ))}
            </div>
            <TextArea {...props} size="medium" label="Medium" />
            <TextArea {...props} size="small" label="Small" />
        </div>
    ),
    args: {
        copyable: true,
        defaultValue: sampleText
    }
};

const resizeDirections: NonNullable<ITextAreaProps["resize"]>[] = ["none", "horizontal", "vertical", "all"];

export const Resize: Story = {
    render: (props) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {resizeDirections.map((resize) => (
                <StoryTemplate key={resize} {...props} resize={resize} label={resize} />
            ))}
        </div>
    ),
    args: {
        defaultValue: sampleText
    }
};
