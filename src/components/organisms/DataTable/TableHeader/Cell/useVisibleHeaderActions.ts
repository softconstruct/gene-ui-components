import { useLayoutEffect, useRef, useState } from "react";

const MAX_VISIBLE_HEADER_ACTIONS = 3;

const WIDTH_TOLERANCE = 0.5;

const getWidth = (element: Element) => element.getBoundingClientRect().width;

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
     * The number of triggers. They are always visible.
     */
    triggersCount: number;
    /**
     * The number of custom actions.
     */
    actionsCount: number;
}

/**
 * Counts the header actions that fit in the space the label leaves in the column. The actions never widen the
 * column: when the triggers and the "more" button alone don't fit, the label is truncated.
 */
const useVisibleHeaderActions = ({ triggersCount, actionsCount }: IUseVisibleHeaderActionsProps) => {
    const actionsWrapperRef = useRef<HTMLDivElement | null>(null);
    const actionsRef = useRef<HTMLDivElement | null>(null);
    const [maxVisible, setMaxVisible] = useState(MAX_VISIBLE_HEADER_ACTIONS);

    useLayoutEffect(() => {
        const actionsWrapper = actionsWrapperRef.current;
        const actions = actionsRef.current;
        if (!actionsWrapper || !actions) return undefined;

        const measure = () => {
            const button = actions.firstElementChild;
            const buttonWidth = button ? getWidth(button) : 0;
            if (!buttonWidth) return;

            const gap = parseFloat(getComputedStyle(actions).columnGap) || 0;
            const availableWidth =
                getWidth(actionsWrapper) +
                (parseFloat(getComputedStyle(actionsWrapper).marginInlineStart) || 0) +
                WIDTH_TOLERANCE;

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
        observer.observe(actionsWrapper);

        return () => observer.disconnect();
    }, [triggersCount, actionsCount]);

    return { actionsWrapperRef, actionsRef, maxVisible };
};

export default useVisibleHeaderActions;
