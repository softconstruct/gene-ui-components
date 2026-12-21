import React, { ButtonHTMLAttributes, FC, FocusEvent, forwardRef, MouseEvent } from "react";
import classNames from "classnames";

import { IconProps } from "@geneui/icons";

// Components
import Loader from "@components/atoms/Loader";

// Types
import { Booleanish } from "@types";

// Styles
import "./Button.scss";

const iconSizes: Record<"large" | "medium" | "small" | "smallNudge", IconProps["size"]> = {
    large: 20,
    medium: 20,
    small: 20,
    smallNudge: 16
} as const;

interface IButtonOwnProps {
    /**
     * Specifies the name of the `button`, which can be useful for form submission to identify which button was clicked.
     */
    name?: string;
    /**
     * Size <br>
     * Possible values: `large | medium | small | "smallNudge"`
     */
    size?: "large" | "medium" | "small" | "smallNudge";
    /**
     * If `true`, the `button` will stretch to occupy the full width of its container.
     */
    fullWidth?: boolean;
    /**
     * Indicates whether the `button` is `disabled`, preventing user interaction, focus, click etc...<br>
     * While `loading` is set, the button shows the loading state instead, and stays unusable the same way.
     */
    disabled?: boolean;
    /**
     * Affect form styling point of view. <br>
     * Possible values: `fill | outline | text`
     */
    layout?: "fill" | "outline" | "text";
    /**
     * Indicates the action meaning. <br>
     * Possible values: `primary | secondary | danger | success | inverse | transparent`
     */
    appearance?: "primary" | "secondary" | "danger" | "success" | "inverse" | "transparent";
    /**
     * The text will shown as content of the `button`.
     */
    children?: string;
    /**
     * The `Icon` prop accepts a React Functional Component that will be displayed alongside the button text.
     */
    Icon?: FC<IconProps>;
    /**
     * A callback function that is called when the `button` is clicked or entered. <br>
     * It receives an argument containing the event object, which can be a mouse or keyboard event.
     */
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Event handler triggered when the mouse pointer enters the button.
     */
    onMouseEnter?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Event handler triggered when the mouse pointer leaves the button.
     */
    onMouseLeave?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Icon position <br>
     * Possible values: `before | after`
     */
    iconPosition?: "before" | "after";
    /**
     * The prop responsible for showing the loading spinner if passed `true`. The default value is `false`.<br>
     * While loading, the button ignores clicks, by mouse or keyboard: `onClick` is not called and a submit button does
     * not submit its form, so a pending action can't be sent twice. It keeps its look, even with `disabled`,
     * leaves the Tab order and is announced as busy and disabled (`aria-busy`, `aria-disabled`).
     */
    loading?: boolean;
    /**
     * Additional class for the parent element.<br>
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * An ARIA label for a button provides a short, descriptive text label for screen readers and other assistive technologies to announce when the button has no visible text or the visible text isn't clear enough on its own.
     */
    "aria-label"?: string;
    /**
     * Indicates whether the element, or another grouping element it controls, is currently expanded or collapsed.
     * Used for accessibility to inform screen readers about the state of expandable content.
     * Possible values: `boolean | "true" | "false"`
     */
    "aria-expanded"?: Booleanish;
    /**
     * The button type attribute for HTML form behavior. <br>
     * Possible values: `button | submit | reset` <br>
     * Default: `button`
     */
    type?: "button" | "submit" | "reset";
    /**
     * The `id` of the `<form>` the button belongs to.<br>
     * Links a button rendered outside the form, such as a footer action of `Modal`, `Drawer` or `Popover` whose form
     * is in the content. With `type="submit"` the button then submits that form on click, and pressing Enter in a
     * field of the form clicks it.
     */
    form?: string;
    /**
     *  Event handler for when the button element loses focus. Provides the focus event as a callback's argument.
     */
    onBlur?: (e: FocusEvent<HTMLButtonElement>) => void;
    /**
     *  Event handler for when the button element receives focus. Provides the focus event as a callback's argument.
     */
    onFocus?: (e: FocusEvent<HTMLButtonElement>) => void;
    /**
     * Tab index for keyboard navigation. When loading, automatically set to -1 to prevent focus.
     * @default 0
     */
    tabIndex?: number;
    /**
     * A unique identifier for the button element.
     * Useful for accessibility purposes, like `aria-labelledby`.
     */
    id?: string;
}

