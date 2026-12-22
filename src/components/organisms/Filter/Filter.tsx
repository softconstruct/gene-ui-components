import React, { FC, FormEvent, KeyboardEvent, ReactNode, useEffect, useMemo, useState } from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

import { Save } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import { Popover, PopoverBody, PopoverFooter } from "@components/atoms/Popover";
import Drawer from "@components/molecules/Drawer";
import TextField from "@components/molecules/TextField";

// Constants
import { KEYBOARD_KEY } from "../../../constants";

// Styles
import "./Filter.scss";

// The input types whose Enter submits a form in the browser ("implicit submission"); the others keep Enter for themselves
const ENTER_SUBMITTING_INPUT_TYPES = [
    "text",
    "search",
    "url",
    "tel",
    "email",
    "password",
    "number",
    "date",
    "month",
    "week",
    "time",
    "datetime-local"
];

interface IFilterSaveConfig {
    /**
     * Text of the Save button.
     * @default "Save"
     */
    buttonText?: string;
    /**
     * Text of the save (confirm) button in the save popover.
     * @default "Save"
     */
    popoverSaveText?: string;
    /**
     * Text of the cancel button in the save popover.
     * @default "Cancel"
     */
    popoverCancelText?: string;
    /**
     * Label of the filter name field in the save popover.
     */
    popoverLabelText?: string;
    /**
     * Disables the Save button.
     * @default false
     */
    buttonDisabled?: boolean;
    /**
     * Shows the loading state of the Save button.
     * @default false
     */
    buttonLoading?: boolean;
    /**
     * Text of the Saved Filters button in the panel header.
     * @default "Saved Filters"
     */
    savedFiltersText?: string;
    /**
     * Callback fired when the Saved Filters button is clicked. Providing it renders the button in the panel header;
     * showing the saved filters is up to the consumer.
     */
    onSavedFiltersClick?: () => void;
    /**
     * Whether the save popover is open.
     * The popover is owned by the consumer: open it from `onPopoverOpenChange` and, once the save succeeded,
     * close it from `onSave`. A rejected save must leave it open, so the user keeps the typed name.
     */
    popoverOpen: boolean;
    /**
     * Callback fired when the save popover requests to open or close
     * (Save button, cancel button, Escape key, outside click, panel close). Confirming the save does not fire it.
     */
    onPopoverOpenChange: (open: boolean) => void;
    /**
     * Whether a save is in progress.
     * Disables the filter name field and the cancel button, runs the loading state of the save (confirm) button
     * and keeps the save from being confirmed again.
     * @default false
     */
    popoverSaveLoading?: boolean;
    /**
     * Callback fired when the save popover is confirmed, by its save button or by Enter in the filter name field.
     * Receives the filter name as typed by the user;
     * storing the current filter values under that name is up to the consumer.
     * The panel reports the confirm and nothing more: keeping `popoverSaveLoading` on while the save runs,
     * and turning `popoverOpen` off once it succeeded, is the consumer's.
     */
    onSave: (name: string) => void;
}

interface IFilterProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Controls the visibility of the Filter panel.
     */
    open?: boolean;
    /**
     * The title text displayed in the panel header.
     */
    title?: string;
    /**
     * The filter fields. Their values are owned by the consumer.
     */
    children?: ReactNode;
    /**
     * Text of the Apply button. The button is always rendered.
     * @default "Apply"
     */
    applyText?: string;
    /**
     * Text of the Reset button. The button is always rendered.
     * @default "Reset"
     */
    resetText?: string;
    /**
     * Disables the Apply button.
     */
    applyDisabled?: boolean;
    /**
     * Disables the Reset button.
     */
    resetDisabled?: boolean;
    /**
     * Configuration object for saving the filters.
     * Providing it renders the Save button with its save popover, and the Saved Filters button
     * when `onSavedFiltersClick` is set; otherwise the panel has no saving.
     * The save popover and the save state are owned by the consumer, since only the consumer knows whether
     * the save succeeded.
     * @example
     * saveConfig={{
     *   popoverOpen: isSaveOpen,
     *   popoverSaveLoading: isSaving,
     *   onPopoverOpenChange: setIsSaveOpen,
     *   onSave: async (name) => {
     *     setIsSaving(true);
     *     try {
     *       await api.saveFilter(name, values);
     *       setIsSaveOpen(false);
     *     } finally {
     *       setIsSaving(false);
     *     }
     *   }
     * }}
     */
    saveConfig?: IFilterSaveConfig;
    /**
     * Callback fired when the Apply button is clicked, or when Enter is pressed in a single-line field of the panel
     * (unless `applyDisabled`). A field that gives Enter its own meaning keeps it by calling `event.preventDefault()`;
     * a field inside the consumer's own `<form>` submits that form instead.<br>
     * On Enter the field keeps the focus, so its value is applied as reported by its last `onChange`: a field that
     * corrects its value only when it loses the focus (`NumberField` clamping to `min`/`max`, `TimePicker` completing a
     * partly typed time) is applied uncorrected, as a browser submits a form on Enter. Validate the values in `onApply`.
     */
    onApply?: () => void;
    /**
     * Callback fired when the Reset button is clicked.
     */
    onReset?: () => void;
    /**
     * Callback fired when the panel is requested to be closed (close button, Escape key or overlay click).
     */
    onClose?: () => void;
}

