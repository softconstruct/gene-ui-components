import React, { ComponentType, FC, FormEvent, useRef, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";

// Components
import TextField from "@components/molecules/TextField";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import Avatar from "../Avatar";
import Button from "../Button";
import Text from "../Text";
import { IPopoverProps, Popover, PopoverBody, PopoverFooter } from "./index";

const meta: Meta<IPopoverProps> = {
    title: "Atoms/Popover",
    component: Popover,
    subcomponents: {
        PopoverBody: PopoverBody as ComponentType<unknown>,
        PopoverFooter: PopoverFooter as ComponentType<unknown>
    },
    argTypes: {
        position: args({ control: "select", ...propCategory.appearance }),
        margin: args({ control: "number", ...propCategory.appearance }),
        size: args({ control: "select", ...propCategory.appearance }),
        fitReference: args({ control: "boolean", ...propCategory.appearance }),
        open: args({ control: "boolean", ...propCategory.states, defaultValue: undefined }),
        withArrow: args({ control: "boolean", ...propCategory.states }),
        hasCloseButton: args({ control: "boolean", ...propCategory.functionality }),
        disableReposition: args({ control: "boolean", ...propCategory.states }),
        children: args({ control: "false", ...propCategory.content }),
        title: args({ control: "text", ...propCategory.content }),
        Icon: args({ control: "component", ...propCategory.content }),
        setProps: args({ control: "false", ...propCategory.functionality }),
        onClose: args({ control: "false", ...propCategory.action }),
        defaultOpen: args({ control: "boolean", ...propCategory.states }),
        trigger: args({ control: "boolean", ...propCategory.functionality }),
        mobileHeightMode: args({ control: "select", ...propCategory.appearance }),
        disableMobileSpreadsheet: args({ control: "boolean", ...propCategory.functionality }),
        withFocusManagement: args({ control: "boolean", ...propCategory.functionality })
    },
    args: {
        margin: 15,
        position: "bottom-left",
        size: "medium",
        title: "Popover",
        onClose: () => {},
        hasCloseButton: true
    }
};

export default meta;

type Story = StoryObj<IPopoverProps>;

const PopoverStoryComponent: FC<IPopoverProps> = (props) => {
    const popRef = useRef(null);
    const [propsForContent, setPropsForContent] = useState({});
    const { size, fitReference, title: titleProp } = props;
    const title = !fitReference && size !== "small" ? titleProp : "";

    return (
        <div style={{ margin: "500px 500px", height: 1000 }}>
            <Popover {...props} title={title} setProps={setPropsForContent} ref={popRef} defaultOpen>
                <PopoverBody>
                    <span>
                        Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of
                        classical Latin literature from 45 BC, making it over 2000 years old. Richard McClintock, a
                        Latin professor at Hampden-Sydney College in Virginia, looked up one of the more obscure Latin
                        words, consectetur, from a Lorem Ipsum passage, and going through the cites of the word in
                        classical literature, discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32
                        and 1.10.33 of de Finibus Bonorum et Malorum (The Extremes of Good and Evil) by Cicero, written
                        in 45 BC. This book is a treatise on the theory of ethics, very popular during the Renaissance.
                        The first line of Lorem Ipsum, Lorem ipsum dolor sit amet.., comes from a line in section
                        1.10.32.
                    </span>
                </PopoverBody>

                {!fitReference && size !== "small" && (
                    <PopoverFooter
                        actions={[
                            {
                                text: "Secondary",
                                appearance: "secondary",
                                onClick: () => {}
                            },
                            {
                                text: "Primary",
                                appearance: "primary",
                                onClick: () => {}
                            }
                        ]}
                    >
                        <Avatar size="small" fullName="John Doe" color="blue" />
                    </PopoverFooter>
                )}
            </Popover>
            <Button onClick={() => {}} {...propsForContent}>
                Click for open
            </Button>
        </div>
    );
};

export const Default: Story = {
    render: (props: IPopoverProps) => <PopoverStoryComponent {...props} />,
    args: {
        defaultOpen: true
    }
};

const WithoutHeaderAndFooterComponent: FC<IPopoverProps> = (props) => {
    const [propsForContent, setPropsForContent] = useState({});
    return (
        <div style={{ margin: "500px 500px", height: 1000 }}>
            <Popover {...props} setProps={setPropsForContent} title="">
                <PopoverBody>
                    <span>
                        Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of
                        classical Latin literature from 45 BC, making it over 2000 years old. Richard McClintock, a
                        Latin professor at Hampden-Sydney College in Virginia, looked up one of the more obscure Latin
                        words, consectetur, from a Lorem Ipsum passage, and going through the cites of the word in
                        classical literature, discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32
                        and 1.10.33 of de Finibus Bonorum et Malorum (The Extremes of Good and Evil) by Cicero, written
                        in 45 BC. This book is a treatise on the theory of ethics, very popular during the Renaissance.
                        The first line of Lorem Ipsum, Lorem ipsum dolor sit amet.., comes from a line in section
                        1.10.32.
                    </span>
                </PopoverBody>
            </Popover>
            <Button onClick={() => {}} {...propsForContent}>
                Click for open
            </Button>
        </div>
    );
};

export const WithoutHeaderAndFooter: Story = {
    render: (props: IPopoverProps) => <WithoutHeaderAndFooterComponent {...props} />
};

const USER_FORM_ID = "popover-user-form";

const WithFormComponent: FC<IPopoverProps> = (props) => {
    const [propsForContent, setPropsForContent] = useState({});
    const [isOpen, setIsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [savedUser, setSavedUser] = useState("");

    const submitHandler = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setIsSaving(true);
        // Stands for the request that saves the user
        setTimeout(() => {
            setSavedUser(`${data.get("firstName")} ${data.get("lastName")}`);
            setIsSaving(false);
            setIsOpen(false);
        }, 1000);
    };

    return (
        <div style={{ margin: "500px 500px", height: 1000 }}>
            <Popover {...props} open={isOpen} setProps={setPropsForContent} onClose={() => setIsOpen(false)}>
                <PopoverBody>
                    <form
                        id={USER_FORM_ID}
                        onSubmit={submitHandler}
                        style={{ display: "flex", flexDirection: "column", gap: "var(--guit-ref-spacing-large)" }}
                    >
                        <TextField label="First name" name="firstName" required autoFocus />
                        <TextField label="Last name" name="lastName" required />
                    </form>
                </PopoverBody>
                <PopoverFooter
                    actions={[
                        {
                            text: "Cancel",
                            appearance: "secondary",
                            disabled: isSaving,
                            onClick: () => setIsOpen(false)
                        },
                        { text: "Save", appearance: "primary", type: "submit", form: USER_FORM_ID, loading: isSaving }
                    ]}
                />
            </Popover>
            <Button {...propsForContent} onClick={() => setIsOpen((prev) => !prev)}>
                Create user
            </Button>
            {savedUser && (
                <Text variant="bodyLargeMedium" as="p">
                    Saved: {savedUser}
                </Text>
            )}
        </div>
    );
};

/**
 * The Save action is in `PopoverFooter`, outside the form in `PopoverBody`, so it reaches the form through
 * `type: "submit"` and `form`. Enter in either field submits the form, and the required fields are validated first.
 */
export const WithForm: Story = {
    render: (props: IPopoverProps) => <WithFormComponent {...props} />,
    args: {
        title: "Create user"
    }
};
