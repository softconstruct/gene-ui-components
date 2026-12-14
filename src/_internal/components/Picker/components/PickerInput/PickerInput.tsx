import React, { ChangeEvent, FC, FocusEvent, Fragment, KeyboardEvent, MouseEvent, Ref } from "react";
import classNames from "classnames";

// Icons
import { Minus } from "@geneui/icons";

// Constants
import { PICKER_RANGE_FIELDS } from "../../constants";
// Helpers
import { getRangeFieldName } from "../../helpers";
// Types
import { PickerRangeFields, PickerSizes, PickerStatus } from "../../types";
// Components
import PickerMaskedInput, { IPickerMaskedInputProps } from "../PickerMaskedInput/PickerMaskedInput";
import PickerShell, { IPickerShellProps } from "../PickerShell/PickerShell";

// Styles
import "./PickerInput.scss";

interface IPickerInputBaseProps
    extends Pick<
            IPickerShellProps,
            | "helperText"
            | "disabled"
            | "readOnly"
            | "Icon"
            | "onClear"
            | "clearLabel"
            | "anchorProps"
            | "anchorRef"
            | "onAreaClick"
            | "onIconClick"
            | "iconLabel"
            | "onFocusOut"
        >,
        Pick<
            IPickerMaskedInputProps,
            "name" | "required" | "mask" | "maskReplacement" | "maskTrack" | "inputMode" | "inputSize" | "isExpanded"
        > {
    /**
     * The size of the input field.
     * @default "medium"
     */
    size?: PickerSizes;
    /**
     * Validation state of the field.
     * @default "rest"
     */
    status?: PickerStatus;
    /**
     * Whether the field should display a clear button to clear the input value.
     */
    clearable?: boolean;
    /**
     * `id` of the popover controlled by the input(s).
     */
    popoverId: string;
}

interface ISinglePickerInputProps
    extends IPickerInputBaseProps,
        Pick<
            IPickerMaskedInputProps,
            "placeholder" | "value" | "id" | "inputRef" | "onClick" | "onChange" | "onFocus" | "onBlur" | "onKeyDown"
        > {
    /**
     * The value a form submits under `name`, for a picker whose input shows it in another form, like
     * a date in its display format. With it a hidden input submits the value and the visible one has
     * no `name`; without it the visible input is submitted as it is.
     */
    formValue?: string;
}

interface IRangePickerInputProps extends IPickerInputBaseProps {
    /**
     * Placeholder values of range input picker.
     */
    placeholder?: {
        start?: string;
        end?: string;
    };
    /**
     * The values of the range input picker.
     */
    value?: {
        start?: string | null;
        end?: string | null;
    };
    /**
     * The values a form submits under the names of the two inputs, for a picker whose inputs show
     * them in another form, like dates in their display format. With it hidden inputs submit the
     * values and the visible ones have no `name`; without it the visible inputs are submitted as they are.
     */
    formValue?: {
        start: string;
        end: string;
    };
    /**
     * IDs used to tie the input fields to the label.
     */
    ids: {
        start: string;
        end: string;
    };
    /**
     * Accessible labels of the two inputs, since a single visible label is shared between them.
     */
    labels: {
        start: string;
        end: string;
    };
    /**
     * References to the input elements.
     */
    inputRefs: {
        start: Ref<HTMLInputElement>;
        end: Ref<HTMLInputElement>;
    };
    /**
     * Callback function which triggers when one of the fields is getting clicked.
     * @param field - The field that was clicked.
     */
    onClick: (field: PickerRangeFields) => void;
    /**
     * Callback function which triggers when one of the fields value is getting changed.
     * @param event
     * @param field
     */
    onChange?: (event: ChangeEvent<HTMLInputElement>, field: PickerRangeFields) => void;
    /**
     * Callback function which triggers when one of the fields is getting focused.
     * @param event
     * @param field
     */
    onFocus?: (event: FocusEvent<HTMLInputElement>, field: PickerRangeFields) => void;
    /**
     * Callback function which triggers when one of the fields is getting blurred.
     * @param event
     * @param field
     */
    onBlur?: (event: FocusEvent<HTMLInputElement>, field: PickerRangeFields) => void;
    /**
     * Callback function which triggers when a key is getting pressed.
     * @param event
     * @param field
     */
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>, field: PickerRangeFields) => void;
}

const RANGE_FIELDS = [PICKER_RANGE_FIELDS.START, PICKER_RANGE_FIELDS.END] as const;

