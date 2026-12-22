import { DIGITS_ONLY_OR_EMPTY } from "../constants";

/**
 * Validates if a string contains only digits (0-9)
 * Allows empty string
 * @param value - The string to validate
 * @returns true if the string contains only digits, false otherwise
 * @example
 * allowOnlyDigitsOrEmpty("123") // true
 * allowOnlyDigitsOrEmpty("12a") // false
 * allowOnlyDigitsOrEmpty("")    // true
 */
const allowOnlyDigitsOrEmpty = (value: string): boolean => DIGITS_ONLY_OR_EMPTY.test(value);

export default allowOnlyDigitsOrEmpty;
