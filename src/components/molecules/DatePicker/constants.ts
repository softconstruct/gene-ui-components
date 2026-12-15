import { MASK_PLACEHOLDER } from "@internal/components/Picker";

// Types
import { CalendarDate, CalendarView, DatePickerFormat, DatePickerNames, IDatePickerLocalization } from "./types";

const DEFAULT_FORMAT: DatePickerFormat = "DD/MM/YYYY";

const DEFAULT_LOCALE = "en-US";

/**
 * The days the calendar can show and a typed value is clamped to.
 */
const FIRST_SUPPORTED_DATE: CalendarDate = { year: 1, month: 1, day: 1 };
const LAST_SUPPORTED_DATE: CalendarDate = { year: 9999, month: 12, day: 31 };

const MONTHS_IN_YEAR = 12;
const DAYS_IN_WEEK = 7;

/**
 * Months and days of the month are numbered from `1`, unlike the months of `Date` and the places in
 * a list of names, which are counted from `0`.
 */
const FIRST_MONTH = 1;
const FIRST_DAY_OF_MONTH = 1;

const FEBRUARY = 2;

/**
 * Days of every month of a common year, from January. A leap year gives February one more.
 */
const DAYS_IN_MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const DAYS_IN_LEAP_FEBRUARY = 29;

/**
 * The Gregorian leap year rule: every fourth year is a leap year, except the years that end a
 * century, of which only every fourth one is.
 */
const LEAP_YEAR_INTERVAL = 4;
const YEARS_IN_CENTURY = 100;
const LEAP_CENTURY_INTERVAL = 400;

/**
 * The timestamp of the Unix epoch, which is a UTC midnight.
 */
const UNIX_EPOCH = 0;

/**
 * The names of the months are the same in every year, so one year stands in for all of them.
 */
const MONTH_NAME_REFERENCE_YEAR = 2000;

/**
 * A Sunday, the weekday `0` of `Date.getDay()`: the day `n` days after it has the weekday `n`.
 */
const REFERENCE_SUNDAY: CalendarDate = { year: 2023, month: 1, day: 1 };

/**
 * Every month is shown as six weeks, so the calendar keeps its height from month to month.
 */
const WEEKS_IN_MONTH_VIEW = 6;

/**
 * The first column of the calendar, in `Date.getDay()` numbering: Monday, as in ISO 8601.
 */
const WEEK_START_DAY = 1;

/**
 * The weekday the `weekdayNames` and `weekdayNamesShort` of an application start from, in
 * `Date.getDay()` numbering: Monday.
 */
const WEEKDAY_NAMES_START_DAY = 1;

/**
 * Columns of the month and year views; both show twelve cells.
 */
const MONTH_AND_YEAR_VIEW_COLUMNS = 3;

/**
 * The year view pages through decades, with the year before and the year after the decade around it.
 */
const YEARS_PER_PAGE = 10;

/**
 * Months one page of each calendar view spans: a month of days, a year of months, a decade of years.
 */
const CALENDAR_PAGE_MONTHS: Record<CalendarView, number> = {
    days: 1,
    months: MONTHS_IN_YEAR,
    years: MONTHS_IN_YEAR * YEARS_PER_PAGE
};

/**
 * The range calendar shows two months side by side, except on phones.
 */
const RANGE_CALENDAR_PANELS = 2;

/**
 * Digits are the only characters a date can contain; the rules of the individual slots (day tens
 * `0-3`, month tens `0-1`, ...) are enforced by `createMaskTrack`.
 */
const DATE_MASK_REPLACEMENT: Record<string, RegExp> = { [MASK_PLACEHOLDER]: /\d/ };

const DEFAULT_LOCALIZATION: Required<Omit<IDatePickerLocalization, keyof DatePickerNames>> = {
    clear: "Clear date selection",
    chooseDate: "Choose date",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    previousYear: "Previous year",
    nextYear: "Next year",
    previousDecade: "Previous decade",
    nextDecade: "Next decade",
    chooseMonth: "choose month",
    chooseYear: "choose year",
    startDate: "Start date",
    endDate: "End date",
    presets: "Presets"
};

export {
    CALENDAR_PAGE_MONTHS,
    DATE_MASK_REPLACEMENT,
    DAYS_IN_LEAP_FEBRUARY,
    DAYS_IN_MONTHS,
    DAYS_IN_WEEK,
    DEFAULT_FORMAT,
    DEFAULT_LOCALE,
    DEFAULT_LOCALIZATION,
    FEBRUARY,
    FIRST_DAY_OF_MONTH,
    FIRST_MONTH,
    FIRST_SUPPORTED_DATE,
    LAST_SUPPORTED_DATE,
    LEAP_CENTURY_INTERVAL,
    LEAP_YEAR_INTERVAL,
    MONTH_AND_YEAR_VIEW_COLUMNS,
    MONTH_NAME_REFERENCE_YEAR,
    MONTHS_IN_YEAR,
    RANGE_CALENDAR_PANELS,
    REFERENCE_SUNDAY,
    UNIX_EPOCH,
    WEEK_START_DAY,
    WEEKDAY_NAMES_START_DAY,
    WEEKS_IN_MONTH_VIEW,
    YEARS_IN_CENTURY,
    YEARS_PER_PAGE
};
