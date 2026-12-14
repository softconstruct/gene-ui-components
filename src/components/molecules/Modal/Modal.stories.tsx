import React, { FC, FormEvent, useEffect, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";

import { Globe } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import Divider from "@components/atoms/Divider";
import Pill from "@components/atoms/Pill";
import Text from "@components/atoms/Text";
import Modal, { IModalProps } from "@components/molecules/Modal/Modal";
import QRCode from "@components/molecules/QRCode";
import TextField from "@components/molecules/TextField";
import Timeline from "@components/molecules/Timeline/Timeline";
import TimelinePoint from "@components/molecules/Timeline/TimelinePoint";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";

const meta: Meta<typeof Modal> = {
    title: "Molecules/Modal",
    component: Modal,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        size: args({
            control: "select",
            ...propCategory.appearance
        }),
        open: args({ control: "boolean", ...propCategory.states }),
        withPadding: args({ control: "boolean", ...propCategory.appearance }),
        hasCloseButton: args({ control: "boolean", ...propCategory.functionality }),
        onClose: args({ control: "false", ...propCategory.action }),
        shouldCloseOnOverlayClick: args({ control: "boolean", ...propCategory.functionality }),
        shouldCloseOnEscapePress: args({ control: "boolean", ...propCategory.functionality }),
        title: args({ control: "text", ...propCategory.content }),
        position: args({ control: "select", ...propCategory.appearance }),
        children: args({ control: "text", ...propCategory.content }),
        footerSwappable: args({ control: "text", ...propCategory.content }),
        status: args({ control: "select", ...propCategory.states }),
        actions: args({ control: "false", ...propCategory.functionality }),
        lockBodyScroll: args({ control: "boolean", ...propCategory.functionality })
    },
    args: {
        open: true,
        hasCloseButton: true,
        title: "Modal Title",
        shouldCloseOnOverlayClick: true,
        shouldCloseOnEscapePress: true,
        lockBodyScroll: false
    }
};

export default meta;

const timelineData = [{ title: "Task A", description: "Description A", status: "active" }] as const;

type Story = StoryObj<IModalProps>;
const ModalStory = (props) => {
    const { open } = props;
    const [isOpen, setIsOpen] = useState(!!open);

    useEffect(() => {
        setIsOpen(open);
    }, [open]);

    const handleClose = () => {
        setIsOpen(false);
    };

    return (
        <div style={{ height: "100vh" }}>
            <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
            <Modal
                {...props}
                open={isOpen}
                onClose={handleClose}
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
            />
        </div>
    );
};

export const Default: Story = {
    render: (props) => <ModalStory {...props} />,
    args: {
        title: "Default Modal",
        children: "This is the modal content."
    }
};

const ModalWithContent = (props) => {
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
        setIsOpen(!!props?.open);
    }, [props?.open]);
    const closeHandler = () => {
        setIsOpen(false);
    };
    return (
        <div style={{ height: "100vh" }}>
            <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
            <Modal
                {...props}
                onClose={closeHandler}
                open={isOpen}
                footerSwappable={<Pill appearance="success" text="Footer Content" Icon={Globe} filled />}
            >
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        maxHeight: "160px",
                        display: "flex",
                        alignItems: "center",
                        gap: "18px"
                    }}
                >
                    {props?.children || (
                        <>
                            <div style={{ maxWidth: "fit-content" }}>
                                <QRCode
                                    appearance="brand"
                                    level="Q"
                                    value="https://geneui-storybook.softconstruct.com/"
                                />
                            </div>
                            <Divider direction="vertical" />
                            <Timeline direction="horizontal">
                                {timelineData.map((timeline) => {
                                    return <TimelinePoint {...timeline} />;
                                })}
                            </Timeline>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export const withContent: Story = {
    render: (props) => <ModalWithContent {...props} />,
    args: {
        title: "Modal with Content"
    }
};

const USER_FORM_ID = "modal-user-form";

const ModalWithForm: FC<IModalProps> = (props) => {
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
        <div style={{ height: "100vh" }}>
            <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
            {savedUser && (
                <Text variant="bodyLargeMedium" as="p">
                    Saved: {savedUser}
                </Text>
            )}
            <Modal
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
            </Modal>
        </div>
    );
};

/**
 * The Save action is outside the form, so it reaches it through `type: "submit"` and `form`.
 * Enter in either field submits the form, and the required fields are validated first.
 */
export const WithForm: Story = {
    render: (props) => <ModalWithForm {...props} />,
    args: {
        title: "Create user"
    }
};
