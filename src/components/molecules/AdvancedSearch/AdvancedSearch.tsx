import React, {
    ChangeEvent,
    FC,
    KeyboardEvent,
    Ref,
    useContext,
    useEffect,
    useLayoutEffect,
    useRef,
    useState
} from "react";
import { useMergeRefs } from "@floating-ui/react";
import classNames from "classnames";

import { ChevronLeft, ChevronRight, Funnel, Magnifier } from "@geneui/icons";

// Components
import Badge from "@components/atoms/Badge";
import Button from "@components/atoms/Button";
import Loader from "@components/atoms/Loader";
import { IPopoverProps, Popover, PopoverBody } from "@components/atoms/Popover";
import Scrollbar, { ScrollbarRefType } from "@components/atoms/Scrollbar";
import Empty from "@components/molecules/Empty";
import TextField from "@components/molecules/TextField";
import { ITextFieldRef } from "@components/molecules/TextField/TextField";
import { GeneUIDesignSystemContext } from "@components/providers/GeneUIProvider";

// Hooks
import useDebouncedCallback from "@hooks/useDebounceCallback";

// Constants
import { KEYBOARD_KEY } from "@constants";

import AdvancedSearchFilter from "./AdvancedSearchFilter/AdvancedSearchFilter";
import AdvancedSearchItem from "./AdvancedSearchItem/AdvancedSearchItem";
// Constants
import { DEFAULT_DEBOUNCE_TIME, PANEL_FALLBACK_PLACEMENTS, PANEL_OPEN_KEYS } from "./constants";
// Types
import { AdvancedSearchFilterValues, AdvancedSearchSize, IAdvancedSearchFilter, IAdvancedSearchItem } from "./types";

// Styles
import "./AdvancedSearch.scss";

const getFilterValues = (filterValues: AdvancedSearchFilterValues, id: string): string[] =>
    Array.isArray(filterValues[id]) ? filterValues[id] : [];

