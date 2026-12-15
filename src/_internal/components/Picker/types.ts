import { SyntheticEvent } from "react";

/**
 * The input a change is reported for. It is not the `<input>` element: only these fields exist.
 */
export type PickerChangeTarget = {
    name: string;
    id: string;
    value: string;
};

/**
 * The event a picker reports a change with: the event that caused it (the typing, the click, the key
 * or the blur), with the input the change belongs to as its `target` and `currentTarget`.
 */
export type PickerChangeEvent = Omit<SyntheticEvent, "target" | "currentTarget"> & {
    target: PickerChangeTarget;
    currentTarget: PickerChangeTarget;
};

export type PickerSizes = "small" | "medium" | "large";

export type PickerStatus = "rest" | "warning" | "error";

export type PickerRangeFields = "start" | "end";

export type PickerPosition = "bottom-left" | "bottom-right";
