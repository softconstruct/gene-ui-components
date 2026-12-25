import React, { FC, KeyboardEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import classNames from "classnames";

import { Magnifier } from "@geneui/icons";

// Components
import Loader from "@components/atoms/Loader";
import { IPopoverProps, IPopoverRef, Popover, PopoverBody } from "@components/atoms/Popover";
import Scrollbar from "@components/atoms/Scrollbar";
import Text from "@components/atoms/Text";
import Empty from "@components/molecules/Empty";
import TextField from "@components/molecules/TextField";

// Hooks
import useWindowSize from "@hooks/useWindowSize";

// Constants
import { KEYBOARD_KEY } from "@constants";

// Styles
import "./PartnersPopover.scss";

const POPOVER_GAP_FROM_TARGET = 4;
const SEARCH_CONTROLS = "input:enabled, button:not([role='option'])";
const FOCUSED_OPTION = "[role='option']:focus";
const SELECTED_OPTION = "[role='option'][aria-selected='true']";
const FIRST_OPTION = "[role='option']";

const getTabStops = (trigger: HTMLElement, popover: HTMLElement) => {
    const searchControls = Array.from(popover.querySelectorAll<HTMLElement>(SEARCH_CONTROLS));
    const listEntry =
        popover.querySelector<HTMLElement>(FOCUSED_OPTION) ||
        popover.querySelector<HTMLElement>(SELECTED_OPTION) ||
        popover.querySelector<HTMLElement>(FIRST_OPTION);

    return listEntry ? [trigger, ...searchControls, listEntry] : [trigger, ...searchControls];
};

export type IPartnerItemData = {
    title: string;
    id: string | number;
    selected: boolean;
};

interface IPartnersPopoverProps {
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
     * Partners rendered in the list. The list opens scrolled to the selected one.
     */
    partners: IPartnerItemData[];
    /**
     * Called when a partner is clicked.
     */
    onPartnerSelect: (partner: IPartnerItemData) => void;
    /**
     * Title shown above the partner names.
     */
    title: string;
    /**
     * Title shown above the partner IDs.
     */
    idName: string;
    /**
     * Placeholder of the search field. The search matches the partner name and ID.
     */
    searchPlaceholder?: string;
    /**
     * Renders the loader instead of the partners.
     */
    loading?: boolean;
    /**
     * Text shown with the loader.
     */
    loadingText?: string;
}

/**
 * The partners popover of `GlobalHeader`: search field, column titles and the list of partners with their IDs.
 * Used by `Partners`, which renders the trigger.
 */
const PartnersPopover: FC<IPartnersPopoverProps> = ({
    open,
    setProps,
    onClose,
    partners,
    onPartnerSelect,
    title,
    idName,
    searchPlaceholder,
    loading,
    loadingText
}) => {
    const [searchValue, setSearchValue] = useState("");
    const [selectedItemTop, setSelectedItemTop] = useState(0);
    const [maxHeight, setMaxHeight] = useState<number>();
    const listRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<IPopoverRef>(null);
    const { height: windowHeight } = useWindowSize();

    const isRTL = document.dir === "rtl";

    const searchTerm = searchValue.trim().toLowerCase();
    const filteredPartners = partners.filter(
        (partner) =>
            partner.title.toLowerCase().includes(searchTerm) || partner.id.toString().toLowerCase().includes(searchTerm)
    );

    const getTrigger = () => {
        const trigger = popoverRef.current?.referenceElement.current;
        return trigger instanceof HTMLElement ? trigger : null;
    };

    useEffect(() => {
        if (!open) setSearchValue("");
    }, [open]);

    useLayoutEffect(() => {
        const trigger = getTrigger();
        if (!open || !trigger || !windowHeight) return;
        setMaxHeight(windowHeight - trigger.getBoundingClientRect().bottom - 2 * POPOVER_GAP_FROM_TARGET);
    }, [open, windowHeight]);

    const popoverKeyDown = (event: globalThis.KeyboardEvent) => {
        const trigger = getTrigger();
        const popover = popoverRef.current?.floatingElement.current;
        if (!trigger || !(popover instanceof HTMLElement)) return;

        const focused = document.activeElement;
        const isFocusInPopover = popover.contains(focused);

        if (event.key === KEYBOARD_KEY.ESCAPE && isFocusInPopover) trigger.focus();
        if (event.key !== KEYBOARD_KEY.TAB) return;

        const tabStops = getTabStops(trigger, popover);
        const currentStop = tabStops.findIndex((tabStop) => tabStop === focused);
        if (currentStop === -1) return;

        const nextStop = tabStops[currentStop + (event.shiftKey ? -1 : 1)];

        if (nextStop) {
            event.preventDefault();
            nextStop.focus();
            return;
        }

        if (isFocusInPopover && !event.shiftKey) {
            trigger.focus();
            onClose?.(event, "focus-out");
        }
    };

    useEffect(() => {
        if (open) document.addEventListener("keydown", popoverKeyDown, true);
        return () => document.removeEventListener("keydown", popoverKeyDown, true);
    }, [open]);

    const selectPartner = (partner: IPartnerItemData) => {
        onPartnerSelect(partner);
        getTrigger()?.focus();
    };

    const selectedItemRef = useCallback((node: HTMLButtonElement | null) => {
        const firstItem = node?.parentElement?.firstElementChild;
        setSelectedItemTop(node && firstItem instanceof HTMLElement ? node.offsetTop - firstItem.offsetTop : 0);
    }, []);

    const searchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== KEYBOARD_KEY.ARROW_DOWN) return;
        event.preventDefault();
        listRef.current?.querySelector("button")?.focus();
    };

    const itemKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const { currentTarget, key } = event;
        const targets = new Map<string, Element | null | undefined>([
            [KEYBOARD_KEY.ARROW_DOWN, currentTarget.nextElementSibling],
            [KEYBOARD_KEY.ARROW_UP, currentTarget.previousElementSibling],
            [KEYBOARD_KEY.HOME, currentTarget.parentElement?.firstElementChild],
            [KEYBOARD_KEY.END, currentTarget.parentElement?.lastElementChild]
        ]);
        if (!targets.has(key)) return;
        event.preventDefault();
        const target = targets.get(key);
        if (target instanceof HTMLElement) target.focus();
    };

    return (
        <Popover
            ref={popoverRef}
            setProps={setProps}
            open={open}
            onClose={onClose}
            position={`${isRTL ? "bottom-left" : "bottom-right"}`}
            size="medium"
            withArrow={false}
            margin={POPOVER_GAP_FROM_TARGET}
        >
            <PopoverBody withPadding={false} withScrollbar={false}>
                <div className="partnersPopover" style={{ maxHeight }}>
                    <div
                        className={classNames("partnersPopover__header", {
                            partnersPopover__header_loading: loading
                        })}
                    >
                        <TextField
                            value={searchValue}
                            onChange={(event) => setSearchValue(event.target.value)}
                            onClear={() => setSearchValue("")}
                            onKeyDown={searchKeyDown}
                            clearable
                            disabled={loading}
                            inputMode="search"
                            placeholder={searchPlaceholder}
                            IconBefore={Magnifier}
                            autoComplete="off"
                        />
                        <div className="partnersPopover__titles">
                            <Text as="span" className="partnersPopover__nameTitle ellipsis-text">
                                {title}
                            </Text>
                            <Text
                                as="span"
                                className={classNames("partnersPopover__idTitle", {
                                    partnersPopover__idTitle_rtl: isRTL
                                })}
                            >
                                {idName}
                            </Text>
                        </div>
                    </div>
                    {loading || !filteredPartners.length ? (
                        <div className="partnersPopover__state">
                            {loading ? <Loader text={loadingText} textPosition="below" /> : <Empty size="small" />}
                        </div>
                    ) : (
                        <Scrollbar
                            className="partnersPopover__scrollbar"
                            scrollToTop={searchTerm ? 0 : selectedItemTop}
                            scrollBehaviorSmooth={false}
                        >
                            <div className="partnersPopover__list" role="listbox" aria-label={title} ref={listRef}>
                                {filteredPartners.map((partner) => (
                                    <button
                                        key={partner.id}
                                        type="button"
                                        role="option"
                                        aria-selected={partner.selected}
                                        className={classNames("partnersPopover__item", {
                                            partnersPopover__item_selected: partner.selected
                                        })}
                                        onClick={() => selectPartner(partner)}
                                        onKeyDown={itemKeyDown}
                                        ref={partner.selected ? selectedItemRef : undefined}
                                    >
                                        <Text as="span" className="partnersPopover__itemName ellipsis-text">
                                            {partner.title}
                                        </Text>
                                        <Text as="span" className="partnersPopover__itemId">
                                            {partner.id}
                                        </Text>
                                    </button>
                                ))}
                            </div>
                        </Scrollbar>
                    )}
                </div>
            </PopoverBody>
        </Popover>
    );
};

export { IPartnersPopoverProps, PartnersPopover as default };
