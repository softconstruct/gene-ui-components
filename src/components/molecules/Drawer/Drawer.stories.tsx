import React, { FC, FormEvent, useEffect, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";

import { Globe } from "@geneui/icons";

// Components
import Avatar from "@components/atoms/Avatar";
import Button from "@components/atoms/Button";
import Pill from "@components/atoms/Pill";
import Text from "@components/atoms/Text";
import Drawer, { IDrawerProps } from "@components/molecules/Drawer/Drawer";
import TextField from "@components/molecules/TextField";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";

const meta: Meta<IDrawerProps> = {
    title: "Molecules/Drawer",
    component: Drawer,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        size: args({ control: "select", ...propCategory.appearance }),
        position: args({ control: "select", ...propCategory.appearance }),
        withPadding: args({ control: "boolean", ...propCategory.appearance }),
        title: args({ control: "text", ...propCategory.content }),
        hasCloseButton: args({ control: "boolean", ...propCategory.functionality }),
        open: args({ control: "boolean", ...propCategory.states }),
        lockBodyScroll: args({ control: "boolean", ...propCategory.functionality }),
        shouldCloseOnEscapePress: args({ control: "boolean", ...propCategory.functionality }),
        shouldCloseOnOverlayClick: args({ control: "boolean", ...propCategory.functionality }),
        onClose: args({ control: "false", ...propCategory.action }),
        children: args({ control: "text", ...propCategory.content }),
        actions: args({ control: "false", ...propCategory.functionality }),
        headerSwappable: args({ control: "text", ...propCategory.content }),
        footerSwappable: args({ control: "text", ...propCategory.content }),
        variant: args({ control: "select", ...propCategory.appearance })
    },
    args: {
        withPadding: true,
        title: "Drawer Title",
        open: true,
        size: "large",
        shouldCloseOnOverlayClick: true,
        shouldCloseOnEscapePress: true,
        hasCloseButton: true,
        lockBodyScroll: false
    }
};

export default meta;

type Story = StoryObj<IDrawerProps>;

const DrawerTemplate: FC = (props) => {
    const { open } = props;
    const [isOpen, setIsOpen] = useState(!!open);
    const [isNestedOpen, setIsNestedOpen] = useState(false);

    const { children } = props;

    useEffect(() => {
        setIsOpen(open);
    }, [open]);

    const handleClose = () => {
        setIsOpen(false);
    };

    const handleNestedClose = () => {
        setIsNestedOpen(false);
    };
    return (
        <>
            <Button onClick={() => setIsOpen(true)}>Open Drawer</Button>
            <Drawer
                {...props}
                onClose={handleClose}
                open={isOpen}
                headerSwappable={<Pill appearance="lagoon" text="Header Content" Icon={Globe} filled />}
                footerSwappable={<Pill appearance="success" text="Footer Content" Icon={Globe} filled />}
                actions={[
                    {
                        children: "Secondary",
                        appearance: "secondary",
                        onClick: handleClose
                    },
                    {
                        children: "Primary",
                        appearance: "primary"
                    }
                ]}
            >
                {children || (
                    <div
                        className="flex_wrapper"
                        style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "start" }}
                    >
                        <Avatar size="large" />
                        <Button onClick={() => setIsNestedOpen(true)}>Open Nested drawer</Button>
                    </div>
                )}
            </Drawer>
            <Drawer
                size="small"
                open={isNestedOpen}
                hasCloseButton
                onClose={handleNestedClose}
                title="Nested Drawer"
                footerSwappable={<Pill appearance="success" text="Footer Content" Icon={Globe} filled />}
            >
                Lorem ipsum dolor sit amet, consectetur adipisicing elit. Assumenda corporis ex itaque magnam nisi
                praesentium quisquam sint vero. Adipisci aspernatur at eum magnam nihil odio optio recusandae sequi sit
                voluptas?
            </Drawer>
        </>
    );
};

const DrawerInlineTemplate: FC = (props) => {
    const { open } = props;
    const [isOpen, setIsOpen] = useState(!!open);
    const { children } = props;

    useEffect(() => {
        setIsOpen(open);
    }, [open]);

    const handleClose = () => {
        setIsOpen(false);
    };

    return (
        <div style={{ height: "100vh", width: "100%", display: "flex", justifyContent: "space-between" }}>
            <Button onClick={() => setIsOpen((prev) => !prev)}>{isOpen ? `Close` : `Open`} Drawer</Button>
            <Drawer
                {...props}
                onClose={handleClose}
                open={isOpen}
                headerSwappable={<Pill appearance="lagoon" text="Header Content" Icon={Globe} filled />}
                footerSwappable={<Pill appearance="success" text="Footer Content" Icon={Globe} filled />}
                actions={[
                    {
                        children: "Secondary",
                        appearance: "secondary",
                        onClick: handleClose
                    },
                    {
                        children: "Primary",
                        appearance: "primary"
                    }
                ]}
            >
                {children || (
                    <div
                        className="flex_wrapper"
                        style={{ display: "flex", flexDirection: "column", gap: "16px", alignItems: "start" }}
                    >
                        <Avatar size="large" />
                    </div>
                )}
            </Drawer>
        </div>
    );
};

export const Default: Story = {
    render: (props) => <DrawerTemplate {...props} />
};

export const InlineContent: Story = {
    render: (props) => <DrawerInlineTemplate {...props} />,
    args: {
        variant: "inline"
    }
};

const USER_FORM_ID = "drawer-user-form";

const DrawerWithForm: FC<IDrawerProps> = (props) => {
    const { open } = props;
    const [isOpen, setIsOpen] = useState(!!open);
    const [isSaving, setIsSaving] = useState(false);
    const [savedUser, setSavedUser] = useState("");

    useEffect(() => {
        setIsOpen(!!open);
    }, [open]);

    const closeHandler = () => {
        setIsOpen(false);
    };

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
        <>
            <Button onClick={() => setIsOpen(true)}>Open Drawer</Button>
            {savedUser && (
                <Text variant="bodyLargeMedium" as="p">
                    Saved: {savedUser}
                </Text>
            )}
            <Drawer
                {...props}
                open={isOpen}
                onClose={closeHandler}
                actions={[
                    { children: "Cancel", appearance: "secondary", disabled: isSaving, onClick: closeHandler },
                    { children: "Save", type: "submit", form: USER_FORM_ID, loading: isSaving }
                ]}
            >
                <form
                    id={USER_FORM_ID}
                    onSubmit={submitHandler}
                    style={{ display: "flex", flexDirection: "column", gap: "var(--guit-ref-spacing-large)" }}
                >
                    <TextField label="First name" name="firstName" required autoFocus />
                    <TextField label="Last name" name="lastName" required />
                </form>
            </Drawer>
        </>
    );
};

/**
 * The Save action is outside the form, so it reaches it through `type: "submit"` and `form`.
 * Enter in either field submits the form, and the required fields are validated first.
 */
export const WithForm: Story = {
    render: (props) => <DrawerWithForm {...props} />,
    args: {
        title: "Create user",
        size: "small"
    }
};
