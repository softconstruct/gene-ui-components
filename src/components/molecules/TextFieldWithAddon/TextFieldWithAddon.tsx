import React, { FC, useMemo } from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

// Components
import HelperText from "@components/atoms/HelperText";
import Label from "@components/atoms/Label";

// Constants
import { helperTextSizeMap, labelSizeMap } from "./constants";

// Styles
import "./TextFieldWithAddon.scss";

interface ITextFieldWithAddonProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * HTML `id` attribute of the input. Generated when not provided.
     */
    id?: string;
    /**
     * Size of the component.<br>
     * Possible values: `large | medium | small`
     * @default "medium"
     */
    size?: "large" | "medium" | "small";
    /**
     * Label text displayed above the field.
     */
    label?: string;
    /**
     * Marks the field as required: shows the required mark on the label and sets `required` on the input.
     */
    required?: boolean;
    /**
     * Extra information displayed in a tooltip next to the label.
     */
    infoText?: string;
    /**
     * Helper text displayed below the field, to give context or explain an error or a warning.
     */
    helperText?: string;
    /**
     * Status of the field, shown on the field border and the helper text.<br>
     * Possible values: `rest | warning | error`
     * @default "rest"
     */
    status?: "rest" | "warning" | "error";
    /**
     * Text shown while the input is empty.
     */
    placeholder?: string;
    /**
     * Disables the field, preventing interaction.
     */
    disabled?: boolean;
    /**
     * Displays the field as read-only: its value can be read but not changed.
     */
    readOnly?: boolean;
    /**
     * Accessible name of the input. Use it when there is no visible `label`.
     */
    "aria-label"?: string;
}

/**
 * A text field with an addon attached to its start or end, for supporting content or choosing an option related to the field's value.
 */
const TextFieldWithAddon: FC<ITextFieldWithAddonProps> = ({
    className,
    id,
    size = "medium",
    label,
    required,
    infoText,
    helperText,
    status = "rest",
    placeholder,
    disabled,
    readOnly,
    "aria-label": ariaLabel
}) => {
    const inputId = useMemo(() => id || `default-id-${nanoid()}`, [id]);

    return (
        <div
            className={classNames(
                "textFieldWithAddon",
                `textFieldWithAddon_size_${size}`,
                `textFieldWithAddon_status_${status}`,
                {
                    textFieldWithAddon_disabled: disabled,
                    textFieldWithAddon_readOnly: readOnly && !disabled
                },
                className
            )}
        >
            {label && (
                <Label
                    className="textFieldWithAddon__label"
                    text={label}
                    required={required}
                    infoText={infoText}
                    disabled={disabled}
                    readOnly={readOnly}
                    labelFor={inputId}
                    size={labelSizeMap[size]}
                />
            )}
            <div className="textFieldWithAddon__field">
                <input
                    id={inputId}
                    className="textFieldWithAddon__input"
                    type="text"
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-label={ariaLabel}
                    aria-required={required}
                    aria-invalid={status === "error"}
                />
            </div>
            {helperText && (
                <HelperText
                    className="textFieldWithAddon__helperText"
                    text={helperText}
                    status={status}
                    disabled={disabled}
                    size={helperTextSizeMap[size]}
                />
            )}
        </div>
    );
};

export { ITextFieldWithAddonProps, TextFieldWithAddon as default };
