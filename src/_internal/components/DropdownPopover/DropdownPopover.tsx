import React, {
    ChangeEvent,
    forwardRef,
    KeyboardEvent,
    MouseEvent,
    Ref,
    RefCallback,
    useEffect,
    useImperativeHandle,
    useRef
} from "react";
import classNames from "classnames";

import { Magnifier } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import Loader from "@components/atoms/Loader";
import { IPopoverProps, IPopoverRef, Popover, PopoverBody } from "@components/atoms/Popover";
import Scrollbar from "@components/atoms/Scrollbar";
import ButtonGroup from "@components/molecules/ButtonGroup";
import Checkbox from "@components/molecules/Checkbox";
import DropdownItem from "@components/molecules/Dropdown/DropdownItem/DropdownItem";
import {
    DropdownSize,
    DropdownStatus,
    DropdownVariant,
    IDropdownFooterActions,
    IDropdownOption
} from "@components/molecules/Dropdown/types";
import Empty from "@components/molecules/Empty";
import TextField from "@components/molecules/TextField";

// Constants
import { KEYBOARD_KEY } from "@constants";

// Styles
import "./DropdownPopover.scss";

const MENU_GAP_FROM_TARGET = 4;

interface IDropdownPopoverRef {
    /**
     * Moves focus to the option at `index` among the focusable options.
     * When the popover is closed, the focus is applied as soon as the options render.
     */
    focusOption: (index: number) => void;
}

interface IDropdownPopoverProps {
    /**
     * The open/closed state of the popover.
     */
    open: boolean;
    /**
     * Receives the props the trigger has to carry. The consumer renders its own trigger and
     * spreads these onto it.
     */
    setProps: IPopoverProps["setProps"];
    /**
     * Called when the popover is dismissed, with the reason it closed.
     */
    onClose?: IPopoverProps["onClose"];
    /**
     * Where the popover is placed relative to the trigger.
     * @default "bottom-center"
     */
    position?: IPopoverProps["position"];
    /**
     * When `true`, the popover width matches the trigger width. Otherwise, the width follows `size`.
     */
    fitReference?: boolean;
    /**
     * Receives the popover's reference and floating elements.
     */
    popoverRef?: Ref<IPopoverRef>;
    /**
     * Forces the regular popover rendering on mobile devices instead of Spreadsheet.
     */
    disableMobileSpreadsheet?: boolean;
    /**
     * Height of the Spreadsheet the options open in on mobile devices.<br>
     * Possible values: `full | fit | compact`
     * @default "full"
     */
    mobileHeightMode?: IPopoverProps["mobileHeightMode"];
    /**
     * Additional class for the popover content.
     */
    className?: string;
    /**
     * Popover size.<br>
     * Possible values: `large | medium | small`
     * @default "medium"
     */
    size?: DropdownSize;
    /**
     * Selection mode of the options.<br>
     * Possible values: `single | multi`
     * @default "single"
     */
    variant?: DropdownVariant;
    /**
     * Status of the owner field. `error` renders the primary footer action as `danger`.<br>
     * Possible values: `rest | warning | error`
     * @default "rest"
     */
    status?: DropdownStatus;
    /**
     * Disables every option and action in the popover.
     */
    disabled?: boolean;
    /**
     * Renders the options as a non-editable list, without checkboxes, `Select all` and the clear action.
     */
    readOnly?: boolean;
    /**
     * Options rendered in the list.
     */
    options: IDropdownOption[];
    /**
     * Values of the selected options.
     */
    selectedValues: string[];
    /**
     * Called when an option is clicked.
     */
    onOptionSelect: (option: IDropdownOption) => void;
    /**
     * Renders the search field in the popover header.
     */
    searchable?: boolean;
    /**
     * Value of the search field.
     */
    searchValue?: string;
    /**
     * Placeholder of the search field.
     */
    searchPlaceholder?: string;
    /**
     * Focuses the search field when the popover opens.
     */
    searchAutoFocus?: boolean;
    /**
     * Called when the search field value changes.
     */
    onSearchChange?: (event: ChangeEvent<HTMLInputElement>) => void;
    /**
     * Called when the search field is cleared.
     */
    onSearchClear?: () => void;
    /**
     * Label of the `Select all` checkbox in multi mode.
     */
    selectAllLabel?: string;
    /**
     * Checked state of the `Select all` checkbox.
     */
    selectAllChecked?: boolean;
    /**
     * Indeterminate state of the `Select all` checkbox.
     */
    selectAllIndeterminate?: boolean;
    /**
     * Called when the `Select all` checkbox changes.
     */
    onSelectAll?: (event: ChangeEvent<HTMLInputElement>) => void;
    /**
     * Label of the clear action in multi mode.
     */
    clearLabel?: string;
    /**
     * Disables the clear action.
     */
    clearDisabled?: boolean;
    /**
     * Called when the clear action is clicked.
     */
    onClear?: (event?: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Renders the loader instead of the options.
     */
    loading?: boolean;
    /**
     * Text shown with the loader.
     */
    loadingText?: string;
    /**
     * Text shown when there are no options.
     */
    emptyText?: string;
    /**
     * Footer action buttons.
     */
    actions?: IDropdownFooterActions;
}

/**
 * The options popover of `Dropdown`: header, option list, loading and empty states, and footer actions.
 * Internal: used by components that render their own trigger.
 */
const DropdownPopover = forwardRef<IDropdownPopoverRef, IDropdownPopoverProps>(
    (
        {
            open,
            setProps,
            onClose,
            position = "bottom-center",
            fitReference,
            popoverRef,
            disableMobileSpreadsheet,
            mobileHeightMode,
            className,
            size = "medium",
            variant = "single",
            status = "rest",
            disabled,
            readOnly,
            options,
            selectedValues,
            onOptionSelect,
            searchable,
            searchValue,
            searchPlaceholder,
            searchAutoFocus,
            onSearchChange,
            onSearchClear,
            selectAllLabel,
            selectAllChecked,
            selectAllIndeterminate,
            onSelectAll,
            clearLabel,
            clearDisabled,
            onClear,
            loading,
            loadingText,
            emptyText,
            actions
        },
        ref
    ) => {
        const isMulti = variant === "multi";
        const optionRefs = useRef<Record<string, HTMLButtonElement | null>>({});
        const pendingFocusIndexRef = useRef<number | null>(null);

        const showMultiSelectActions = isMulti && !readOnly && !loading && !!options.length;
        const multiSelectActionsDisabled = loading || disabled || readOnly;
        const showHeader = searchable || showMultiSelectActions;

        const getFocusableOptionButtons = (): HTMLButtonElement[] => {
            return options
                .filter((option) => !(disabled || option.disabled))
                .map((option) => optionRefs.current[option.value])
                .filter((node): node is HTMLButtonElement => !!node);
        };

        const focusOptionByIndex = (index: number) => {
            const focusableOptions = getFocusableOptionButtons();

            if (!focusableOptions.length) return;
            const safeIndex = Math.max(0, Math.min(index, focusableOptions.length - 1));
            focusableOptions[safeIndex].focus();
        };

        const focusPendingOptionIfReady = () => {
            if (pendingFocusIndexRef.current === null) return;
            const focusableOptions = getFocusableOptionButtons();
            if (!focusableOptions.length) return;

            const safeIndex = Math.max(0, Math.min(pendingFocusIndexRef.current, focusableOptions.length - 1));
            pendingFocusIndexRef.current = null;
            focusableOptions[safeIndex].focus();
        };

        useImperativeHandle(ref, () => ({
            focusOption: (index: number) => {
                if (!open) {
                    pendingFocusIndexRef.current = index;
                    return;
                }
                focusOptionByIndex(index);
            }
        }));

        const searchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key !== KEYBOARD_KEY.ARROW_DOWN) return;
            event.preventDefault();
            focusOptionByIndex(0);
        };

