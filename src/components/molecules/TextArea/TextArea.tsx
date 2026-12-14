import React, {
    ChangeEvent,
    FocusEvent,
    forwardRef,
    KeyboardEvent,
    PointerEvent,
    useMemo,
    useRef,
    useState
} from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

// Components
import Copy from "@components/atoms/Copy";
import HelperText from "@components/atoms/HelperText";
import Label from "@components/atoms/Label";
import Scrollbar from "@components/atoms/Scrollbar";
import Text from "@components/atoms/Text";

// Constants
import { copySizeMap, textSizeMap } from "./constants";

// Styles
import "./TextArea.scss";

interface ITextAreaProps {
    /**
     * Additional class for the parent element.
     * This `prop` should be used to set placement properties for the element relative to its parent using `BEM` conventions.
     */
    className?: string;
    /**
     * Size <br>
     * Possible values: `large | medium | small`
     * @default "medium"
     */
    size?: "large" | "medium" | "small";
    /**
     * Displays the `TextArea` as `read-only`, where users cannot modify its value.
     */
    readOnly?: boolean;
    /**
     * Disables the `TextArea`, preventing it from being interacted with.
     */
    disabled?: boolean;
    /**
     * Marks the `TextArea` as a required field. This will apply the `required` attribute
     * to the underlying `<textarea>` element and can be used for native form validation.
     */
    required?: boolean;
    /**
     * `Label` text displayed above the field.
     */
    label?: string;
    /**
     * Extra information displayed with the tooltip next to the label for clarity or guidance.
     */
    infoText?: string;
    /**
     * Controlled value of the `TextArea`.
     */
    value?: string;
    /**
     * Default value of the `TextArea`. Only provide this if the text area is an `uncontrolled` component; otherwise, use the `value` property.
     */
    defaultValue?: string;
    /**
     * `Placeholder` text shown when the `TextArea` is empty.
     */
    placeholder?: string;
    /**
     * `HTML` `id` attribute for the `<textarea>` element.
     */
    id?: string;
    /**
     * `HTML` `name` attribute for the `<textarea>` element.
     */
    name?: string;
    /**
     * If true, the `<textarea>` element will automatically receive focus when the component mounts.
     */
    autoFocus?: boolean;
    /**
     * Helper text to provide context or explain any errors, warnings related to the field.
     */
    helperText?: string;
    /**
     * Determines the field appearance based on its status.<br>
     * Possible values: `rest | warning | error`
     * @default "rest"
     */
    status?: "rest" | "warning" | "error";
    /**
     * Maximum number of characters. Shows a `current/limit` counter under the field. Typing past the limit is not blocked.
     */
    characterLimit?: number;
    /**
     * When `true`, shows a button in the corner of the field that copies the current value to the clipboard.
     */
    copyable?: boolean;
    /**
     * Tooltip text of the copy button before the value is copied. Used with `copyable`.
     */
    copyTooltipText?: string;
    /**
     * Tooltip text of the copy button after the value is copied. Used with `copyable`.
     */
    copiedTooltipText?: string;
    /**
     * Direction in which the user can resize the field by dragging the handle in its corner.<br>
     * Possible values: `none | horizontal | vertical | all`
     * @default "all"
     */
    resize?: "none" | "horizontal" | "vertical" | "all";
    /**
     * Callback triggered when the value changes.
     * event - React change event with textarea details
     * limitDetails - `characterCount` is the length of the new value, `characterLimit` is the value of the `characterLimit` prop,
     * `isLimitExceeded` is `true` when the new value is longer than the limit
     */
    onChange?: (
        event: ChangeEvent<HTMLTextAreaElement>,
        limitDetails: { characterCount: number; characterLimit?: number; isLimitExceeded: boolean }
    ) => void;
    /**
     * Callback triggered when the textarea receives focus.
     * event - React focus event
     */
    onFocus?: (event: FocusEvent<HTMLTextAreaElement>) => void;
    /**
     * Callback triggered when the textarea loses focus.
     * event - React blur event
     */
    onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void;
    /**
     * Callback triggered when user presses a key while the textarea is focused.
     */
    onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
}

interface IResizeStart {
    x: number;
    y: number;
    width: number;
    height: number;
    isRtl: boolean;
}

/**
 * Text area is a form field for multi-line text. Use it where users enter longer content, such as a comment or a description, that does not fit a single-line text field.
 */
