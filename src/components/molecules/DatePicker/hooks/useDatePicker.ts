import { ChangeEvent, FocusEvent, KeyboardEvent, SyntheticEvent, useEffect, useMemo, useRef } from "react";

import {
    getRangeFieldName,
    PICKER_RANGE_FIELDS,
    PickerLeaveResult,
    usePickerCore,
    usePickerFieldState
} from "@internal/components/Picker";

// Helpers
import {
    createBounds,
    formatDate,
    fromISO,
    getNearestAvailableDate,
    getToday,
    isDateOutOfBounds,
    isFormattedDate,
    parseDate,
    resolveRangePreset,
    resolveSinglePreset,
    toISO,
    toRange
} from "../helpers";
// Types
import {
    CalendarDate,
    CalendarPresetState,
    DateBounds,
    DatePickerChangeEvent,
    DatePickerFormat,
    DatePickerPreset,
    DatePickerRangeFields,
    DatePickerRangePreset,
    DatePickerRangeValue
} from "../types";

/**
 * The value typed text stands for: an ISO date once the text is a complete, existing and allowed
 * date, `null` for an emptied field, and `undefined` for anything else, which is left to the blur.
 */
const getTypedDateValue = (text: string, format: DatePickerFormat, bounds: DateBounds): string | null | undefined => {
    if (!text) return null;

    const date = parseDate(text, format);

    if (!date || !isFormattedDate(text, date, format) || isDateOutOfBounds(date, bounds)) return undefined;

    return toISO(date);
};

/**
 * Owns the value of one date input. The value is an ISO date; the input shows it in `format`, or
 * the typed text verbatim while the field is being typed into. The selected day is derived from
 * the text, never stored, so the calendar cannot drift from the input.
 */
const useDateField = (format: DatePickerFormat, value?: string | null, defaultValue?: string | null) => {
    const {
        committedValue: givenValue,
        draftValue,
        isEditing,
        setValue,
        setDraftValue,
        setIsEditing
    } = usePickerFieldState(value, defaultValue);

    const committedValue = givenValue || null;
    const committedDate = useMemo(() => fromISO(committedValue), [committedValue]);
    const draftDate = useMemo(() => parseDate(draftValue, format), [draftValue, format]);

    const lastValidValueRef = useRef<string | null>(committedDate ? committedValue : null);

    useEffect(() => {
        lastValidValueRef.current = committedDate ? committedValue : null;
    }, [committedDate]);

    // A typed date counts as held from the moment it is reported, but a controlled value the parent did
    // not take is not held any more once the editing ends.
    useEffect(() => {
        if (!isEditing) lastValidValueRef.current = committedDate ? committedValue : null;
    }, [isEditing]);

    const getDraftValue = (draft: string): string | null => {
        if (!draft) return null;

        return draftDate && isFormattedDate(draft, draftDate, format) ? toISO(draftDate) : lastValidValueRef.current;
    };

    return {
        text: draftValue ?? (committedDate ? formatDate(committedDate, format) : ""),
        value: draftValue !== null ? getDraftValue(draftValue) : committedValue,
        formValue: (draftValue !== null ? getDraftValue(draftValue) : committedDate && committedValue) ?? "",
        committedValue,
        committedDate,
        isEditing,
        date: draftValue !== null ? draftDate : committedDate,
        lastValidValueRef,
        setValue: (nextValue: string | null) => {
            lastValidValueRef.current = nextValue;
            setValue(nextValue);
        },
        setTypedText: setDraftValue,
        setIsEditing
    };
};

type DateField = ReturnType<typeof useDateField>;

/**
 * Whether the field already holds `value`, so that reporting it would not be a change.
 */
const isHeldValue = (field: DateField, value: string | null): boolean =>
    value === field.committedValue && value === field.lastValidValueRef.current;

/**
 * The value typed text changes the field to: `undefined` while the text is not a value, and when it
 * is the value the field already holds.
 */
const getTypedChange = (
    field: DateField,
    text: string,
    format: DatePickerFormat,
    bounds: DateBounds
): string | null | undefined => {
    const value = getTypedDateValue(text, format, bounds);

    return value !== undefined && isHeldValue(field, value) ? undefined : value;
};

/**
 * The value a field settles on when it is left. A typed date that was already reported stays as it
 * is; a complete date that needed clamping is committed clamped, unless the field already holds it;
 * incomplete text falls back to the last value the field held.
 */
