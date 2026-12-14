import React, { FC } from "react";
import classNames from "classnames";

import { CaretDownFilled } from "@geneui/icons";

// Components
import { IDropdownOption } from "@components/molecules/Dropdown";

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
    readOnly
}) => {
    const selectedValue = value !== undefined ? value : defaultValue;
    const selectedLabel = options.find((option) => option.value === selectedValue)?.label ?? "";

    return (
        <div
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
    );
};

export { ITextFieldAddonProps, TextFieldAddon as default };
