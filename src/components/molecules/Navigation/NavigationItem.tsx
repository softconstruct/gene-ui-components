import React, {
    cloneElement,
    FC,
    isValidElement,
    ReactNode,
    Ref,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";
import classNames from "classnames";

import { ChevronRight, IconProps } from "@geneui/icons";

// Components
import Text from "@components/atoms/Text";
import Tooltip from "@components/molecules/Tooltip";
import { GeneUIDesignSystemContext } from "@components/providers/GeneUIProvider";

// Hooks
import useEllipsisDetection from "@hooks/useEllipsisDetection";

import { INavigationProps } from "../Navigation";

interface INavigationItemProps {
    title: string;
    children?: ReactNode;
    onClick?: (path: string) => void;
    disabled?: boolean;
    selected?: boolean;
    depth: number;
    Icon?: FC<IconProps>;
    path?: string;
    render?: INavigationProps["render"];
    itemRef?: Ref<HTMLDivElement>;
}

const NavigationItem: FC<INavigationItemProps> = ({
    title,
    children,
    onClick,
    disabled,
    selected,
    depth,
    Icon,
    path,
    render,
    itemRef
}) => {
    const [isNavItemOpen, setIsNavItemOpen] = useState(!!selected);
    const { breakpoint } = useContext(GeneUIDesignSystemContext);
    const isMobileBreakpoint = breakpoint?.isMobileBreakpoint;
    const textRef = useRef<HTMLHeadingElement | null>(null);
    const isTruncated: boolean = useEllipsisDetection(textRef, [title]);
    const isRTL = typeof document !== "undefined" && document.dir === "rtl";
    const onClickHandler = () => {
        if (onClick && path) {
            onClick(path);
        }
        setIsNavItemOpen((prev) => !prev);
    };

    useEffect(() => {
        if (!selected) return;
        setIsNavItemOpen(selected);
    }, [title, selected]);

    const itemContent = (
        <>
            {Icon && <Icon className="navigationItem__icon" size={20} />}
            <Tooltip text={title} isVisible={isTruncated}>
                <Text
                    as="span"
                    variant="labelMediumMedium"
                    className="navigationItem__title ellipsis-text"
                    ref={textRef}
                >
                    {title}
                </Text>
            </Tooltip>
            {children && (
                <ChevronRight
                    className={classNames("navigationItem__chevron", {
                        navigationItem__chevron_rtl: isRTL,
                        navigationItem__chevron_open: isNavItemOpen
                    })}
                    size={20}
                />
            )}
        </>
    );

    const propsToApply = {
        "aria-expanded": children ? isNavItemOpen : undefined,
        "aria-disabled": disabled || undefined,
        disabled,
        ...(disabled && { tabIndex: -1 }),
        className: classNames(
            "navigationItem__button",
            `navigationItem__button_shift_${depth}`,
            `navigationItem__button_device_${isMobileBreakpoint ? "mobile" : "desktop"}`,
            {
                navigationItem__button_disabled: disabled,
                navigationItem__button_selected: selected,
                navigationItem__button_pointer_none: selected && !children,
                navigationItem__button_selected_noChildren: !children && selected,
                navigationItem__button_render: render && path
            }
        ),
        onClick: onClickHandler
    };

    const linkData = { path, title, isActive: selected, hasChildren: !!children, isDisabled: disabled };

    const interactiveElement = (() => {
        if (render && path) {
            const renderedElement = render(linkData);
            if (isValidElement(renderedElement)) {
                return cloneElement(renderedElement, { ...propsToApply }, itemContent);
            }
        }
        return (
            <button type="button" {...propsToApply}>
                {itemContent}
            </button>
        );
    })();

    return (
        <div className="navigationItem" ref={itemRef}>
            {interactiveElement}
            {isNavItemOpen && children}
        </div>
    );
};

export { INavigationItemProps, NavigationItem as default };