const resolveDateLeave = (
    field: DateField,
    isEditing: boolean,
    format: DatePickerFormat,
    bounds: DateBounds
): PickerLeaveResult => {
    if (!isEditing) return { value: field.committedValue, commit: false };

    const typedValue = getTypedDateValue(field.text, format, bounds);

    if (typedValue !== undefined) return { value: typedValue, commit: false };

    const date = parseDate(field.text, format);

    if (!date) return { value: field.lastValidValueRef.current, commit: false };

    const value = toISO(getNearestAvailableDate(date, bounds));

    return { value, commit: !isHeldValue(field, value) };
};

const useLimits = (min?: string | null, max?: string | null) =>
    useMemo(() => ({ min: fromISO(min), max: fromISO(max) }), [min, max]);

interface IDatePickerHookOptions {
    name?: string;
    format: DatePickerFormat;
    min?: string | null;
    max?: string | null;
    clearable?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    opensFromIconOnly?: boolean;
    onClear?: () => void;
    onOpenChange?: (open: boolean) => void;
}

interface IUseSingleDatePickerOptions extends IDatePickerHookOptions {
    value?: string | null;
    defaultValue?: string | null;
    presets?: DatePickerPreset[];
    onChange?: (event: DatePickerChangeEvent) => void;
    onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
    onBlur?: (date: string, event: FocusEvent<HTMLElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
}

/** State and interaction of the single picker, as the props of its input, popover and calendar. */
export const useSingleDatePicker = ({
    name,
    value,
    defaultValue,
    format,
    min,
    max,
    presets,
    onChange,
    onBlur,
    onFocus,
    onKeyDown,
    ...options
}: IUseSingleDatePickerOptions) => {
    const field = useDateField(format, value, defaultValue);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const limits = useLimits(min, max);
    const bounds = useMemo(() => createBounds([limits.min], [limits.max]), [limits]);

    const core = usePickerCore({
        ...options,
        fields: { single: field },
        inputRefs: { single: inputRef },
        initialField: "single",
        names: { single: name },
        getTypedValue: (_name, text) => getTypedChange(field, text, format, bounds),
        resolveLeave: (_name, isEditing) => resolveDateLeave(field, isEditing, format, bounds),
        onChange: (event) => onChange?.(event),
        onBlur: (values, event) => onBlur?.(values.single, event),
        onFocus: (event) => onFocus?.(event),
        onKeyDown: (event) => onKeyDown?.(event)
    });

    const { focusOnOpen, onTabOut, ...popoverProps } = core.popoverProps;

    const getPresets = (): CalendarPresetState[] | undefined => {
        if (!presets?.length) return undefined;

        const today = getToday();

        return presets.map((preset, index) => {
            const day = resolveSinglePreset(preset, today);

            return {
                key: String(index),
                label: preset.label,
                selected: !!day && field.value === toISO(day),
                disabled: !day || isDateOutOfBounds(day, bounds)
            };
        });
    };

    const handlePresetSelect = (key: string, event: SyntheticEvent) => {
        const preset = presets?.[Number(key)];
        const day = preset && resolveSinglePreset(preset, getToday());

        if (day) core.commit("single", toISO(day), event);
    };

    return {
        inputProps: {
            ...core.inputProps,
            ...core.getFieldHandlers("single"),
            inputRef,
            value: field.text,
            formValue: field.formValue
        },
        popoverProps: { ...popoverProps, position: core.getPopoverPosition("start") },
        calendarProps: {
            selection: { start: field.date, end: null },
            bounds,
            presets: popoverProps.open ? getPresets() : undefined,
            focusOnOpen,
            onTabOut,
            onSelect: (date: CalendarDate, event: SyntheticEvent) => core.commit("single", toISO(date), event),
            onPresetSelect: handlePresetSelect
        }
    };
};

interface IUseRangeDatePickerOptions extends IDatePickerHookOptions {
    value?: { start: string | null; end: string | null };
    defaultValue?: { start: string | null; end: string | null };
    presets?: DatePickerRangePreset[];
    onChange?: (event: DatePickerChangeEvent, value: DatePickerRangeValue, field: DatePickerRangeFields) => void;
    onFocus?: (event: FocusEvent<HTMLInputElement>, field: DatePickerRangeFields) => void;
    onBlur?: (value: DatePickerRangeValue, event: FocusEvent<HTMLElement>, field: DatePickerRangeFields) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>, field: DatePickerRangeFields) => void;
}

/**
 * State and interaction of the range picker, as the props of its inputs, popover and calendar. A day
 * picked in the calendar starts a new range in the edited field, and the next day completes the range,
 * the earlier day as its start; each of them moves the editing on to the other field. A typed date
 * stays bounded by the other field.
 */