const TextArea = forwardRef<HTMLTextAreaElement, ITextAreaProps>(
    (
        {
            className,
            size = "medium",
            readOnly,
            disabled,
            required,
            label,
            infoText,
            value,
            defaultValue,
            placeholder,
            id,
            name,
            autoFocus,
            helperText,
            status = "rest",
            characterLimit,
            copyable,
            copyTooltipText,
            copiedTooltipText,
            resize = "all",
            onChange,
            onFocus,
            onBlur,
            onKeyDown
        },
        ref
    ) => {
        const isControlled = value !== undefined;
        const [internalValue, setInternalValue] = useState(defaultValue ?? "");
        const [dimensions, setDimensions] = useState<{ width?: number; height?: number }>({});
        const wrapperRef = useRef<HTMLDivElement | null>(null);
        const resizeStartRef = useRef<IResizeStart | null>(null);
        const generatedId = useMemo(() => id || `default-id-${nanoid()}`, [id]);

        const inputValue = value ?? internalValue;
        const hasCharacterLimit = !!characterLimit;
        const textSize = textSizeMap[size];

        const inputConditionalProps = { autoFocus };

        const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
            const { value: nextValue } = event.target;
            const characterCount = nextValue.length;

            if (!isControlled) setInternalValue(nextValue);

            onChange?.(event, {
                characterCount,
                characterLimit,
                isLimitExceeded: hasCharacterLimit && characterCount > characterLimit
            });
        };

        const handleResizeStart = (event: PointerEvent<HTMLSpanElement>) => {
            const wrapper = wrapperRef.current;
            if (!wrapper) return;

            event.preventDefault();
            event.currentTarget.setPointerCapture?.(event.pointerId);

            const { width, height } = wrapper.getBoundingClientRect();

            resizeStartRef.current = {
                x: event.clientX,
                y: event.clientY,
                width,
                height,
                isRtl: getComputedStyle(wrapper).direction === "rtl"
            };
        };

        const handleResizeMove = (event: PointerEvent<HTMLSpanElement>) => {
            const start = resizeStartRef.current;
            if (!start) return;

            const deltaX = (event.clientX - start.x) * (start.isRtl ? -1 : 1);
            const deltaY = event.clientY - start.y;

            setDimensions((prev) => ({
                ...prev,
                ...(resize !== "vertical" && { width: Math.max(start.width + deltaX, 0) }),
                ...(resize !== "horizontal" && { height: Math.max(start.height + deltaY, 0) })
            }));
        };

        const handleResizeEnd = () => {
            resizeStartRef.current = null;
        };

        return (
            <div className={classNames("textArea", className)} style={{ width: dimensions.width }}>
                <Label
                    text={label}
                    required={required}
                    className="textArea__label"
                    disabled={disabled}
                    infoText={infoText}
                    readOnly={readOnly}
                    labelFor={generatedId}
                    size={textSize}
                />
                <div
                    ref={wrapperRef}
                    className={classNames(`textArea__wrapper textArea__wrapper_size_${size}`, {
                        textArea__wrapper_readOnly: readOnly && !disabled,
                        textArea__wrapper_disabled: disabled,
                        textArea__wrapper_error: status === "error"
                    })}
                    style={{ height: dimensions.height }}
                >
                    <Scrollbar>
                        <div
                            className={classNames(`textArea__content textArea__content_size_${size}`, {
                                textArea__content_copyable: copyable
                            })}
                            data-value={inputValue}
                        >
                            <textarea
                                id={generatedId}
                                name={name}
                                ref={ref}
                                className="textArea__input"
                                rows={1}
                                value={inputValue}
                                placeholder={placeholder}
                                required={required}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={handleChange}
                                onFocus={onFocus}
                                onBlur={onBlur}
                                onKeyDown={onKeyDown}
                                aria-invalid={status === "error"}
                                aria-required={required}
                                {...inputConditionalProps}
                            />
                        </div>
                    </Scrollbar>
                    {copyable && (
                        <span className={`textArea__actions textArea__actions_size_${size}`}>
                            <Copy
                                value={inputValue}
                                size={copySizeMap[size]}
                                appearance="secondary"
                                disabled={disabled}
                                copyTooltipText={copyTooltipText}
                                copiedTooltipText={copiedTooltipText}
                            />
                        </span>
                    )}
                    {resize !== "none" && (
                        <span
                            className={`textArea__resizeHandle textArea__resizeHandle_direction_${resize}`}
                            aria-hidden="true"
                            onPointerDown={handleResizeStart}
                            onPointerMove={handleResizeMove}
                            onPointerUp={handleResizeEnd}
                            onPointerCancel={handleResizeEnd}
                        >
                            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M7.79436 0.181704C8.00961 0.412514 7.997 0.774127 7.76621 0.989387L0.961168 7.33638C0.730373 7.55164 0.368784 7.53903 0.153538 7.30822C-0.0617087 7.07741 -0.0491037 6.7158 0.181692 6.50054L6.98673 0.153548C7.21753 -0.0617127 7.57911 -0.0491069 7.79436 0.181704ZM7.84646 3.86528C8.06171 4.09609 8.0491 4.4577 7.81831 4.67296L4.41579 7.84645C4.18499 8.06171 3.82341 8.04911 3.60816 7.8183C3.39291 7.58749 3.40552 7.22587 3.63631 7.01061L7.03883 3.83712C7.26963 3.62186 7.63122 3.63446 7.84646 3.86528Z"
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    fill="currentColor"
                                />
                            </svg>
                        </span>
                    )}
                </div>
                {(helperText || hasCharacterLimit) && (
                    <div className="textArea__info">
                        {helperText && (
                            <HelperText
                                className="textArea__helperText"
                                text={helperText}
                                disabled={disabled}
                                status={status}
                                size={textSize}
                            />
                        )}
                        {hasCharacterLimit && (
                            <Text
                                as="span"
                                variant={size === "small" ? "captionLargeMedium" : "bodyMediumMedium"}
                                className={classNames("textArea__characterLimit", {
                                    textArea__characterLimit_disabled: disabled
                                })}
                            >{`${inputValue.length}/${characterLimit}`}</Text>
                        )}
                    </div>
                )}
            </div>
        );
    }
);

export { ITextAreaProps, TextArea as default };
