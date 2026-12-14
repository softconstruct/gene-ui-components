import { ChangeEvent, MouseEvent, useMemo, useRef, useState } from "react";

// Types
import { DropdownVariant, IDropdownOption } from "@components/molecules/Dropdown/types";

interface IUseDropdownSelectionOptions {
    /**
     * Selection mode.
     */
    variant: DropdownVariant;
    /**
     * All options. Used to resolve the selected options.
     */
    options: IDropdownOption[];
    /**
     * Options currently shown, e.g. after search filtering. `Select all` applies to them.
     * Defaults to `options`.
     */
    visibleOptions?: IDropdownOption[];
    /**
     * Controlled selected value in single mode.
     */
    value?: string | null;
    /**
     * Initial selected value in single mode.
     */
    defaultValue?: string | null;
    /**
     * Controlled selected values in multi mode.
     */
    values?: string[];
    /**
     * Initial selected values in multi mode.
     */
    defaultValues?: string[];
    /**
     * Blocks selection changes.
     */
    disabled?: boolean;
    /**
     * Blocks selection changes.
     */
    readOnly?: boolean;
    /**
     * Called with the selected option (single), the selected options (multi), or `null`.
     */
    onChange?: (value: IDropdownOption | IDropdownOption[] | null) => void;
}

/**
 * Selection state and handlers for `DropdownPopover`, in single-select and multi-select modes.
 */
const useDropdownSelection = ({
    variant,
    options,
    visibleOptions = options,
    value,
    defaultValue = null,
    values,
    defaultValues = [],
    disabled,
    readOnly,
    onChange
}: IUseDropdownSelectionOptions) => {
    const isMulti = variant === "multi";
    const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
    const [internalValues, setInternalValues] = useState<string[]>(defaultValues);
    const selectedOptionCacheRef = useRef<Record<string, IDropdownOption>>({});

    const selectedSingleValue = value !== undefined ? value : internalValue;
    const selectedMultipleValues = values !== undefined ? values : internalValues;

    const selectedSingleOption = useMemo(() => {
        if (!selectedSingleValue) return null;

        const optionFromList = options.find((option) => option.value === selectedSingleValue);
        if (optionFromList) {
            selectedOptionCacheRef.current[selectedSingleValue] = optionFromList;
            return optionFromList;
        }

        return selectedOptionCacheRef.current[selectedSingleValue] ?? null;
    }, [options, selectedSingleValue]);

    const selectedMultiOptions = useMemo(() => {
        return selectedMultipleValues
            .map((selectedValue) => {
                const optionFromList = options.find((option) => option.value === selectedValue);
                if (optionFromList) {
                    selectedOptionCacheRef.current[selectedValue] = optionFromList;
                    return optionFromList;
                }

                return selectedOptionCacheRef.current[selectedValue];
            })
            .filter((option): option is IDropdownOption => Boolean(option));
    }, [options, selectedMultipleValues]);

    const enabledVisibleOptions = useMemo(() => visibleOptions.filter((option) => !option.disabled), [visibleOptions]);
    const selectedEnabledVisibleOptionsCount = useMemo(
        () => enabledVisibleOptions.filter((option) => selectedMultipleValues.includes(option.value)).length,
        [enabledVisibleOptions, selectedMultipleValues]
    );
    const selectAllChecked =
        !!enabledVisibleOptions.length && selectedEnabledVisibleOptionsCount === enabledVisibleOptions.length;
    const selectAllIndeterminate =
        selectedEnabledVisibleOptionsCount > 0 && selectedEnabledVisibleOptionsCount < enabledVisibleOptions.length;

    const setSingleValue = (nextValue: string | null) => {
        if (value === undefined) {
            setInternalValue(nextValue);
        }

        if (nextValue === null) {
            if (selectedSingleValue) {
                delete selectedOptionCacheRef.current[selectedSingleValue];
            }
            onChange?.(null);
            return;
        }

        const optionFromList = options.find((option) => option.value === nextValue) || null;
        if (optionFromList) {
            selectedOptionCacheRef.current[nextValue] = optionFromList;
        }

        onChange?.(optionFromList ?? selectedOptionCacheRef.current[nextValue] ?? null);
    };

    const setMultiValue = (nextValues: string[]) => {
        if (values === undefined) {
            setInternalValues(nextValues);
        }

        nextValues.forEach((selectedValue) => {
            const optionFromList = options.find((option) => option.value === selectedValue);
            if (optionFromList) {
                selectedOptionCacheRef.current[selectedValue] = optionFromList;
            }
        });

        Object.keys(selectedOptionCacheRef.current).forEach((cachedValue) => {
            if (!nextValues.includes(cachedValue)) {
                delete selectedOptionCacheRef.current[cachedValue];
            }
        });

        const selectedOptions = nextValues
            .map((selectedValue) => selectedOptionCacheRef.current[selectedValue])
            .filter((option): option is IDropdownOption => Boolean(option));

        onChange?.(selectedOptions);
    };

    const selectOption = (option: IDropdownOption) => {
        if (disabled || readOnly || option.disabled) return;

        if (isMulti) {
            const isSelected = selectedMultipleValues.includes(option.value);
            const nextValues = isSelected
                ? selectedMultipleValues.filter((currentValue) => currentValue !== option.value)
                : [...selectedMultipleValues, option.value];
            setMultiValue(nextValues);
            return;
        }

        setSingleValue(option.value);
    };

    const selectAll = (event: ChangeEvent<HTMLInputElement>) => {
        const visibleValueSet = new Set(enabledVisibleOptions.map((option) => option.value));

        if (!event.target.checked) {
            setMultiValue(selectedMultipleValues.filter((selectedValue) => !visibleValueSet.has(selectedValue)));
            return;
        }

        const valuesOutsideVisible = selectedMultipleValues.filter(
            (selectedValue) => !visibleValueSet.has(selectedValue)
        );
        const enabledValues = enabledVisibleOptions.map((option) => option.value);
        setMultiValue([...valuesOutsideVisible, ...enabledValues]);
    };

    const clear = (event?: MouseEvent<HTMLButtonElement>) => {
        event?.stopPropagation();
        if (isMulti) {
            setMultiValue([]);
            return;
        }
        setSingleValue(null);
    };

    const singleSelectedValues = selectedSingleValue === null ? [] : [selectedSingleValue];

    return {
        selectedSingleValue,
        selectedMultipleValues,
        selectedValues: isMulti ? selectedMultipleValues : singleSelectedValues,
        selectedSingleOption,
        selectedMultiOptions,
        selectAllChecked,
        selectAllIndeterminate,
        clearDisabled: !selectedMultiOptions.length,
        selectOption,
        selectAll,
        clear
    };
};

export { IUseDropdownSelectionOptions, useDropdownSelection as default };
