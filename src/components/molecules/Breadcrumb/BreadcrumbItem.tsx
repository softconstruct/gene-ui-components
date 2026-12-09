import React, { cloneElement, FC, isValidElement, MouseEvent, ReactElement, useContext } from "react";
import classNames from "classnames";

import { FolderOpen, IconProps, LineSlash } from "@geneui/icons";

// Component
import Text from "@components/atoms/Text";
import Tooltip from "@components/molecules/Tooltip";

import { BreadcrumbContext, IBreadcrumbClickHandler, IBreadcrumbRender } from "./Breadcrumb";
import { BREADCRUMB_ICON_SIZE, BREADCRUMB_SEPARATOR_SIZE } from "./Breadcrumb.constants";

interface IBreadcrumbItemProps {
    /**
     * Text label displayed for this breadcrumb segment.
     */
    title: string;
    /**
     * Navigation target of this breadcrumb segment.<br />
     * An item with `path` is rendered as a link (`<a href>`, or the element returned by `render`).
     * An item without `path` is plain text and is not clickable: use it for a level that has no page of its own
     * (e.g. a "Reports" menu group). In the overflow menu such an item is disabled.
     */
    path?: string;
    /**
     * Optional icon component rendered before the title.
     */
    Icon?: FC<IconProps>;
}

type LinkElement = ReactElement<{ className?: string; onClick?: (event: MouseEvent<HTMLElement>) => void }>;

/**
 * Builds the link element of an item that has a `path`: the element returned by `render`, or a plain `<a href>`.
 * The element's own `onClick` is kept and called before the breadcrumb `onClick`.
 */
export const createBreadcrumbLink = (
    item: IBreadcrumbItemProps & { path: string },
    render?: IBreadcrumbRender,
    onClick?: IBreadcrumbClickHandler
): LinkElement => {
    const { path, title, Icon } = item;
    const customElement = render?.({ path, title, isActive: false, Icon });
    const element: LinkElement = isValidElement(customElement) ? (
        (customElement as LinkElement)
    ) : (
        // The link content (icon, title) is set by the caller with `cloneElement`
        // eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label
        <a href={path} />
    );
    const { onClick: elementOnClick } = element.props;

    return cloneElement(element, {
        onClick: (event: MouseEvent<HTMLElement>) => {
            elementOnClick?.(event);
            onClick?.(item, event);
        }
    });
};

const BreadcrumbItem: FC<IBreadcrumbItemProps> = ({ path, title, Icon }) => {
    const { iconOnly, isLastItem, render, onClick } = useContext(BreadcrumbContext);

    const renderIcon = () => {
        if (Icon) {
            return <Icon size={BREADCRUMB_ICON_SIZE} />;
        }
        if (iconOnly) {
            return <FolderOpen size={BREADCRUMB_ICON_SIZE} />;
        }
        return null;
    };

    const itemContent = (
        <>
            {renderIcon()}
            {title && !iconOnly && (
                <Text as="span" variant="labelMediumSemibold" className="breadcrumb__title">
                    {title}
                </Text>
            )}
        </>
    );

    const modifierClasses = {
        breadcrumb__link_iconBefore: !!Icon && !iconOnly,
        breadcrumb__link_iconOnly: iconOnly
    };

    const interactiveElement = (() => {
        if (isLastItem) {
            return (
                <span
                    className={classNames("breadcrumb__link breadcrumb__link_active", modifierClasses)}
                    aria-current="page"
                >
                    {itemContent}
                </span>
            );
        }

        if (!path) {
            return (
                <span className={classNames("breadcrumb__link breadcrumb__link_static", modifierClasses)}>
                    {itemContent}
                </span>
            );
        }

        const linkElement = createBreadcrumbLink({ path, title, Icon }, render, onClick);

        return cloneElement(
            linkElement,
            { className: classNames("breadcrumb__link", modifierClasses, linkElement.props.className) },
            itemContent
        );
    })();

    return (
        <li className="breadcrumb__item">
            <Tooltip text={title} isVisible={iconOnly && !!title}>
                {interactiveElement}
            </Tooltip>

            {!isLastItem && <LineSlash size={BREADCRUMB_SEPARATOR_SIZE} />}
        </li>
    );
};

export { IBreadcrumbItemProps, BreadcrumbItem as default };
