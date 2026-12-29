import React, { FC, Fragment, RefObject, useLayoutEffect, useRef, useState } from "react";
import classNames from "classnames";

import { Plus, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import Scrollbar from "@components/atoms/Scrollbar";
import Spreadsheet from "@components/atoms/Spreadsheet";
import Text from "@components/atoms/Text";
import { IMenuItemProps } from "@components/molecules/Menu";
import NavigationItem from "@components/molecules/Navigation/NavigationItem";

import { INavigationCreateData, INavigationData, INavigationProps } from "../Navigation";

// Styles
import "./NavigationMobile.scss";

const getChildActivePathIndex = (activePathIndex: number[] | null | undefined, index: number): number[] | null => {
    if (activePathIndex && index === activePathIndex[0]) {
        return activePathIndex.slice(1);
    }
    return null;
};

interface INavigationMobileProps {
    /**
     * Controls whether the mobile navigation menu is open.
     */
    open: boolean;
    /**
     * Callback when the mobile navigation menu should close.
     */
    onClose: () => void;
    /**
     * Array of navigation items data to display in the menu.
     */
    navigationData: INavigationData[];
    /**
     * Data for items shown in the create/add menu at the bottom.
     */
    navigationCreateData?: INavigationCreateData[];
    /**
     * Called when a navigation item is clicked.
     */
    onClick?: (path: string) => void;
    /**
     * Called when a create menu item is clicked.
     */
    onNavigationCreateDataClick?: (item: INavigationCreateData) => void;
    /**
     * Custom render function for navigation links.
     */
    render?: INavigationProps["render"];
    /**
     * Array of indices representing the path to the currently active item.
     */
    activePathIndex: number[] | null;
    /**
     * Text for the create button. If not provided, only the icon will be shown.
     */
    createButtonText?: string;
    /**
     * Title shown in the header, next to the close button.
     */
    mobileTitle?: string;
}

const isActiveItem = (activePathIndex: number[] | null | undefined, index: number): boolean =>
    activePathIndex?.length === 1 && index === activePathIndex[0];

interface INavMenuContentMobileProps {
    data?: INavigationData | null;
    depth?: number;
    createClickHandler: (hasChildren: boolean) => (path: string) => void;
    activePathIndex?: number[] | null;
    render?: INavigationProps["render"];
    activeItemRef: RefObject<HTMLDivElement>;
}

const NavMenuContentMobile: FC<INavMenuContentMobileProps> = ({
    data,
    depth = 0,
    createClickHandler,
    activePathIndex,
    render,
    activeItemRef
}) => {
    if (!data?.children) return null;
    return data.children.map((item, index) => {
        const itemKey = `${item.title}-${item.path}`;
        const hasChildren = !!(item.children && item.children.length > 0);
        return (
            <Fragment key={itemKey}>
                <NavigationItem
                    title={item.title}
                    path={item.path}
                    depth={depth}
                    Icon={item.Icon}
                    onClick={createClickHandler(hasChildren)}
                    disabled={item.disabled}
                    selected={index === activePathIndex?.[0]}
                    render={render}
                    itemRef={isActiveItem(activePathIndex, index) ? activeItemRef : undefined}
                >
                    {hasChildren && (
                        <NavMenuContentMobile
                            data={item}
                            depth={depth + 1}
                            createClickHandler={createClickHandler}
                            activePathIndex={getChildActivePathIndex(activePathIndex, index)}
                            render={render}
                            activeItemRef={activeItemRef}
                        />
                    )}
                </NavigationItem>
            </Fragment>
        );
    });
};

const NavigationMobile: FC<INavigationMobileProps> = ({
    open,
    onClose,
    navigationData,
    navigationCreateData,
    onClick,
    onNavigationCreateDataClick,
    render,
    activePathIndex,
    createButtonText,
    mobileTitle
}) => {
    const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
    const [scrollToTop, setScrollToTop] = useState<number | undefined>(undefined);
    const selectedItemRef = useRef<HTMLDivElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);

    const handleCreateMenuOpen = () => setIsCreateMenuOpen(true);
    const handleCreateMenuClose = () => setIsCreateMenuOpen(false);

    // Close both main navigation and create menu
    const handleMainClose = () => {
        // If create menu is open, don't close the main navigation
        // (clicks inside create menu trigger this, but we only want to close create menu)
        if (isCreateMenuOpen) {
            return;
        }
        onClose();
    };

    // Force close everything (used by X button and item selection)
    const handleForceClose = () => {
        setIsCreateMenuOpen(false);
        onClose();
    };

    // Handler for items - only close if item has no children (leaf item)
    const createItemClickHandler = (hasChildren: boolean) => (path?: string) => {
        if (path && onClick) {
            onClick(path);
        }
        // Only close navigation when clicking leaf items (no children)
        if (!hasChildren) {
            handleForceClose();
        }
    };

    const onCreateItemClick = (item: INavigationCreateData) => {
        onNavigationCreateDataClick?.(item);
        handleForceClose();
    };

    // Auto-scroll to selected item when menu opens
    useLayoutEffect(() => {
        if (!open || !activePathIndex || activePathIndex.length === 0 || !selectedItemRef.current) {
            // Reset scroll position when menu closes
            setScrollToTop(undefined);
            return undefined;
        }

        // Use requestAnimationFrame to ensure DOM is fully rendered
        const frameId = requestAnimationFrame(() => {
            const selectedElement = selectedItemRef.current;
            const scrollContainer = contentRef.current;
            if (selectedElement && scrollContainer) {
                // Calculate scroll position to center the item
                const scrollPosition =
                    selectedElement.offsetTop - scrollContainer.clientHeight / 2 + selectedElement.offsetHeight / 2;
                setScrollToTop(Math.max(0, scrollPosition));
            }
        });

        return () => cancelAnimationFrame(frameId);
    }, [open, activePathIndex]);

    const hasCreateData = navigationCreateData && navigationCreateData.length > 0;

    return (
        <>
            <Spreadsheet open={open} onClose={handleMainClose} inset={false} className="navigationMobile">
                <div className="navigationMobile__container">
                    <div className="navigationMobile__header">
                        {mobileTitle && (
                            <Text
                                as="h3"
                                variant="bodyMediumSemibold"
                                className="navigationMobile__title ellipsis-text"
                            >
                                {mobileTitle}
                            </Text>
                        )}
                        <Button
                            Icon={X}
                            size="medium"
                            appearance="secondary"
                            layout="text"
                            onClick={handleForceClose}
                            aria-label="Close navigation"
                        />
                    </div>

                    <div className="navigationMobile__content" ref={contentRef}>
                        <Scrollbar
                            className="navigationMobile__scrollbar"
                            scrollToTop={scrollToTop}
                            scrollBehaviorSmooth
                        >
                            <div className="navigationMobile__list">
                                {navigationData.map((item, index) => {
                                    const hasChildren = !!(item.children && item.children.length > 0);
                                    const isSelected = index === activePathIndex?.[0];
                                    return (
                                        <Fragment key={`mobile-nav-${item.title}-${item.path || index}`}>
                                            <div className="navigationMobile__itemWrapper">
                                                <NavigationItem
                                                    title={item.title}
                                                    path={item.path}
                                                    depth={0}
                                                    Icon={item.Icon}
                                                    onClick={createItemClickHandler(hasChildren)}
                                                    disabled={item.disabled}
                                                    selected={isSelected}
                                                    render={render}
                                                    itemRef={
                                                        isActiveItem(activePathIndex, index)
                                                            ? selectedItemRef
                                                            : undefined
                                                    }
                                                >
                                                    {hasChildren && (
                                                        <NavMenuContentMobile
                                                            data={item}
                                                            depth={1}
                                                            createClickHandler={createItemClickHandler}
                                                            activePathIndex={getChildActivePathIndex(
                                                                activePathIndex,
                                                                index
                                                            )}
                                                            render={render}
                                                            activeItemRef={selectedItemRef}
                                                        />
                                                    )}
                                                </NavigationItem>
                                            </div>
                                        </Fragment>
                                    );
                                })}
                            </div>
                        </Scrollbar>
                    </div>

                    {hasCreateData && (
                        <div className="navigationMobile__footer">
                            <Button
                                Icon={Plus}
                                iconPosition={createButtonText ? "before" : undefined}
                                size="large"
                                appearance="secondary"
                                fullWidth
                                onClick={handleCreateMenuOpen}
                            >
                                {createButtonText}
                            </Button>
                        </div>
                    )}
                </div>
            </Spreadsheet>

            {hasCreateData && (
                <Spreadsheet
                    open={isCreateMenuOpen}
                    onClose={handleCreateMenuClose}
                    inset={false}
                    className="navigationMobile navigationMobile_create"
                >
                    <div className="navigationMobile__container navigationMobile__container_create">
                        <div className="navigationMobile__header">
                            <Button
                                Icon={X}
                                size="medium"
                                appearance="secondary"
                                layout="text"
                                onClick={handleCreateMenuClose}
                                aria-label="Close create menu"
                            />
                        </div>

                        <div className="navigationMobile__content">
                            <Scrollbar className="navigationMobile__scrollbar">
                                <div className="navigationMobile__list navigationMobile__list_create">
                                    {navigationCreateData?.map((props: IMenuItemProps, index) => {
                                        const { title, IconBefore, IconAfter, danger, disabled, id } = props;
                                        return (
                                            <button
                                                key={`create-mobile-${title}-${id || index}`}
                                                type="button"
                                                className={classNames("navigationMobile__createItem", {
                                                    navigationMobile__createItem_danger: danger,
                                                    navigationMobile__createItem_disabled: disabled
                                                })}
                                                onClick={() => onCreateItemClick(props)}
                                                disabled={disabled}
                                            >
                                                {IconBefore && (
                                                    <IconBefore
                                                        className="navigationMobile__createItemIcon"
                                                        size={20}
                                                    />
                                                )}
                                                {title && (
                                                    <Text as="span" variant="bodyMediumMedium">
                                                        {title}
                                                    </Text>
                                                )}
                                                {IconAfter && (
                                                    <IconAfter
                                                        className="navigationMobile__createItemIcon navigationMobile__createItemIcon_after"
                                                        size={20}
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </Scrollbar>
                        </div>
                    </div>
                </Spreadsheet>
            )}
        </>
    );
};

export { INavigationMobileProps, NavigationMobile as default };
