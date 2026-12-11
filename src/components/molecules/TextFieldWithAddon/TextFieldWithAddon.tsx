import React, { ChangeEvent, FC, FocusEvent, KeyboardEvent, useMemo, useRef, useState } from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

import { IconProps, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import HelperText from "@components/atoms/HelperText";
import Label from "@components/atoms/Label";

// Constants
import { actionButtonSizeMap, helperTextSizeMap, iconSizeMap, labelSizeMap } from "./constants";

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
    /**
     * Value of the input, for controlled use. Update it from `onChange`.
     */
    value?: string | number | null;
    /**
     * Initial value of the input, for uncontrolled use. Use `value` instead when the field is controlled.
     */
    defaultValue?: string | number | null;
    /**
     * Callback fired when the input value changes.
     */
    onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
    /**
     * Callback fired when the input receives focus.
     */
    onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
    /**
     * Callback fired when the input loses focus.
     */
    onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
    /**
     * Callback fired when a key is pressed while the input is focused.
     */
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
    /**
     * Shows a clear button while the input has a value. Hidden when the field is disabled or read-only.
     */
    clearable?: boolean;
    /**
     * Callback fired after the clear button is pressed.
     * In controlled use, reset `value` here.
     */
    onClear?: () => void;
    /**
     * Icon rendered inside the field, before the input.
     */
    IconBefore?: FC<IconProps>;
    /**
     * Icon rendered inside the field, after the input.
     */
    IconAfter?: FC<IconProps>;
}

const normalizeInputValue = (input?: string | number | null) => {
    if (input === null || input === undefined) return "";
    return String(input);
};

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
    "aria-label": ariaLabel,
    value,
    defaultValue,
    onChange,
    onFocus,
    onBlur,
    onKeyDown,
    clearable,
    onClear,
    IconBefore,
    IconAfter
}) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const inputId = useMemo(() => id || `default-id-${nanoid()}`, [id]);

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(() => normalizeInputValue(defaultValue));
    const inputValue = isControlled ? normalizeInputValue(value) : internalValue;

    const isClearVisible = clearable && inputValue.length > 0 && !disabled && !readOnly;
    const hasEndContent = isClearVisible || !!IconAfter;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) setInternalValue(event.target.value);
        onChange?.(event);
    };

    const handleClear = () => {
        if (!isControlled) setInternalValue("");
        inputRef.current?.focus();
        onClear?.();
    };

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
            <div
                className={classNames("textFieldWithAddon__field", {
                    textFieldWithAddon__field_iconBefore: !!IconBefore,
                    textFieldWithAddon__field_iconAfter: hasEndContent
                })}
            >
                {IconBefore && (
                    <span className="textFieldWithAddon__icon">
                        <IconBefore size={iconSizeMap[size]} />
                    </span>
                )}
                <input
                    ref={inputRef}
                    id={inputId}
                    className="textFieldWithAddon__input"
                    type="text"
                    value={inputValue}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    readOnly={readOnly}
                    onChange={handleChange}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    onKeyDown={onKeyDown}
                    aria-label={ariaLabel}
                    aria-required={required}
                    aria-invalid={status === "error"}
                />
                {hasEndContent && (
                    <span className="textFieldWithAddon__actions">
                        {isClearVisible && (
                            <Button
                                Icon={X}
                                appearance="secondary"
                                size={actionButtonSizeMap[size]}
                                layout="text"
                                onClick={handleClear}
                            />
                        )}
                        {IconAfter && (
                            <span className="textFieldWithAddon__icon">
                                <IconAfter size={iconSizeMap[size]} />
                            </span>
                        )}
                    </span>
                )}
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