export const useRangeDatePicker = ({
    name,
    value,
    defaultValue,
    format,
    min,
    max,
    presets,
    ...options
}: IUseRangeDatePickerOptions) => {
    const fields = {
        start: useDateField(format, value?.start, defaultValue?.start),
        end: useDateField(format, value?.end, defaultValue?.end)
    };
    const inputRefs = {
        start: useRef<HTMLInputElement | null>(null),
        end: useRef<HTMLInputElement | null>(null)
    };
    const limits = useLimits(min, max);
    const limitBounds = useMemo(() => createBounds([limits.min], [limits.max]), [limits]);
    // Typed text counts once the field holds it as its value.
    const startDate = fields.start.committedDate;
    const endDate = fields.end.committedDate;
    const rangeAnchor = startDate && endDate ? null : (startDate ?? endDate);

    const getTypedBounds = (field: DatePickerRangeFields): DateBounds =>
        field === PICKER_RANGE_FIELDS.END
            ? createBounds([limits.min, fields.start.date], [limits.max])
            : createBounds([limits.min], [limits.max, fields.end.date]);

    const core = usePickerCore<DatePickerRangeFields>({
        ...options,
        fields,
        inputRefs,
        initialField: PICKER_RANGE_FIELDS.START,
        names: {
            start: getRangeFieldName(name, PICKER_RANGE_FIELDS.START),
            end: getRangeFieldName(name, PICKER_RANGE_FIELDS.END)
        },
        getTypedValue: (field, text) => getTypedChange(fields[field], text, format, getTypedBounds(field)),
        resolveLeave: (field, isEditing) => resolveDateLeave(fields[field], isEditing, format, getTypedBounds(field))
    });

    const { activeField, getFieldHandlers } = core;
    const { focusOnOpen, onTabOut, ...popoverProps } = core.popoverProps;

    const handleSelect = (date: CalendarDate, event: SyntheticEvent) => {
        const isStartEdited = activeField === PICKER_RANGE_FIELDS.START;
        const nextField = isStartEdited ? PICKER_RANGE_FIELDS.END : PICKER_RANGE_FIELDS.START;
        const picked = toISO(date);

        if (rangeAnchor) {
            const range = toRange(rangeAnchor, date);

            core.commitValues({ start: toISO(range.start), end: toISO(range.end) }, activeField, event);
        } else {
            core.commitValues(
                isStartEdited ? { start: picked, end: null } : { start: null, end: picked },
                activeField,
                event
            );
        }

        core.setActiveField(nextField);

        // A pick with the mouse leaves the focus in the input; from the keyboard it stays in the calendar.
        if (!core.isFocusInPopover()) core.moveFocusTo(nextField);
    };

    const getPresets = (): CalendarPresetState[] | undefined => {
        if (!presets?.length) return undefined;

        const today = getToday();

        return presets.map((preset, index) => {
            const range = resolveRangePreset(preset, today);

            return {
                key: String(index),
                label: preset.label,
                selected: !!range && fields.start.value === toISO(range.start) && fields.end.value === toISO(range.end),
                disabled:
                    !range || isDateOutOfBounds(range.start, limitBounds) || isDateOutOfBounds(range.end, limitBounds)
            };
        });
    };

    const handlePresetSelect = (key: string, event: SyntheticEvent) => {
        const preset = presets?.[Number(key)];
        const range = preset && resolveRangePreset(preset, getToday());

        if (range) {
            core.commitValues({ start: toISO(range.start), end: toISO(range.end) }, PICKER_RANGE_FIELDS.START, event);
        }
    };

    return {
        inputProps: {
            ...core.inputProps,
            inputRefs,
            value: { start: fields.start.text, end: fields.end.text },
            formValue: { start: fields.start.formValue, end: fields.end.formValue },
            onClick: (field: DatePickerRangeFields) => getFieldHandlers(field).onClick(),
            onFocus: (event: FocusEvent<HTMLInputElement>, field: DatePickerRangeFields) =>
                getFieldHandlers(field).onFocus(event),
            onChange: (event: ChangeEvent<HTMLInputElement>, field: DatePickerRangeFields) =>
                getFieldHandlers(field).onChange(event),
            onBlur: (event: FocusEvent<HTMLInputElement>, field: DatePickerRangeFields) =>
                getFieldHandlers(field).onBlur(event),
            onKeyDown: (event: KeyboardEvent<HTMLInputElement>, field: DatePickerRangeFields) =>
                getFieldHandlers(field).onKeyDown(event)
        },
        popoverProps: { ...popoverProps, position: core.getPopoverPosition("start") },
        calendarProps: {
            selection: { start: fields.start.date, end: fields.end.date },
            activeField,
            rangeAnchor,
            bounds: limitBounds,
            presets: popoverProps.open ? getPresets() : undefined,
            focusOnOpen,
            onTabOut,
            onSelect: handleSelect,
            onPresetSelect: handlePresetSelect
        }
    };
};
