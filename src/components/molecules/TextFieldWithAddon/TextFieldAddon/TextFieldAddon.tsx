import React, { FC, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames";

import { CaretDownFilled } from "@geneui/icons";

// Components
import { IDropdownOption } from "@components/molecules/Dropdown";
import { DEFAULT_CLEAR_LABEL, DEFAULT_SELECT_ALL_LABEL } from "@components/molecules/Dropdown/constants";

import DropdownPopover, { IDropdownPopoverRef, useDropdownSelection } from "@internal/components/DropdownPopover";

// Hooks
import { useWindowSize } from "@hooks/index";

// Helpers
import { getCompactSelectedView } from "../../../../helpers";
// Constants
import { iconSizeMap } from "../constants";

// Styles
import "./TextFieldAddon.scss";

interface ITextFieldAddonProps {
    /**
     * Side of the field the addon is attached to.<br>
     * Possible values: `before | after`
     */
    position: "before" | "after";
    /**
     * Size of the `TextFieldWithAddon` the addon belongs to.<br>
     * Possible values: `large | medium | small`
     */
    size: "large" | "medium" | "small";
    /**
     * Options of the addon dropdown.
     */
    options: IDropdownOption[];
    /**
     * Selection mode of the addon dropdown.<br>
     * Possible values: `single | multi`
     * @default "single"
     */
    variant?: "single" | "multi";
    /**
     * `value` of the selected option; the addon shows that option's `label` (controlled, `single` variant).
     */
    value?: string | null;
    /**
     * `value` of the option selected initially; the addon shows that option's `label` (uncontrolled, `single` variant).
     */
    defaultValue?: string | null;
    /**
     * `value`s of the selected options (controlled, `multi` variant).
     */
    values?: string[];
    /**
     * `value`s of the options selected initially (uncontrolled, `multi` variant).
     */
    defaultValues?: string[];
    /**
     * Text shown when no option is selected.
     */
    placeholder?: string;
    /**
     * Label of the select-all checkbox in the menu (`multi` variant).
     * @default "Select All"
     */
    selectAllLabel?: string;
    /**
     * Label of the clear button in the menu (`multi` variant).
     * @default "Clear"
     */
    clearLabel?: string;
    /**
     * Shows the addon as disabled.
     */
    disabled?: boolean;
    /**
     * Shows the addon as read-only. The menu opens only in `multi` variant with more than one selected option
     * and lists the selected options.
     */
    readOnly?: boolean;
    /**
     * Text shown in the menu when `options` is empty.
     */
    emptyText?: string;
    /**
     * Accessible name of the addon, e.g. `Currency`. Screen readers announce it before the selected option or the placeholder.
     */
    "aria-label"?: string;
    /**
     * Called with the selected option (`single` variant), the selected options (`multi` variant), or `null`.
     */
    onChange?: (value: IDropdownOption | IDropdownOption[] | null) => void;
}

/**
 * Dropdown trigger of `TextFieldWithAddon`, joined to the start or end of the field.
 */
const TextFieldAddon: FC<ITextFieldAddonProps> = ({
    position,
    size,
    options,
    variant = "single",
    value,
    defaultValue,
    values,
    defaultValues,
    placeholder,
    selectAllLabel = DEFAULT_SELECT_ALL_LABEL,
    clearLabel = DEFAULT_CLEAR_LABEL,
    emptyText,
    "aria-label": ariaLabel,
    disabled,
    readOnly,
    onChange
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popoverProps, setPopoverProps] = useState<Record<string, unknown>>({});
    const dropdownPopoverRef = useRef<IDropdownPopoverRef | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const contentRef = useRef<HTMLSpanElement | null>(null);
    const [contentWidth, setContentWidth] = useState(0);
    const { width: windowWidth } = useWindowSize();
    const isMulti = variant === "multi";

    const {
        selectedSingleValue,
        selectedMultipleValues,
        selectedValues,
        selectedSingleOption,
        selectedMultiOptions,
        selectAllChecked,
        selectAllIndeterminate,
        clearDisabled,
        selectOption,
        selectAll,
        clear
    } = useDropdownSelection({
        variant,
        options,
        value,
        defaultValue,
        values,
        defaultValues,
        disabled,
        readOnly,
        onChange
    });

    useEffect(() => {
        const contentNode = contentRef.current;
        if (!contentNode) return;
        // Measure the input together with the suffix: the input alone gets narrower once the suffix is shown.
        setContentWidth(contentNode.clientWidth);
    }, [windowWidth, selectedSingleValue, selectedMultipleValues, size]);

    const selectedView = useMemo(() => {
        if (isMulti) {
            const selectedLabels = selectedMultiOptions.map((option) => option.label);
            return getCompactSelectedView(selectedLabels, contentWidth, inputRef.current);
        }

        return { visibleText: selectedSingleOption?.label || "", suffixText: "" };
    }, [isMulti, selectedMultiOptions, selectedSingleOption, contentWidth]);

    const selectedLabel = [selectedView.visibleText, selectedView.suffixText].filter(Boolean).join(" ");
    const accessibleName = [ariaLabel, selectedLabel || placeholder].filter(Boolean).join(", ") || undefined;
    const isInteractive = !disabled && (!readOnly || (isMulti && selectedMultiOptions.length > 1));
    const isRtl = typeof document !== "undefined" && document.dir === "rtl";
    const isMenuAlignedRight = (position === "after") !== isRtl;

    const toggleOpen = () => {
        if (!isInteractive) return;
        setIsOpen((prev) => !prev);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!isInteractive) return;

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleOpen();
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            dropdownPopoverRef.current?.focusOption(0);
            if (!isOpen) setIsOpen(true);
        }
    };

    const handleOptionSelect = (option: IDropdownOption) => {
        if (disabled || readOnly || option.disabled) return;

        selectOption(option);
        if (!isMulti) setIsOpen(false);
    };

    return (
        <>
            <div
                {...popoverProps}
                className={classNames(
                    "textFieldAddon",
                    `textFieldAddon_size_${size}`,
                    `textFieldAddon_position_${position}`,
                    {
                        textFieldAddon_disabled: disabled,
                        textFieldAddon_readOnly: readOnly && !disabled,
                        textFieldAddon_readOnly_notInteractive: readOnly && !disabled && !isInteractive
                    }
                )}
                role="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-label={accessibleName}
                aria-disabled={!isInteractive}
                onClick={toggleOpen}
                onKeyDown={handleKeyDown}
            >
                <span ref={contentRef} className="textFieldAddon__content">
                    <input
                        ref={inputRef}
                        className="textFieldAddon__input"
                        value={selectedView.visibleText}
                        placeholder={placeholder}
                        readOnly
                        disabled={disabled}
                        tabIndex={-1}
                        aria-hidden="true"
                    />
                    {selectedView.suffixText && (
                        <span className="textFieldAddon__suffix" aria-hidden="true">
                            {selectedView.suffixText}
                        </span>
                    )}
                </span>
                <span className="textFieldAddon__icon">
                    <CaretDownFilled size={iconSizeMap[size]} />
                </span>
            </div>
            <DropdownPopover
                ref={dropdownPopoverRef}
                open={isOpen}
                setProps={setPopoverProps}
                onClose={() => setIsOpen(false)}
                position={isMenuAlignedRight ? "bottom-right" : "bottom-left"}
                size="medium"
                mobileHeightMode="compact"
                variant={variant}
                readOnly={readOnly}
                options={readOnly ? selectedMultiOptions : options}
                selectedValues={selectedValues}
                onOptionSelect={handleOptionSelect}
                selectAllLabel={selectAllLabel}
                selectAllChecked={selectAllChecked}
                selectAllIndeterminate={selectAllIndeterminate}
                onSelectAll={selectAll}
                clearLabel={clearLabel}
                clearDisabled={clearDisabled}
                onClear={clear}
                emptyText={emptyText}
            />
        </>
    );
};

export { ITextFieldAddonProps, TextFieldAddon as default };