/**
 * Other native `button` attributes (`aria-*`, `data-*`, `title`, event handlers…) are passed through to the `button`
 * element, so wrappers like `Tooltip` and `Popover` can attach their handlers.
 */
interface IButtonProps extends IButtonOwnProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof IButtonOwnProps> {}

const loadingTypes = {
    primary: { fill: "inverse", outline: "brand", text: "brand" },
    secondary: { fill: "neutral", outline: "neutral", text: "neutral" },
    danger: { fill: "inverse", outline: "neutral", text: "neutral" },
    success: { fill: "neutral", outline: "neutral", text: "neutral" },
    inverse: { fill: "neutral", outline: "inverse", text: "inverse" },
    transparent: { fill: "inverse", outline: "inverse", text: "inverse" }
} as const;

// Canceling the click also cancels the form submission it would start, including the one started by Enter in a field.
const cancelClick = (event: MouseEvent<HTMLButtonElement>) => event.preventDefault();

/**
 * Button initiates an action or event. Use buttons for key actions like submitting a form, saving changes, or advancing to the next step.
 */
const Button = forwardRef<HTMLButtonElement, IButtonProps>(
    (
        {
            appearance = "primary",
            disabled,
            fullWidth,
            name,
            id,
            size = "medium",
            layout = "fill",
            children,
            Icon,
            onClick,
            onMouseEnter,
            onMouseLeave,
            className,
            iconPosition,
            loading,
            "aria-label": ariaLabel,
            type = "button",
            form,
            onBlur,
            onFocus,
            tabIndex = 0,
            "aria-expanded": ariaExpanded,
            ...rest
        }: IButtonProps,
        ref
    ) => {
        const isSizeXS = size === "smallNudge";
        const isButtonDisabled = !!disabled && !loading;
        const isTextDisplayForXS =
            (appearance === "primary" || appearance === "danger" || appearance === "success") && isSizeXS;

        return (
            <button
                {...rest}
                ref={ref}
                name={name}
                id={id}
                onFocus={onFocus}
                onBlur={onBlur}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                // eslint-disable-next-line react/button-has-type
                type={type || "button"}
                form={form}
                onClick={loading ? cancelClick : onClick}
                disabled={isButtonDisabled}
                tabIndex={loading ? -1 : tabIndex}
                className={classNames(
                    `button button_size_${size} 
                    button_color_${appearance} 
                    button_type_${isTextDisplayForXS ? "text" : layout}
                    button_width_${fullWidth ? "full" : "fit"}`,
                    className,
                    {
                        button_icon_before: iconPosition === "before" && Icon && children,
                        button_icon_after: iconPosition === "after" && Icon && children,
                        button_icon_only: (!children || isSizeXS) && Icon,
                        button_loading: loading
                    }
                )}
                aria-label={ariaLabel}
                aria-expanded={ariaExpanded}
                // `false` is left out: `aria-disabled="false"` would contradict the native `disabled`
                aria-busy={loading || undefined}
                aria-disabled={loading || undefined}
            >
                {loading && (
                    <Loader
                        size="smallNudge"
                        className="button__loader"
                        appearance={loadingTypes[appearance][layout]}
                    />
                )}

                {Icon && <Icon size={iconSizes[size]} className="button__icon" />}

                {children && !isSizeXS && <span className="button__text">{children}</span>}
            </button>
        );
    }
);

export { IButtonProps, Button as default };