        const optionKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
            if (
                !(
                    [KEYBOARD_KEY.ARROW_DOWN, KEYBOARD_KEY.ARROW_UP, KEYBOARD_KEY.HOME, KEYBOARD_KEY.END] as string[]
                ).includes(event.key)
            )
                return;

            const focusableOptions = getFocusableOptionButtons();
            if (!focusableOptions.length) return;

            const currentIndex = focusableOptions.indexOf(event.currentTarget);
            if (currentIndex < 0) return;

            event.preventDefault();

            if (event.key === KEYBOARD_KEY.HOME) {
                focusableOptions[0].focus();
                return;
            }

            if (event.key === KEYBOARD_KEY.END) {
                focusableOptions[focusableOptions.length - 1].focus();
                return;
            }

            if (event.key === KEYBOARD_KEY.ARROW_DOWN) {
                focusableOptions[Math.min(currentIndex + 1, focusableOptions.length - 1)].focus();
                return;
            }

            focusableOptions[Math.max(currentIndex - 1, 0)].focus();
        };

        const createOptionRef = (optionValue: string): RefCallback<HTMLButtonElement> => {
            return (node) => {
                if (!node) {
                    delete optionRefs.current[optionValue];
                    return;
                }

                optionRefs.current[optionValue] = node;
                focusPendingOptionIfReady();
            };
        };

        useEffect(() => {
            if (!open) {
                pendingFocusIndexRef.current = null;
                return;
            }
            focusPendingOptionIfReady();
        }, [open, options, disabled, readOnly]);

        return (
            <Popover
                setProps={setProps}
                ref={popoverRef}
                open={open}
                onClose={onClose}
                position={position}
                withArrow={false}
                fitReference={fitReference}
                size={fitReference ? undefined : size}
                margin={MENU_GAP_FROM_TARGET}
                disableMobileSpreadsheet={disableMobileSpreadsheet}
                mobileHeightMode={mobileHeightMode}
                withFocusManagement
            >
                <PopoverBody
                    withPadding={false}
                    withScrollbar={false}
                    className={classNames("dropdownPopover__wrapper", className)}
                >
                    <div className="dropdownPopover__content">
                        {showHeader && (
                            <div
                                className={classNames(
                                    "dropdownPopover__header",
                                    `dropdownPopover__header_size_${size}`
                                )}
                            >
                                {searchable && (
                                    <div className="dropdownPopover__search">
                                        <TextField
                                            value={searchValue}
                                            onChange={onSearchChange}
                                            onKeyDown={searchKeyDown}
                                            onClear={onSearchClear}
                                            clearable
                                            inputMode="search"
                                            readOnly={!!loading}
                                            autoFocus={searchAutoFocus}
                                            placeholder={searchPlaceholder}
                                            IconBefore={Magnifier}
                                            size={size}
                                            autoComplete="off"
                                        />
                                    </div>
                                )}
                                {showMultiSelectActions && (
                                    <div className="dropdownPopover__actions">
                                        <Checkbox
                                            className="dropdownPopover__checkbox"
                                            label={selectAllLabel}
                                            checked={selectAllChecked}
                                            indeterminate={selectAllIndeterminate}
                                            onChange={onSelectAll}
                                            disabled={!options.length || multiSelectActionsDisabled}
                                        />
                                        <Button
                                            appearance="secondary"
                                            layout="text"
                                            size="small"
                                            onClick={onClear}
                                            disabled={clearDisabled || multiSelectActionsDisabled}
                                        >
                                            {clearLabel}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                        {loading ? (
                            <Scrollbar className="dropdownPopover__emptyScrollbar">
                                <div className="dropdownPopover__loading">
                                    <Loader text={loadingText} textPosition="below" />
                                </div>
                            </Scrollbar>
                        ) : (
                            <>
                                {options.length ? (
                                    <div className="dropdownPopover__body">
                                        <Scrollbar className="dropdownPopover__scrollbar">
                                            <div
                                                role="listbox"
                                                aria-multiselectable={isMulti}
                                                aria-readonly={readOnly}
                                                className="dropdownPopover__list"
                                            >
                                                {options.map((option) => (
                                                    <DropdownItem
                                                        key={option.id}
                                                        label={option.label}
                                                        variant={variant}
                                                        selected={selectedValues.includes(option.value)}
                                                        disabled={disabled || option.disabled}
                                                        readOnly={readOnly}
                                                        Icon={option.Icon}
                                                        infoText={option.infoText}
                                                        textAfter={option.textAfter}
                                                        size={size}
                                                        onClick={() => onOptionSelect(option)}
                                                        onKeyDown={optionKeyDown}
                                                        buttonRef={createOptionRef(option.value)}
                                                    />
                                                ))}
                                            </div>
                                        </Scrollbar>
                                        {!!actions && (
                                            <div
                                                className={classNames(
                                                    "dropdownPopover__footer",
                                                    `dropdownPopover__footer_size_${size}`
                                                )}
                                            >
                                                <ButtonGroup size={size}>
                                                    {actions?.secondary && (
                                                        <Button
                                                            appearance="secondary"
                                                            layout="fill"
                                                            size={size}
                                                            onClick={actions.secondary.onClick}
                                                            disabled={actions.secondary.disabled}
                                                            aria-label={actions.secondary["aria-label"]}
                                                        >
                                                            {actions.secondary.text}
                                                        </Button>
                                                    )}
                                                    {actions?.primary && (
                                                        <Button
                                                            appearance={status === "error" ? "danger" : "primary"}
                                                            size={size}
                                                            onClick={actions.primary.onClick}
                                                            disabled={actions.primary.disabled}
                                                            aria-label={actions.primary["aria-label"]}
                                                        >
                                                            {actions.primary.text}
                                                        </Button>
                                                    )}
                                                </ButtonGroup>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <Scrollbar className="dropdownPopover__stateScrollbar">
                                        <div className="dropdownPopover__empty">
                                            <Empty title={emptyText} size="small" />
                                        </div>
                                    </Scrollbar>
                                )}
                            </>
                        )}
                    </div>
                </PopoverBody>
            </Popover>
        );
    }
);

export { IDropdownPopoverProps, IDropdownPopoverRef, DropdownPopover as default };
