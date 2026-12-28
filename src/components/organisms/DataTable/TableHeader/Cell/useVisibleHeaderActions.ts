import { RefObject, useLayoutEffect, useRef, useState } from "react";

const MAX_VISIBLE_HEADER_ACTIONS = 3;

const WIDTH_TOLERANCE = 0.5;

const getWidth = (element: Element | Range) => element.getBoundingClientRect().width;

interface IVisibleHeaderActionsCounts {
    /**
     * The number of buttons that fit next to the label.
     */
    slots: number;
    /**
     * The number of triggers. They are always visible.
     */
    triggersCount: number;
    /**
     * The number of custom actions.
     */
    actionsCount: number;
}

/**
 * Returns `maxVisible` of the header actions: the highest number of buttons, up to 3, that fits in `slots` together
 * with the "more" button when it is needed. When nothing fits, only the triggers and the "more" button stay.
 */
export const getMaxVisibleHeaderActions = ({ slots, triggersCount, actionsCount }: IVisibleHeaderActionsCounts) => {
    const totalCount = triggersCount + actionsCount;
    const minVisible = Math.min(triggersCount, MAX_VISIBLE_HEADER_ACTIONS);
    const candidates = Array.from(
        { length: MAX_VISIBLE_HEADER_ACTIONS - minVisible + 1 },
        (_, index) => MAX_VISIBLE_HEADER_ACTIONS - index
    );
    const getButtonsCount = (visible: number) => Math.min(totalCount, visible) + (totalCount > visible ? 1 : 0);

    return (
        candidates.find((visible) => getButtonsCount(visible) <= slots) ??
        candidates.reduce((narrowest, visible) =>
            getButtonsCount(visible) < getButtonsCount(narrowest) ? visible : narrowest
        )
    );
};

interface IUseVisibleHeaderActionsProps {
    /**
     * The label of the header. It keeps its full width before any action is shown.
     */
    labelRef: RefObject<HTMLElement>;
    /**
     * The text of the label. The widths are measured again when it changes.
     */
    label: string;
    /**
     * The number of triggers. They are always visible.
     */
    triggersCount: number;
    /**
     * The number of custom actions.
     */
    actionsCount: number;
}

/**
 * Counts the header actions that fit next to the full label. The label is truncated only when the triggers and
 * the "more" button alone don't fit.
 */
const useVisibleHeaderActions = ({ labelRef, label, triggersCount, actionsCount }: IUseVisibleHeaderActionsProps) => {
    const contentRef = useRef<HTMLDivElement | null>(null);
    const actionsRef = useRef<HTMLDivElement | null>(null);
    const [maxVisible, setMaxVisible] = useState(MAX_VISIBLE_HEADER_ACTIONS);

    useLayoutEffect(() => {
        const content = contentRef.current;
        const actions = actionsRef.current;
        const labelElement = labelRef.current;
        if (!content || !actions || !labelElement) return undefined;

        const measure = () => {
            const button = actions.firstElementChild;
            const buttonWidth = button ? getWidth(button) : 0;
            if (!buttonWidth) return;

            const { columnGap, paddingInlineStart, paddingInlineEnd, maxWidth } = getComputedStyle(content);
            const padding = (parseFloat(paddingInlineStart) || 0) + (parseFloat(paddingInlineEnd) || 0);
            const gap = parseFloat(getComputedStyle(actions).columnGap) || 0;
            const labelRange = document.createRange();
            labelRange.selectNodeContents(labelElement);
            const contentWidth = Math.max(getWidth(content), parseFloat(maxWidth) || 0);
            const availableWidth =
                contentWidth - padding - getWidth(labelRange) - (parseFloat(columnGap) || 0) + WIDTH_TOLERANCE;

            setMaxVisible(
                getMaxVisibleHeaderActions({
                    slots: Math.floor((availableWidth + gap) / (buttonWidth + gap)),
                    triggersCount,
                    actionsCount
                })
            );
        };

        measure();

        const observer = new ResizeObserver(measure);
        [content, actions, labelElement].forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, [labelRef, label, triggersCount, actionsCount]);

    return { contentRef, actionsRef, maxVisible };
};

export default useVisibleHeaderActions;
