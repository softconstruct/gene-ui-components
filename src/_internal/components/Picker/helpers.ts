import { SyntheticEvent } from "react";
import { Track } from "@react-input/mask";

// Constants
import { MASK_PLACEHOLDER } from "./constants";
// Types
import { PickerChangeEvent, PickerChangeTarget, PickerRangeFields } from "./types";

/**
 * @description
 * Builds the `track` callback of the input mask: every inserted character is matched against the
 * rule of the slot it lands in, and the ones that do not fit are dropped, so structurally impossible
 * values can never be typed.
 * @param mask the mask the rules belong to
 * @param slotRules one regular expression per placeholder of the mask, in mask order
 */
export const createMaskTrack =
    (mask: string, slotRules: RegExp[]): Track =>
    ({ inputType, data, selectionStart }) => {
        if (inputType !== "insert") return undefined;

        let slot = mask.slice(0, selectionStart).split(MASK_PLACEHOLDER).length - 1;
        let accepted = "";

        Array.from(data).forEach((char) => {
            if (slot < slotRules.length && slotRules[slot].test(char)) {
                accepted += char;
                slot += 1;
            }
        });

        return accepted || false;
    };

/**
 * @description
 * The `name` of one input of a range picker: the `name` of the picker with the field after it, like
 * `stay-start`. `undefined` for a picker without a `name`.
 */
export const getRangeFieldName = (name: string | undefined, field: PickerRangeFields): string | undefined =>
    name ? `${name}-${field}` : undefined;

/**
 * @description
 * Whether `element` is laid out right to left. The direction is the computed one, so a `dir` set on
 * any ancestor counts, not only the one of the document. Without an element, and for one that
 * computes no direction (it is not in the document), the direction of the document is used.
 */
export const isElementRTL = (element?: Element | null): boolean => {
    if (typeof document === "undefined") return false;

    const direction = element ? getComputedStyle(element).direction : "";

    return (direction || document.dir) === "rtl";
};

/**
 * @description
 * Merges the consumer localization over the defaults, ignoring empty entries so a partially
 * provided object cannot blank out a label (including the accessible ones).
 */
export const resolveLocalization = <T extends { [K in keyof T]?: string }>(
    defaults: Required<T>,
    localization?: T
): Required<T> => {
    const resolved: Required<T> = { ...defaults };

    if (!localization) return resolved;

    (Object.keys(localization) as (keyof T)[]).forEach((key) => {
        const text = localization[key];

        if (text) {
            resolved[key] = text as Required<T>[keyof T];
        }
    });

    return resolved;
};

/**
 * @description
 * The event reported for a change without an input event of its own (pick, clear, blur commit):
 * a copy of the triggering event with the name, the id and the value of the input as its `target`.
 * @param name the name to report in place of the one of the input, for an input that carries none
 * because its value is submitted by a hidden one
 */
export const toChangeEvent = (
    event: SyntheticEvent,
    input: HTMLInputElement | null,
    value: string,
    name: string = input?.name ?? ""
): PickerChangeEvent => {
    const target: PickerChangeTarget = { name, id: input?.id ?? "", value };
    // Created from the prototype of the event, so the copy keeps its methods, like `preventDefault`.
    const copy: SyntheticEvent = Object.create(Object.getPrototypeOf(event));

    return Object.assign(copy, event, { target, currentTarget: target });
};
