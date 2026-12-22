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
import Scrollbar from "@components/atoms/Scrollbar";
import Empty from "@components/molecules/Empty";
import TextField from "@components/molecules/TextField";
import { ITextFieldRef } from "@components/molecules/TextField/TextField";
import { GeneUIDesignSystemContext } from "@components/providers/GeneUIProvider";

// Hooks
import useDebouncedCallback from "@hooks/useDebounceCallback";

import AdvancedSearchFilter from "./AdvancedSearchFilter/AdvancedSearchFilter";
import AdvancedSearchItem from "./AdvancedSearchItem/AdvancedSearchItem";
// Constants
import { DEFAULT_DEBOUNCE_TIME } from "./constants";
// Types
import { AdvancedSearchFilterValues, AdvancedSearchSize, IAdvancedSearchFilter, IAdvancedSearchItem } from "./types";

// Styles
import "./AdvancedSearch.scss";

interface IAdvancedSearchProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Size of the search panel. On mobile devices the panel always opens as a bottom sheet.<br>
     * `xLarge` — the filters are shown next to the results.<br>
     * `medium` — the filters are opened by the filter button, in place of the results.<br>
     * Possible values: `xLarge | medium`
     * @default "xLarge"
     */
    size?: AdvancedSearchSize;
    /**
     * Side of the search field the panel is aligned to. By default it follows the document direction.<br>
     * Possible values: `bottom-left | bottom-right`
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
     * The search text. Provide it together with `onChange` to control the search field.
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
     * Accessible name of the search field. The closed field has no visible label, so screen readers rely on it.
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
    hasMore?: boolean;
    /**
     * Text of the "show more" buttons, of the items and of the filters.
     */
    showMoreText?: string;
    /**
     * Filters of the search results, each one a titled group of checkbox options. They are shown with the search
     * results only. Filtering is up to the consumer.
     */
    filters?: IAdvancedSearchFilter[];
    /**
     * Selected option values by filter `id`. Provide it together with `onFilterChange` to control the filters.
     */
    filterValues?: AdvancedSearchFilterValues;
    /**
     * Initially selected option values by filter `id`. Only for uncontrolled filters; otherwise use `filterValues`.
     */
    defaultFilterValues?: AdvancedSearchFilterValues;
    /**
     * Text of the filter button and title of the filters view. Used when the filters are not shown next to the results.
     */
    filterText?: string;
    /**
     * Text of the button that applies the selection made in the filters view.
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
     * is cleared. Use it to request the results.
     */
    onSearch?: (value: string) => void;
    /**
     * Callback fired when the panel opens or closes.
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
    size = "xLarge",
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
    hasMore,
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

    const typedValueRef = useRef(searchValue);
    const [searchedValue, setSearchedValue] = useState(searchValue);
    const [draftFilterValues, setDraftFilterValues] = useState(appliedFilterValues);
    const [isFiltersViewOpen, setIsFiltersViewOpen] = useState(false);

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
        (appliedFilterValues[id] || []).some((selectedValue) =>
            options.some((option) => option.value === selectedValue)
        )
    );
    const visibleItems = isResultsView ? items : recentItems;
    const hasItems = !loading && !!visibleItems.length;
    const sectionTitle = isResultsView ? resultTitle : recentTitle;

    const { debouncedCallback: debouncedSearch, clearDebounce } = useDebouncedCallback((text) => {
        setSearchedValue(text as string);
        onSearchRef.current?.(text as string);
    }, debounceTime);

    useEffect(() => clearDebounce, []);

    useLayoutEffect(() => {
        if (value === undefined || value === typedValueRef.current) return;

        clearDebounce();
        typedValueRef.current = value;
        setSearchedValue(value);
    }, [value]);

    useLayoutEffect(() => {
        if (isOpen) {
            setTriggerHeight(triggerRef.current?.offsetHeight ?? 0);
            return;
        }

        setIsFiltersViewOpen(false);
        if (!disabled || !(open ?? internalOpen)) return;

        if (open === undefined) setInternalOpen(false);
        onOpenChange?.(false);
    }, [isOpen, fieldSize]);

    useLayoutEffect(() => {
        if (!hasFilterButton) setIsFiltersViewOpen(false);
    }, [hasFilterButton]);

    const openChangeHandler = (nextOpen: boolean) => {
        if (disabled || nextOpen === isOpen) return;

        if (open === undefined) setInternalOpen(nextOpen);
        onOpenChange?.(nextOpen);
    };

    const focusTrigger = () => triggerRef.current?.focus();

    const focusPanelControl = () => {
        const control = showFiltersView ? backButtonRef.current : searchFieldRef.current?.getInputRef();
        control?.focus({ preventScroll: true });
    };

    useEffect(() => {
        if (panelElement) focusPanelControl();
    }, [panelElement, showFiltersView]);

    const popoverCloseHandler: IPopoverProps["onClose"] = (_, reason) => {
        openChangeHandler(false);
        if (reason === "escape-key") focusTrigger();
    };

    const cancelHandler = () => {
        openChangeHandler(false);
        focusTrigger();
    };

    const searchChangeHandler = (text: string) => {
        typedValueRef.current = text;
        if (value === undefined) setInternalValue(text);
        onChange?.(text);

        if (text) {
            debouncedSearch(text);
            return;
        }

        clearDebounce();
        setSearchedValue(text);
        onSearchRef.current?.(text);
    };

    const triggerKeyDownHandler = (event: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;

        const isTyping =
            event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey;
        if (!isTyping && !["Enter", " ", "ArrowDown"].includes(event.key)) return;

        event.preventDefault();
        if (isTyping) searchChangeHandler(searchValue + event.key);
        if (isOpen) focusPanelControl();
        openChangeHandler(true);
    };

    const filterValuesChangeHandler = (nextFilterValues: AdvancedSearchFilterValues) => {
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
                values={currentValues[filter.id] || []}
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
            <Scrollbar>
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
                open={isOpen}
                size="fitContent"
                position={position || (isRtl ? "bottom-right" : "bottom-left")}
                margin={-triggerHeight}
                withArrow={false}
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
                                    />
                                    {isMobile && cancelText && (
                                        <Button layout="text" onClick={cancelHandler}>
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
                                        {hasMore && hasItems && (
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
