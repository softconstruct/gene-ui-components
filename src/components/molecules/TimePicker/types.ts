import { SyntheticEvent } from "react";

export type TimePickerMeridiem = "AM" | "PM";

export type TimeParts = {
    hours?: string;
    minutes?: string;
    seconds?: string;
    meridiem?: TimePickerMeridiem;
};

export type TimePickerRangeFields = "start" | "end";

export type TimePickerSizes = "small" | "medium" | "large";

export type TimePickerFormat = "12h" | "24h";

export type TimePickerStatus = "rest" | "warning" | "error";

/**
 * The two values of a range picker as reported by `onChange` and `onBlur`: time strings, an empty
 * string for an empty field.
 */
export type TimePickerRangeValue = {
    start: string;
    end: string;
};

/**
 * The input a change is reported for: its `name`, its `id` and the new value as a time string, an
 * empty string when the value was cleared. It is not the `<input>` element: only these fields exist.
 */
export type TimePickerChangeTarget = {
    name: string;
    id: string;
    value: string;
};

/**
 * The event `onChange` reports. It is the event that caused the change (the typing, the click, the
 * key or the blur, which `type` tells apart) with the input the change belongs to as its `target`
 * and `currentTarget`, so it is not a change event of the `<input>` element.
 */
export type TimePickerChangeEvent = Omit<SyntheticEvent, "target" | "currentTarget"> & {
    target: TimePickerChangeTarget;
    currentTarget: TimePickerChangeTarget;
};

export interface ITimePickerLocalization {
    /**
     * Header of the 'hours' column.
     */
    hours?: string;
    /**
     * Header of the 'minutes' column.
     */
    minutes?: string;
    /**
     * Header of the 'seconds' column.
     */
    seconds?: string;
    /**
     * Accessible label of the clear button.
     */
    clear?: string;
    /**
     * Accessible label of the 'hours' column.
     */
    selectHours?: string;
    /**
     * Accessible label of the 'minutes' column.
     */
    selectMinutes?: string;
    /**
     * Accessible label of the 'seconds' column.
     */
    selectSeconds?: string;
    /**
     * Accessible label of the meridiem column.
     */
    selectMeridiem?: string;
    /**
     * Accessible label of the range start input.
     */
    startTime?: string;
    /**
     * Accessible label of the range end input.
     */
    endTime?: string;
}
