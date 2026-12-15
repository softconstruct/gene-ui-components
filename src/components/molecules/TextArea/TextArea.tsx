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

// Assets
import resizeHandle from "@assets/media/textArea/resizeHandle.svg";

// Constants
import { copySizeMap, textSizeMap } from "./constants";

// Styles
import "./TextArea.scss";

const resizeHandleMask = `url("${resizeHandle}")`;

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
     * Controlled value of the `TextArea`. `null` is shown as an empty field.
     */
    value?: string | null;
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
     * When `true`, shows a button in the corner of the field that copies the current value to the clipboard. The button is hidden while the field is empty.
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
     * Possible values: `none | vertical | all`
     * @default "vertical"
     */
    resize?: "none" | "vertical" | "all";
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
            resize = "vertical",
            onChange,
            onFocus,
            onBlur,
            onKeyDown
        },
        ref
    ) => {
        const isRTLMode = typeof document !== "undefined" && document.dir === "rtl";
        const isControlled = value !== undefined;
        const [internalValue, setInternalValue] = useState(defaultValue ?? "");
        const [dimensions, setDimensions] = useState<{ width?: number; height?: number }>({});
        const wrapperRef = useRef<HTMLDivElement | null>(null);
        const resizeStartRef = useRef<IResizeStart | null>(null);
        const generatedId = useMemo(() => id || `default-id-${nanoid()}`, [id]);

        const inputValue = isControlled ? (value ?? "") : internalValue;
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
            if (!wrapper || event.button !== 0) return;

            event.preventDefault();
            event.currentTarget.setPointerCapture?.(event.pointerId);

            const { width, height } = wrapper.getBoundingClientRect();

            resizeStartRef.current = {
                x: event.clientX,
                y: event.clientY,
                width,
                height
            };
        };

        const handleResizeMove = (event: PointerEvent<HTMLSpanElement>) => {
            const start = resizeStartRef.current;
            if (!start) return;

            const deltaX = (event.clientX - start.x) * (isRTLMode ? -1 : 1);
            const deltaY = event.clientY - start.y;

            setDimensions((prev) => ({
                ...prev,
                ...(resize === "all" && { width: Math.max(start.width + deltaX, 0) }),
                height: Math.max(start.height + deltaY, 0)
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
                    <Scrollbar className="textArea__scrollbar">
                        <div
                            className={classNames("textArea__content", {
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
                    {copyable && inputValue && (
                        <span className="textArea__actions">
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
                            className={classNames(`textArea__resizeHandle textArea__resizeHandle_direction_${resize}`, {
                                textArea__resizeHandle_rtl: isRTLMode
                            })}
                            aria-hidden="true"
                            onPointerDown={handleResizeStart}
                            onPointerMove={handleResizeMove}
                            onPointerUp={handleResizeEnd}
                            onPointerCancel={handleResizeEnd}
                            style={{ maskImage: resizeHandleMask, WebkitMaskImage: resizeHandleMask }}
                        />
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
