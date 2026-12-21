import React, { FC, FocusEvent, HTMLAttributes, MouseEvent, ReactNode, SyntheticEvent } from "react";
import classNames from "classnames";

// Icons
import { IconProps, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import HelperText from "@components/atoms/HelperText";

// Constants
import { pickerShellIconSizeMap, textSizeMap } from "../../constants";
// Types
import { PickerSizes, PickerStatus } from "../../types";

// Styles
import "./PickerShell.scss";

interface IPickerShellProps {
    /**
     * Helper text rendered below the field, styled according to `status`.
     */
    helperText?: string;
    /**
     * Whether the field should be displayed as disabled.
     */
    disabled?: boolean;
    /**
     * Whether the field should be read-only.
     */
    readOnly?: boolean;
    /**
     * Icon to display at the end of the input field.
     */
    Icon?: FC<IconProps>;
    /**
     * Callback function which triggers when the field value is getting cleared with the clear button.
     */
    onClear?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Accessible label of the clear button.
     */
    clearLabel: string;
    /**
     * Props `Popover` assigns to its reference element (ARIA attributes and handlers), without the
     * `ref`, which is passed separately as `anchorRef`.
     */
    anchorProps?: HTMLAttributes<HTMLDivElement>;
    /**
     * `Popover` positioning ref of the field element.
     */
    anchorRef?: (node: HTMLElement | null) => void;
    /**
     * Callback for clicks on the field around the inputs (padding, separator), which behave like a
     * click on the input.
     */
    onAreaClick?: () => void;
    /**
     * Callback for clicks on the end icon, which toggles the popover instead of only opening it.
     */
    onIconClick?: () => void;
    /**
     * Accessible label of the end icon. With it the icon is a button that screen readers announce and
     * activate, for pickers where it is the only way to open the popover by touch; it stays out of the
     * `Tab` sequence, as `ArrowDown` opens the popover from the keyboard. Without it the icon is decorative.
     */
    iconLabel?: string;
    /**
     * Whether the popover the icon toggles is open, announced by the icon button.
     */
    isExpanded?: boolean;
    /**
     * `id` of the popover the icon toggles, referenced by the icon button through `aria-controls`.
     */
    popoverId?: string;
    /**
     * Callback for focus leaving the field, including its clear button.
     */
    onFocusOut?: (event: FocusEvent<HTMLDivElement>) => void;
    /**
     * The size of the field: sets its height, paddings and corner radius, and the sizes of the clear button
     * and the helper text.
     */
    size: PickerSizes;
    /**
     * Validation state of the field: `rest`, `warning` or `error`. `error` colors the border, and the state
     * is passed to the helper text.
     */
    status: PickerStatus;
    /**
     * The input or inputs rendered inside the field, before the clear button and `Icon`.
     */
    children: ReactNode;
    /**
     * `id` of the element that wraps the helper text, so the inputs can reference it in `aria-describedby`.
     */
    helperTextId: string;
    /**
     * Whether to display the clear button at the end of the field.
     */
    showClearButton: boolean;
}

/**
 * Whether an event was raised on the element that handles it, and not on one of its children. The
 * field reacts to presses on its own surface only, so the inputs and the clear button keep their
 * behaviour without any event being stopped.
 */
const isOwnTarget = (event: SyntheticEvent): boolean => event.target === event.currentTarget;

/**
 * Presses on the field around the inputs keep the focus where it is.
 */
const keepFocus = (event: MouseEvent<HTMLElement | SVGElement>) => {
    event.preventDefault();
};

const PickerShell: FC<IPickerShellProps> = ({
    size,
    children,
    status,
    helperText,
    helperTextId,
    disabled,
    readOnly,
    Icon,
    onClear,
    showClearButton,
    clearLabel,
    anchorProps,
    anchorRef,
    onAreaClick,
    onIconClick,
    iconLabel,
    isExpanded,
    popoverId,
    onFocusOut
}) => {
    const handleAreaMouseDown = (event: MouseEvent<HTMLDivElement>) => {
        if (isOwnTarget(event)) keepFocus(event);
    };

    const handleAreaClick = (event: MouseEvent<HTMLDivElement>) => {
        if (isOwnTarget(event)) onAreaClick?.();
    };

    return (
        <>
            <div
                {...anchorProps}
                ref={anchorRef}
                role="presentation"
                className={classNames("pickerShell", `pickerShell_size_${size}`, `pickerShell_status_${status}`, {
                    pickerShell_disabled: disabled,
                    pickerShell_readOnly: readOnly
                })}
                onMouseDown={handleAreaMouseDown}
                onClick={handleAreaClick}
                onBlur={onFocusOut}
            >
                {children}
                {(showClearButton || Icon) && (
                    <div
                        role="presentation"
                        className="pickerShell__append"
                        onMouseDown={handleAreaMouseDown}
                        onClick={handleAreaClick}
                    >
                        {showClearButton && (
                            <Button
                                onClick={onClear}
                                Icon={X}
                                appearance="secondary"
                                aria-label={clearLabel}
                                size={pickerShellIconSizeMap[size]}
                                layout="text"
                            />
                        )}
                        {Icon &&
                            (iconLabel ? (
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    className="pickerShell__iconArea"
                                    aria-label={iconLabel}
                                    aria-expanded={isExpanded}
                                    aria-controls={popoverId}
                                    disabled={disabled || readOnly}
                                    onMouseDown={keepFocus}
                                    onClick={onIconClick}
                                >
                                    <Icon size={20} className="pickerShell__icon" aria-hidden="true" />
                                </button>
                            ) : (
                                <span
                                    role="presentation"
                                    className="pickerShell__iconArea"
                                    onMouseDown={keepFocus}
                                    onClick={onIconClick}
                                >
                                    <Icon size={20} className="pickerShell__icon" aria-hidden="true" />
                                </span>
                            ))}
                    </div>
                )}
            </div>
            {helperText && (
                <div id={helperTextId}>
                    <HelperText
                        size={textSizeMap[size]}
                        text={helperText}
                        status={status}
                        disabled={disabled}
                        className="pickerShell__helperText"
                    />
                </div>
            )}
        </>
    );
};

export { IPickerShellProps, PickerShell as default };
