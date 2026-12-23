import React, {
    ChangeEvent,
    FC,
    FocusEvent,
    forwardRef,
    KeyboardEvent,
    useImperativeHandle,
    useMemo,
    useRef,
    useState
} from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

import { IconProps, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import HelperText from "@components/atoms/HelperText";
import Label from "@components/atoms/Label";
import { IDropdownOption } from "@components/molecules/Dropdown";
import { ITextFieldRef } from "@components/molecules/TextField/TextField";

// Constants
import { actionButtonSizeMap, helperTextSizeMap, iconSizeMap, labelSizeMap } from "./constants";
// Components
import TextFieldAddon from "./TextFieldAddon/TextFieldAddon";

// Styles
import "./TextFieldWithAddon.scss";

interface ITextFieldAddonConfig {
    /**
     * Side of the field the addon is attached to.<br>
     * Possible values: `before | after`
     * @default "after"
     */
    position?: "before" | "after";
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
     * Text shown in the addon when no option is selected.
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
     * HTML `name` attribute of the input. The value is submitted with a form under this name.
     */
    name?: string;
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
    /**
     * Dropdown addon joined to the start or end of the field.
     */
    addonConfig?: ITextFieldAddonConfig;
}

const normalizeInputValue = (input?: string | number | null) => {
    if (input === null || input === undefined) return "";
    return String(input);
};

/**
 * A text field with an addon attached to its start or end, for supporting content or choosing an option related to the field's value.
 */
const TextFieldWithAddon = forwardRef<ITextFieldRef, ITextFieldWithAddonProps>(
    (
        {
            className,
            id,
            name,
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
            IconAfter,
            addonConfig
        },
        ref
    ) => {
        const inputRef = useRef<HTMLInputElement | null>(null);
        const inputId = useMemo(() => id || `default-id-${nanoid()}`, [id]);

        useImperativeHandle(ref, () => ({
            focus: () => {
                inputRef.current?.focus();
            },
            getInputRef: () => inputRef.current
        }));

        const isControlled = value !== undefined;
        const [internalValue, setInternalValue] = useState(() => normalizeInputValue(defaultValue));
        const inputValue = isControlled ? normalizeInputValue(value) : internalValue;

        const isClearVisible = clearable && inputValue.length > 0 && !disabled && !readOnly;
        const hasEndContent = isClearVisible || !!IconAfter;

        const addonPosition = addonConfig?.position ?? "after";
        const hasAddon = !!addonConfig;

        const addon = addonConfig && (
            <TextFieldAddon
                position={addonPosition}
                size={size}
                options={addonConfig.options}
                variant={addonConfig.variant}
                value={addonConfig.value}
                defaultValue={addonConfig.defaultValue}
                values={addonConfig.values}
                defaultValues={addonConfig.defaultValues}
                placeholder={addonConfig.placeholder}
                selectAllLabel={addonConfig.selectAllLabel}
                clearLabel={addonConfig.clearLabel}
                emptyText={addonConfig.emptyText}
                aria-label={addonConfig["aria-label"]}
                onChange={addonConfig.onChange}
                disabled={disabled}
                readOnly={readOnly}
            />
        );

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
                <div className="textFieldWithAddon__control">
                    {addonPosition === "before" && addon}
                    <div
                        className={classNames("textFieldWithAddon__field", {
                            textFieldWithAddon__field_iconBefore: !!IconBefore,
                            textFieldWithAddon__field_iconAfter: hasEndContent,
                            [`textFieldWithAddon__field_addon_${addonPosition}`]: hasAddon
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
                            name={name}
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
                    {addonPosition === "after" && addon}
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
    }
);

export { ITextFieldAddonConfig, ITextFieldWithAddonProps, TextFieldWithAddon as default };
