import { useLayoutEffect, useRef, useState } from "react";

// Sub-pixel widths don't sum up exactly to the container width
const WIDTH_TOLERANCE = 0.5;

const getWidth = (element: Element) => element.getBoundingClientRect().width;

interface IUseVisiblePillsProps {
    /**
     * The keys of the rendered pills. The widths are measured again when they change.
     */
    pillsKey: string;
    /**
     * The number of the rendered pills.
     */
    count: number;
    /**
     * The `+N...` button is needed even when all the rendered pills fit.
     */
    hasMore: boolean;
}

/**
 * Counts the pills that fit in one line of the list together with the `+N...` button. At least one pill is always visible.
 * The list must render all the pills in the beginning, including the ones that don't fit, because their widths are needed.
 */
const useVisiblePills = ({ pillsKey, count, hasMore }: IUseVisiblePillsProps) => {
    const groupRef = useRef<HTMLDivElement | null>(null);
    const listRef = useRef<HTMLUListElement | null>(null);
    const moreSizerRef = useRef<HTMLLIElement | null>(null);
    const [fittingCount, setFittingCount] = useState(count);

    useLayoutEffect(() => {
        const group = groupRef.current;
        const list = listRef.current;
        const moreSizer = moreSizerRef.current;
        if (!group || !list || !moreSizer) return undefined;

        const items = Array.from(list.children).slice(0, count) as HTMLElement[];
        const [firstItem] = items;
        if (!firstItem) return undefined;

        const measure = () => {
            // Measures the natural widths, without the limits of the previous measurement
            group.style.minWidth = "";
            firstItem.style.maxWidth = "";

            const { columnGap, paddingInlineStart, paddingInlineEnd } = getComputedStyle(list);
            const gap = parseFloat(columnGap) || 0;
            const padding = (parseFloat(paddingInlineStart) || 0) + (parseFloat(paddingInlineEnd) || 0);
            const availableWidth = getWidth(list) - padding;
            // The list is not displayed
            if (availableWidth <= 0) return;

            const moreWidth = getWidth(moreSizer) + gap;
            let usedWidth = -gap;
            let nextCount = 0;

            items.forEach((item, index) => {
                usedWidth += getWidth(item) + gap;
                const isLast = index === items.length - 1;
                const requiredWidth = isLast && !hasMore ? usedWidth : usedWidth + moreWidth;
                if (requiredWidth <= availableWidth + WIDTH_TOLERANCE) nextCount = index + 1;
            });

            // Not even one pill fits next to the button: the first one is truncated to the width that is left,
            // but not below the min-width of the pill. The group doesn't get narrower than that.
            if (!nextCount && (items.length > 1 || hasMore)) {
                const pill = firstItem.firstElementChild;
                const minPillWidth = (pill && parseFloat(getComputedStyle(pill).minWidth)) || 0;
                firstItem.style.maxWidth = `${Math.max(minPillWidth, availableWidth - moreWidth)}px`;
                group.style.minWidth = `${minPillWidth + moreWidth}px`;
            }

            setFittingCount(Math.max(1, nextCount));
        };

        measure();

        // The pills are observed too: their widths change when the font is loaded
        const observer = new ResizeObserver(measure);
        [list, moreSizer, ...items].forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, [pillsKey, count, hasMore]);

    return { groupRef, listRef, moreSizerRef, visibleCount: Math.min(fittingCount, count) };
};

export default useVisiblePills;