interface IAdvancedSearchProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Size of the search panel. On mobile devices the panel always opens as a bottom sheet.<br>
     * `xLarge` — the filters are shown next to the results.<br>
     * `medium` — the filters are opened by the filter button, in place of the results.
     * @default "medium"
     */
    size?: AdvancedSearchSize;
    /**
     * Side of the search field the panel is aligned to. By default it follows the document direction.
     */
    position?: "bottom-left" | "bottom-right";
    /**
     * Disables the search field, so the panel can't be opened.
     */
    disabled?: boolean;
    /**
     * Controls the open state of the panel.
     * When it is not provided, the component manages the open state itself.
     */
    open?: boolean;
    /**
     * The search text. Provide it together with `onChange` to control the search field, and update it in `onChange`
     * without a delay: a value that arrives later than `debounceTime` counts as changed from outside.
     */
    value?: string;
    /**
     * Initial search text. Only for an uncontrolled search field; otherwise use `value`.
     */
    defaultValue?: string;
    /**
     * Placeholder of the search field.
     */
    placeholder?: string;
    /**
     * Accessible name of the closed search field. It has no visible label, so screen readers rely on it.
     * The field inside the panel is named by its `placeholder`.
     */
    "aria-label"?: string;
    /**
     * Items shown while the search field is empty (e.g. the recently viewed items).
     */
    recentItems?: IAdvancedSearchItem[];
    /**
     * Title displayed above the `recentItems`.
     */
    recentTitle?: string;
    /**
     * The search results, shown once the search field has text. Searching is up to the consumer.
     */
    items?: IAdvancedSearchItem[];
    /**
     * Title displayed above the search results.
     */
    resultTitle?: string;
    /**
     * Total count of the search results, displayed after the `resultTitle`.
     */
    totalCount?: number;
    /**
     * Shows the loader instead of the items.
     */
    loading?: boolean;
    /**
     * Text shown with the loader.
     */
    loadingText?: string;
    /**
     * Text shown when there are no items to display.
     */
    emptyText?: string;
    /**
     * Shows the "show more" button under the visible items: the `recentItems` while the search field is empty,
     * otherwise the `items`.
     */
    showMore?: boolean;
    /**
     * Text of the "show more" buttons, of the items and of the filters. Without it the buttons are empty.
     */
    showMoreText?: string;
    /**
     * Filters of the search results, each one a titled group of checkbox options. They are shown with the search
     * results only. Filtering is up to the consumer.
     */
    filters?: IAdvancedSearchFilter[];
    /**
     * Selected option values by filter `id`. Provide it together with `onFilterChange` to control the filters.
     * Values that match none of the current options are kept as they are: remove them yourself when the options
     * depend on the search text.
     */
    filterValues?: AdvancedSearchFilterValues;
    /**
     * Initially selected option values by filter `id`. Only for uncontrolled filters; otherwise use `filterValues`.
     */
    defaultFilterValues?: AdvancedSearchFilterValues;
    /**
     * Text of the filter button and title of the filters view. Used when the filters are not shown next to the results:
     * in the `medium` size and on mobile devices. Without it the button shows only its icon and has no accessible name.
     */
    filterText?: string;
    /**
     * Text of the button that applies the selection made in the filters view. Without it the button is empty.
     */
    applyText?: string;
    /**
     * Accessible name of the button that leaves the filters view without applying the selection.
     * The button has no visible text, so screen readers rely on it.
     */
    backAriaLabel?: string;
    /**
     * Text of the button that closes the panel on mobile devices.
     */
    cancelText?: string;
    /**
     * Delay in milliseconds between the last change of the search text and the `onSearch` call.
     * @default 300
     */
    debounceTime?: number;
    /**
     * Callback fired on every change of the search text.
     */
    onChange?: (value: string) => void;
    /**
     * Callback fired with the search text once the user stops typing for `debounceTime`, and right away when the text
     * is cleared. Use it to request the results.<br>
     * It receives the text the search field shows. It is not fired when that text is the same as the last searched
     * one, nor when `value` changes without typing, so a controlled `value` has to follow `onChange` within
     * `debounceTime`.
     */
    onSearch?: (value: string) => void;
    /**
     * Callback fired when the panel opens or closes. With a controlled `open` it is a request, which can be fired
     * again while `open` stays unchanged.
     */
    onOpenChange?: (open: boolean) => void;
    /**
     * Callback fired when the selected filter options change: on every selection when the filters are shown next to
     * the results, otherwise when the selection is applied. Receives the selected option values by filter `id`.
     */
    onFilterChange?: (filterValues: AdvancedSearchFilterValues) => void;
    /**
     * Callback fired when an item is clicked. Providing it makes the items interactive.
     */
    onItemClick?: (item: IAdvancedSearchItem) => void;
    /**
     * Callback fired when the "show more" button of the visible items is clicked. Loading more items is up to the
     * consumer.
     */
    onShowMore?: () => void;
}

/**
 * Advanced Search is a global search that lets users search across multiple categories (e.g. products, users) from one field and narrow the results down with filters.
 */