/**
 * Filter is a Drawer panel that groups a page's filter fields and lets users apply, reset and save them.
 */
const Filter: FC<IFilterProps> = ({
    className,
    open,
    title,
    children,
    applyText = "Apply",
    resetText = "Reset",
    applyDisabled,
    resetDisabled,
    saveConfig,
    onApply,
    onReset,
    onClose
}) => {
    const [saveButtonProps, setSaveButtonProps] = useState({});
    const [saveName, setSaveName] = useState("");
    const saveFormId = useMemo(() => `filter-save-form-${nanoid()}`, []);

    const isSavePopoverOpen = !!saveConfig?.popoverOpen;

    // The fields are the consumer's content, which may hold its own forms and buttons, so the panel can't wrap them in a
    // `<form>` of its own: it applies on Enter the way a browser submits a form on it.
    const fieldsKeyDownHandler = (event: KeyboardEvent<HTMLDivElement>) => {
        const { target, currentTarget, nativeEvent } = event;

        if (event.key !== KEYBOARD_KEY.ENTER || event.repeat || event.defaultPrevented || nativeEvent.isComposing)
            return;
        // React bubbles events out of portals: a dropdown's search field is not a field of the panel
        if (!(target instanceof HTMLInputElement) || !currentTarget.contains(target)) return;
        if (target.form || !ENTER_SUBMITTING_INPUT_TYPES.includes(target.type) || applyDisabled) return;

        event.preventDefault();
        onApply?.();
    };

    useEffect(() => {
        if (open && saveConfig) return;
        if (saveConfig?.popoverOpen) saveConfig.onPopoverOpenChange(false);
        setSaveButtonProps({});
    }, [open, saveConfig]);

    useEffect(() => {
        if (!isSavePopoverOpen) setSaveName("");
    }, [isSavePopoverOpen]);

    const renderSavedFiltersButton = ({
        savedFiltersText = "Saved Filters",
        onSavedFiltersClick
    }: Pick<IFilterSaveConfig, "savedFiltersText" | "onSavedFiltersClick">) =>
        onSavedFiltersClick && (
            <Button
                Icon={Save}
                iconPosition="before"
                appearance="secondary"
                layout="text"
                onClick={onSavedFiltersClick}
            >
                {savedFiltersText}
            </Button>
        );

    const renderSaveSection = ({
        buttonText = "Save",
        buttonDisabled,
        buttonLoading,
        popoverSaveText = "Save",
        popoverCancelText = "Cancel",
        popoverLabelText,
        popoverOpen,
        popoverSaveLoading,
        onPopoverOpenChange,
        onSave
    }: Omit<IFilterSaveConfig, "savedFiltersText" | "onSavedFiltersClick">) => (
        <>
            <Button
                {...saveButtonProps}
                className="filter__save"
                appearance="secondary"
                disabled={buttonDisabled}
                loading={buttonLoading}
                onClick={() => onPopoverOpenChange(!popoverOpen)}
            >
                {buttonText}
            </Button>
            <Popover
                open={popoverOpen}
                position={document.dir === "rtl" ? "top-right" : "top-left"}
                withArrow={false}
                setProps={setSaveButtonProps}
                onClose={() => onPopoverOpenChange(false)}
                mobileHeightMode="fit"
            >
                <PopoverBody withScrollbar={false}>
                    <form
                        id={saveFormId}
                        className="filter__saveForm"
                        onSubmit={(event: FormEvent<HTMLFormElement>) => {
                            event.preventDefault();
                            // React bubbles the submit out of the popover portal into a `<form>` the Filter sits in
                            event.stopPropagation();
                            if (!popoverSaveLoading) onSave(saveName);
                        }}
                    >
                        <TextField
                            size="large"
                            label={popoverLabelText}
                            value={saveName}
                            required
                            autoFocus
                            autoComplete="off"
                            disabled={popoverSaveLoading}
                            onChange={(event) => setSaveName(event.target.value)}
                        />
                    </form>
                </PopoverBody>
                <PopoverFooter
                    actions={[
                        {
                            id: "filter-save-cancel",
                            text: popoverCancelText,
                            appearance: "secondary",
                            disabled: popoverSaveLoading,
                            onClick: () => onPopoverOpenChange(false)
                        },
                        {
                            id: "filter-save-submit",
                            text: popoverSaveText,
                            type: "submit",
                            form: saveFormId,
                            disabled: !saveName,
                            loading: popoverSaveLoading
                        }
                    ]}
                />
            </Popover>
        </>
    );

    return (
        <Drawer
            className={classNames("filter", className)}
            open={open}
            size="small"
            title={title}
            hasCloseButton
            shouldCloseOnEscapePress={!isSavePopoverOpen}
            onClose={onClose}
            actions={[
                {
                    children: resetText,
                    appearance: "secondary",
                    layout: "text",
                    disabled: resetDisabled,
                    onClick: onReset
                },
                { children: applyText, disabled: applyDisabled, onClick: onApply }
            ]}
            headerSwappable={saveConfig && renderSavedFiltersButton(saveConfig)}
            footerSwappable={saveConfig && renderSaveSection(saveConfig)}
        >
            <div className="filter__fields" role="presentation" onKeyDown={fieldsKeyDownHandler}>
                {children}
            </div>
        </Drawer>
    );
};

export { IFilterProps, IFilterSaveConfig, Filter as default };
