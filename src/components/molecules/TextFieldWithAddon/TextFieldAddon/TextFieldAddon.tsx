import React, { FC, KeyboardEvent, useEffect, useRef, useState } from "react";
import classNames from "classnames";

import { CaretDownFilled } from "@geneui/icons";

// Components
import { IDropdownOption } from "@components/molecules/Dropdown";

import DropdownPopover, { IDropdownPopoverRef, useDropdownSelection } from "@internal/components/DropdownPopover";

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
     * `value` of the selected option; the addon shows that option's `label` (controlled).
     */
    value?: string | null;
    /**
     * `value` of the option selected initially; the addon shows that option's `label` (uncontrolled).
     */
    defaultValue?: string | null;
    /**
     * Text shown when no option is selected.
     */
    placeholder?: string;
    /**
     * Shows the addon as disabled.
     */
    disabled?: boolean;
    /**
     * Shows the addon as read-only.
     */
    readOnly?: boolean;
    /**
     * Called with the selected option.
     */
    onChange?: (option: IDropdownOption | null) => void;
    /**
     * Element the menu is positioned against and takes its width from.
     */
    anchorElement?: HTMLElement | null;
}

/**
 * Dropdown trigger of `TextFieldWithAddon`, joined to the start or end of the field.
 */
const TextFieldAddon: FC<ITextFieldAddonProps> = ({
    position,
    size,
    options,
    value,
    defaultValue,
    placeholder,
    disabled,
    readOnly,
    onChange,
    anchorElement
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [popoverProps, setPopoverProps] = useState<Record<string, unknown>>({});
    const dropdownPopoverRef = useRef<IDropdownPopoverRef | null>(null);
    const addonRef = useRef<HTMLDivElement | null>(null);
    const { ref: setReference, ...triggerProps } = popoverProps;

    const { selectedValues, selectedSingleOption, selectOption } = useDropdownSelection({
        variant: "single",
        options,
        value,
        defaultValue,
        disabled,
        readOnly,
        onChange: (selected) => {
            if (!Array.isArray(selected)) onChange?.(selected);
        }
    });

    useEffect(() => {
        if (typeof setReference === "function") setReference(anchorElement ?? null);
    }, [setReference, anchorElement]);

    useEffect(() => {
        if (!isOpen || !anchorElement) return undefined;

        const closeOnFieldInteraction = (event: Event) => {
            if (event.target instanceof Node && !addonRef.current?.contains(event.target)) setIsOpen(false);
        };

        anchorElement.addEventListener("mousedown", closeOnFieldInteraction);
        anchorElement.addEventListener("focusin", closeOnFieldInteraction);

        return () => {
            anchorElement.removeEventListener("mousedown", closeOnFieldInteraction);
            anchorElement.removeEventListener("focusin", closeOnFieldInteraction);
        };
    }, [isOpen, anchorElement]);

    const selectedLabel = selectedSingleOption?.label ?? "";
    const isInteractive = !disabled && !readOnly;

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
        selectOption(option);
        setIsOpen(false);
    };

    return (
        <>
            <div
                {...triggerProps}
                ref={addonRef}
                className={classNames(
                    "textFieldAddon",
                    `textFieldAddon_size_${size}`,
                    `textFieldAddon_position_${position}`,
                    {
                        textFieldAddon_disabled: disabled,
                        textFieldAddon_readOnly: readOnly && !disabled
                    }
                )}
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label={selectedLabel || placeholder}
                aria-disabled={disabled}
                onClick={toggleOpen}
                onKeyDown={handleKeyDown}
            >
                <input
                    className="textFieldAddon__input"
                    value={selectedLabel}
                    placeholder={placeholder}
                    readOnly
                    disabled={disabled}
                    tabIndex={-1}
                    aria-hidden="true"
                />
                <span className="textFieldAddon__icon">
                    <CaretDownFilled size={iconSizeMap[size]} />
                </span>
            </div>
            <DropdownPopover
                ref={dropdownPopoverRef}
                open={isOpen}
                setProps={setPopoverProps}
                onClose={() => setIsOpen(false)}
                fitReference
                disableMobileSpreadsheet
                size={size}
                options={options}
                selectedValues={selectedValues}
                onOptionSelect={handleOptionSelect}
            />
        </>
    );
};

export { ITextFieldAddonProps, TextFieldAddon as default };