/**
 * The separator between the two range inputs is part of the field around them: a press keeps the
 * focus where it is.
 */
const keepFocus = (event: MouseEvent<SVGElement>) => {
    event.preventDefault();
};

/**
 * Splits the props both pickers receive into what the shell renders and what every masked input gets.
 */
const getSharedProps = (
    {
        size = "medium",
        status = "rest",
        helperText,
        disabled,
        readOnly,
        required,
        Icon,
        mask,
        maskReplacement,
        maskTrack,
        inputMode,
        inputSize,
        onClear,
        clearLabel,
        anchorProps,
        anchorRef,
        onAreaClick,
        onIconClick,
        iconLabel,
        onFocusOut,
        isExpanded,
        popoverId
    }: IPickerInputBaseProps,
    helperTextId: string
) => ({
    shell: {
        size,
        status,
        helperText,
        helperTextId,
        disabled,
        readOnly,
        Icon,
        onClear,
        clearLabel,
        anchorProps,
        anchorRef,
        onAreaClick,
        onIconClick,
        iconLabel,
        isExpanded,
        popoverId,
        onFocusOut
    },
    input: {
        size,
        status,
        required,
        disabled,
        readOnly,
        mask,
        maskReplacement,
        maskTrack,
        inputMode,
        inputSize,
        isExpanded,
        "aria-controls": popoverId,
        "aria-describedby": helperText ? helperTextId : undefined
    }
});

/**
 * The hidden input that submits `value` under `name` with a form, in place of the text of the
 * visible input. It follows the visible input, which stays the first input of the field. A disabled
 * picker submits nothing, as a disabled input does.
 */
const renderFormInput = (name: string | undefined, value: string | undefined, disabled?: boolean) =>
    name && value !== undefined ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null;

const SinglePickerInput: FC<ISinglePickerInputProps> = (props) => {
    const { id, name, value, formValue, placeholder, inputRef, onClick, onChange, onFocus, onBlur, onKeyDown } = props;
    const { clearable, disabled, readOnly } = props;
    const { shell, input } = getSharedProps(props, `${id}-helper-text`);

    return (
        <PickerShell {...shell} showClearButton={!!(clearable && value && !disabled && !readOnly)}>
            <PickerMaskedInput
                {...input}
                id={id}
                name={formValue === undefined ? name : undefined}
                value={value}
                placeholder={placeholder}
                inputRef={inputRef}
                onClick={onClick}
                onChange={onChange}
                onFocus={onFocus}
                onBlur={onBlur}
                onKeyDown={onKeyDown}
            />
            {renderFormInput(name, formValue, disabled)}
        </PickerShell>
    );
};

const RangePickerInput: FC<IRangePickerInputProps> = (props) => {
    const { ids, labels, inputRefs, name, value, formValue, placeholder } = props;
    const { onClick, onChange, onFocus, onBlur, onKeyDown } = props;
    const { clearable, disabled, readOnly, onAreaClick } = props;
    const { shell, input } = getSharedProps(props, `${ids.start}-helper-text`);
    const hasValue = !!(value?.start || value?.end);

    return (
        <PickerShell {...shell} showClearButton={!!(clearable && hasValue && !disabled && !readOnly)}>
            {RANGE_FIELDS.map((field, index) => (
                <Fragment key={field}>
                    {index > 0 && (
                        <Minus
                            className={classNames("pickerInput__separator", {
                                pickerInput__separator_disabled: disabled
                            })}
                            size={16}
                            aria-hidden="true"
                            onMouseDown={keepFocus}
                            onClick={onAreaClick}
                        />
                    )}
                    <PickerMaskedInput
                        {...input}
                        id={ids[field]}
                        name={formValue ? undefined : getRangeFieldName(name, field)}
                        value={value?.[field]}
                        placeholder={placeholder?.[field]}
                        aria-label={labels[field]}
                        inputRef={inputRefs[field]}
                        onClick={() => onClick(field)}
                        onChange={(event) => onChange?.(event, field)}
                        onFocus={(event) => onFocus?.(event, field)}
                        onBlur={(event) => onBlur?.(event, field)}
                        onKeyDown={(event) => onKeyDown?.(event, field)}
                    />
                    {renderFormInput(getRangeFieldName(name, field), formValue?.[field], disabled)}
                </Fragment>
            ))}
        </PickerShell>
    );
};

const PickerInput = Object.assign(SinglePickerInput, {
    Range: RangePickerInput
});

export default PickerInput;