const AdvancedSearch: FC<IAdvancedSearchProps> = ({
    className,
    size = "medium",
    position,
    disabled,
    open,
    value,
    defaultValue = "",
    placeholder,
    "aria-label": ariaLabel,
    recentItems = [],
    recentTitle,
    items = [],
    resultTitle,
    totalCount,
    loading,
    loadingText,
    emptyText,
    showMore,
    showMoreText,
    filters = [],
    filterValues,
    defaultFilterValues = {},
    filterText,
    applyText,
    backAriaLabel,
    cancelText,
    debounceTime = DEFAULT_DEBOUNCE_TIME,
    onChange,
    onSearch,
    onOpenChange,
    onFilterChange,
    onItemClick,
    onShowMore
}) => {
    const { breakpoint } = useContext(GeneUIDesignSystemContext);
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const searchFieldRef = useRef<ITextFieldRef | null>(null);
    const backButtonRef = useRef<HTMLButtonElement | null>(null);
    const listScrollbarRef = useRef<ScrollbarRefType | null>(null);
    const closeEventRef = useRef<unknown>(null);
    const isTypedChangeRef = useRef(false);
    const onSearchRef = useRef(onSearch);
    onSearchRef.current = onSearch;
    const [popoverProps, setPopoverProps] = useState<Record<string, unknown>>({});
    const triggerMergedRef = useMergeRefs([popoverProps.ref as Ref<HTMLDivElement> | undefined, triggerRef]);
    const [panelElement, setPanelElement] = useState<HTMLDivElement | null>(null);
    const [triggerHeight, setTriggerHeight] = useState(0);

    const [internalOpen, setInternalOpen] = useState(false);
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [internalFilterValues, setInternalFilterValues] = useState(defaultFilterValues);

    const isOpen = !disabled && (open ?? internalOpen);
    const searchValue = value ?? internalValue;
    const appliedFilterValues = filterValues ?? internalFilterValues;

    const [searchedValue, setSearchedValue] = useState(searchValue);
    const [draftFilterValues, setDraftFilterValues] = useState(appliedFilterValues);
    const [isFiltersViewOpen, setIsFiltersViewOpen] = useState(false);
    const searchValueRef = useRef(searchValue);
    searchValueRef.current = searchValue;
    const searchedValueRef = useRef(searchedValue);
    searchedValueRef.current = searchedValue;

    const isMobile = !!breakpoint?.isMobileBreakpoint;
    const isRtl = document.dir === "rtl";
    const isCompact = isMobile || size === "medium";
    const fieldSize = isCompact ? "medium" : "large";
    const isResultsView = !!searchValue && !!searchedValue;
    const hasFilters = isResultsView && !!filters.length;
    const hasSideFilters = hasFilters && !isCompact;
    const hasFilterButton = hasFilters && isCompact;
    const showFiltersView = hasFilterButton && isFiltersViewOpen;
    const hasAppliedFilters = filters.some(({ id, options }) =>
        getFilterValues(appliedFilterValues, id).some((selectedValue) =>
            options.some((option) => option.value === selectedValue)
        )
    );
    const visibleItems = isResultsView ? items : recentItems;
    const hasItems = !loading && !!visibleItems.length;
    const sectionTitle = isResultsView ? resultTitle : recentTitle;

    const { debouncedCallback: debouncedSearch, clearDebounce } = useDebouncedCallback(() => {
        const text = searchValueRef.current;
        isTypedChangeRef.current = false;
        if (text === searchedValueRef.current) return;

        setSearchedValue(text);
        onSearchRef.current?.(text);
    }, debounceTime);

    useEffect(() => clearDebounce, []);

    useLayoutEffect(() => {
        const isTypedChange = isTypedChangeRef.current;
        isTypedChangeRef.current = false;
        if (isTypedChange && searchValue) return;

        setSearchedValue(searchValue);
        if (isTypedChange) onSearchRef.current?.(searchValue);
    }, [searchValue]);

    useLayoutEffect(() => {
        listScrollbarRef.current?.scrollbarRef?.scrollToTop();
    }, [isResultsView, searchedValue]);

    useLayoutEffect(() => {
        if (isOpen) setTriggerHeight(triggerRef.current?.offsetHeight ?? 0);
    }, [isOpen, fieldSize]);

    useLayoutEffect(() => {
        if (!isOpen || !hasFilterButton) setIsFiltersViewOpen(false);
    }, [isOpen, hasFilterButton]);

    useLayoutEffect(() => {
        if (!disabled || !(open ?? internalOpen)) return;

        if (open === undefined) setInternalOpen(false);
        onOpenChange?.(false);
    }, [disabled]);

    const openChangeHandler = (nextOpen: boolean) => {
        if (disabled || nextOpen === isOpen) return;

        if (open === undefined) setInternalOpen(nextOpen);
        onOpenChange?.(nextOpen);
    };

    const focusPanelControl = () => {
        const control = showFiltersView ? backButtonRef.current : searchFieldRef.current?.getInputRef();
        control?.focus({ preventScroll: true });
    };

    useEffect(() => {
        if (panelElement) focusPanelControl();
    }, [panelElement, showFiltersView]);

    const popoverCloseHandler: IPopoverProps["onClose"] = (event) => {
        if (event === closeEventRef.current) return;

        closeEventRef.current = event;
        openChangeHandler(false);
    };

    const searchChangeHandler = (text: string) => {
        isTypedChangeRef.current = true;
        debouncedSearch();
        if (value === undefined) setInternalValue(text);
        onChange?.(text);
    };

    const triggerKeyDownHandler = (event: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;

        const isOpenKey = PANEL_OPEN_KEYS.includes(event.key);
        const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
        const isTyping = !isOpenKey && !showFiltersView && event.key.length === 1 && !hasModifier;
        const isTabToPanel = isOpen && event.key === KEYBOARD_KEY.TAB && !event.shiftKey;
        if (!isOpenKey && !isTyping && !isTabToPanel) return;

        event.preventDefault();
        if (isTyping) searchChangeHandler(searchValue + event.key);
        if (isOpen) focusPanelControl();
        openChangeHandler(true);
    };

    const firstControlKeyDownHandler = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === KEYBOARD_KEY.TAB && event.shiftKey) openChangeHandler(false);
    };

    const filterValuesChangeHandler = (nextFilterValues: AdvancedSearchFilterValues) => {
        listScrollbarRef.current?.scrollbarRef?.scrollToTop();
        if (filterValues === undefined) setInternalFilterValues(nextFilterValues);
        onFilterChange?.(nextFilterValues);
    };

    const filtersViewOpenHandler = () => {
        setDraftFilterValues(appliedFilterValues);
        setIsFiltersViewOpen(true);
    };

    const filtersApplyHandler = () => {
        filterValuesChangeHandler(draftFilterValues);
        setIsFiltersViewOpen(false);
    };

    const filtersRenderer = (
        currentValues: AdvancedSearchFilterValues,
        changeHandler: (nextFilterValues: AdvancedSearchFilterValues) => void
    ) =>
        filters.map((filter) => (
            <AdvancedSearchFilter
                key={filter.id}
                className="advancedSearch__filter"
                filter={filter}
                values={getFilterValues(currentValues, filter.id)}
                showMoreText={showMoreText}
                loadingText={loadingText}
                isMobile={isMobile}
                onChange={(nextValues) => changeHandler({ ...currentValues, [filter.id]: nextValues })}
            />
        ));

    const filterButton = (
        <Button Icon={Funnel} iconPosition="before" appearance="secondary" onClick={filtersViewOpenHandler}>
            {filterText}
        </Button>
    );

    const resultsRenderer = () => {
        if (loading) {
            return (
                <div className="advancedSearch__state">
                    <Loader text={loadingText} textPosition="below" />
                </div>
            );
        }

        if (!visibleItems.length) {
            return (
                <div className="advancedSearch__state">
                    <Empty title={emptyText} size="small" />
                </div>
            );
        }

        return (
            <Scrollbar ref={listScrollbarRef}>
                <ul className="advancedSearch__list">
                    {visibleItems.map((item) => (
                        <AdvancedSearchItem key={item.id} item={item} onClick={onItemClick} />
                    ))}
                </ul>
            </Scrollbar>
        );
    };

    const triggerPopoverProps = {
        ...popoverProps,
        ref: triggerMergedRef,
        role: "button",
        "aria-label": ariaLabel,
        "aria-disabled": disabled || undefined,
        tabIndex: disabled ? -1 : 0,
        onClick: () => openChangeHandler(!isOpen),
        onKeyDown: triggerKeyDownHandler
    };

    return (
        <div className={classNames("advancedSearch", className)}>
            <TextField
                inputBehavior="trigger"
                size={fieldSize}
                value={searchValue}
                placeholder={placeholder}
                disabled={disabled}
                IconBefore={Magnifier}
                popoverProps={triggerPopoverProps}
                autoComplete="off"
            />
            <Popover
                open={isOpen && !!popoverProps.ref}
                size="fitContent"
                position={position || (isRtl ? "bottom-right" : "bottom-left")}
                fallbackPlacements={PANEL_FALLBACK_PLACEMENTS}
                margin={-triggerHeight}
                withArrow={false}
                withFocusManagement
                setProps={setPopoverProps}
                onClose={popoverCloseHandler}
            >
                <PopoverBody withPadding={false} withScrollbar={false}>
                    <div
                        className={classNames("advancedSearch__panel", {
                            [`advancedSearch__panel_size_${size}`]: !isMobile,
                            advancedSearch__panel_mobile: isMobile
                        })}
                        ref={setPanelElement}
                    >
                        {showFiltersView ? (
                            <>
                                <div className="advancedSearch__header">
                                    <Button
                                        ref={backButtonRef}
                                        Icon={isRtl ? ChevronRight : ChevronLeft}
                                        appearance="secondary"
                                        layout="text"
                                        aria-label={backAriaLabel}
                                        onClick={() => setIsFiltersViewOpen(false)}
                                        onKeyDown={firstControlKeyDownHandler}
                                    />
                                    <span className="advancedSearch__filtersTitle ellipsis-text">{filterText}</span>
                                    <Button layout="text" onClick={filtersApplyHandler}>
                                        {applyText}
                                    </Button>
                                </div>
                                <div className="advancedSearch__filters">
                                    {filtersRenderer(draftFilterValues, setDraftFilterValues)}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="advancedSearch__header">
                                    <TextField
                                        ref={searchFieldRef}
                                        className="advancedSearch__field"
                                        size={fieldSize}
                                        value={searchValue}
                                        placeholder={placeholder}
                                        IconBefore={Magnifier}
                                        inputMode="search"
                                        autoComplete="off"
                                        clearable
                                        onChange={(event: ChangeEvent<HTMLInputElement>) =>
                                            searchChangeHandler(event.target.value)
                                        }
                                        onClear={() => searchChangeHandler("")}
                                        onKeyDown={firstControlKeyDownHandler}
                                    />
                                    {isMobile && cancelText && (
                                        <Button layout="text" onClick={() => openChangeHandler(false)}>
                                            {cancelText}
                                        </Button>
                                    )}
                                </div>
                                <div className="advancedSearch__content">
                                    <div className="advancedSearch__main">
                                        {((hasItems && sectionTitle) || hasFilterButton) && (
                                            <div className="advancedSearch__section">
                                                <span className="advancedSearch__sectionTitle">
                                                    {hasItems && (
                                                        <span className="advancedSearch__sectionText ellipsis-text">
                                                            {sectionTitle}
                                                        </span>
                                                    )}
                                                    {hasItems && isResultsView && totalCount !== undefined && (
                                                        <span className="advancedSearch__count">{totalCount}</span>
                                                    )}
                                                </span>
                                                {hasFilterButton &&
                                                    (hasAppliedFilters ? <Badge>{filterButton}</Badge> : filterButton)}
                                            </div>
                                        )}
                                        <div className="advancedSearch__results">{resultsRenderer()}</div>
                                        {showMore && hasItems && (
                                            <div className="advancedSearch__footer">
                                                <Button
                                                    appearance="secondary"
                                                    layout="text"
                                                    size="small"
                                                    onClick={onShowMore}
                                                >
                                                    {showMoreText}
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    {hasSideFilters && (
                                        <div className="advancedSearch__filters advancedSearch__filters_side">
                                            {filtersRenderer(appliedFilterValues, filterValuesChangeHandler)}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </PopoverBody>
            </Popover>
        </div>
    );
};

export { IAdvancedSearchProps, AdvancedSearch as default };
