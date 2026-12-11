import React, {
    Children,
    cloneElement,
    FC,
    Fragment,
    isValidElement,
    JSX,
    ReactElement,
    ReactNode,
    Ref,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    version as reactVersion
} from "react";
import { flip, offset, shift } from "@floating-ui/core";
import {
    arrow,
    autoUpdate,
    FloatingPortal,
    platform,
    useFloating,
    useHover,
    useInteractions,
    useMergeRefs
} from "@floating-ui/react";
import { Placement } from "@floating-ui/utils";

// Components
import { IconProps } from "@geneui/icons";

import { GeneUIDesignSystemContext } from "../../providers/GeneUIProvider";

// Styles
import "./Tooltip.scss";

const positions: Placement[] = [
    "top",
    "right",
    "bottom",
    "left",
    "top-start",
    "top-end",
    "right-start",
    "right-end",
    "bottom-start",
    "bottom-end",
    "left-start",
    "left-end"
];

const correctPosition = {
    "bottom-center": "bottom",
    "bottom-left": "bottom-start",
    "bottom-right": "bottom-end",
    "left-bottom": "left-end",
    "left-center": "left",
    "left-top": "left-start",
    "right-bottom": "right-end",
    "right-center": "right",
    "right-top": "right-start",
    "top-center": "top",
    "top-left": "top-start",
    "top-right": "top-end"
} as const;

interface ITooltipProps {
    /**
     * Main content for the component.
     */
    text?: string;
    /**
     * If `true` the  component will be visible without any action.
     */
    alwaysShow?: boolean;
    /**
     * Will display the component in the specified location.
     */
    customPosition?: {
        left?: number;
        top?: number;
    };
    /**
     * The element the tooltip is anchored to: the first child, Fragments included.<br>
     * The tooltip is positioned against the root DOM element the child renders.
     */
    children: JSX.Element | JSX.Element[];
    /**
     * Positions where will be displayed the Tooltip relates the child component.<br>
     * Possible values: `top | right | bottom | left`
     */
    position?: keyof typeof correctPosition;
    /**
     * Tooltip padding related to the target element
     */
    padding?: number;
    /**
     * In case of `false` value, the children component will rendered without Tooltip.
     */
    isVisible?: boolean;
    /**
     * Available style varieties of Empty atom to display <br/>
     * Possible values: `inverse | default`
     */
    appearance?: "inverse" | "default";
    /**
     * The `Icon` prop accepts a JSX element that will be displayed as an tooltip.
     */
    Icon?: FC<IconProps>;
}

const arrowPositions = {
    "top-start": "left",
    "top-end": "right",
    "bottom-end": "right",
    "bottom-start": "left"
} as Record<string, string>;

const staticSides = {
    top: "bottom",
    right: "left",
    bottom: "top",
    left: "right"
};

type ElementWithRef = ReactElement<{ children?: ReactNode; ref?: Ref<Element> }> & { ref?: Ref<Element> };

const FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
const MEMO_TYPE = Symbol.for("react.memo");

/** React 19 passes `ref` as a regular prop and warns when `element.ref` is read. */
const isRefAProp = parseInt(reactVersion, 10) >= 19;

/**
 * Whether an element of this type attaches a `ref` to its DOM node: a DOM element or a `forwardRef` component (also
 * wrapped in `memo`). Other components get the tooltip through a hidden anchor, see `Tooltip`.
 * Reads `$$typeof` of the type, not of the element: element symbols differ between React versions, type symbols don't.
 */
const canHoldRef = (type: unknown): boolean => {
    if (typeof type === "string") return true;

    if (typeof type === "object" && type !== null) {
        const { $$typeof, type: innerType } = type as { $$typeof?: symbol; type?: unknown };
        if ($$typeof === FORWARD_REF_TYPE) return true;
        if ($$typeof === MEMO_TYPE) return canHoldRef(innerType);
    }

    return false;
};

const getElementRef = (element: ElementWithRef) => (isRefAProp ? element.props.ref : element.ref);

/**
 * Returns the element the tooltip is anchored to: the first valid child, looking inside Fragments.
 * Nested `Tooltip`s are skipped: they handle their own reference.
 */
const findReferenceElement = (children: ReactNode, tooltipType: FC<ITooltipProps>): ElementWithRef | null => {
    let found: ElementWithRef | null = null;

    Children.forEach(children, (child) => {
        if (found || !isValidElement(child) || child.type === tooltipType) return;

        const element = child as ElementWithRef;
        found = element.type === Fragment ? findReferenceElement(element.props.children, tooltipType) : element;
    });

    return found;
};

/** Returns `children` with `referenceElement` replaced by `cloneReference(referenceElement)`, keeping Fragments. */
const replaceReferenceElement = (
    children: ReactNode,
    referenceElement: ElementWithRef,
    cloneReference: (element: ElementWithRef) => JSX.Element
): ReactNode =>
    Children.map(children, (child) => {
        if (child === referenceElement) return cloneReference(referenceElement);

        if (isValidElement(child) && child.type === Fragment) {
            const fragment = child as ElementWithRef;
            return cloneElement(
                fragment,
                undefined,
                replaceReferenceElement(fragment.props.children, referenceElement, cloneReference)
            );
        }

        return child;
    });

/**
A tooltip is a small, elevated surface that appears to provide contextual information when a user hovers over or focuses on a UI element.
Tooltips should be used to offer helpful plaintext information, not to communicate system feedback. Use a popover instead if you need to deliver structured information or enable interactions.
*/
const Tooltip: FC<ITooltipProps> = ({
    children,
    position = "top-right",
    text,
    customPosition,
    alwaysShow,
    padding = 10,
    isVisible = true,
    appearance = "default",
    Icon
}) => {
    const { geneUIProviderRef } = useContext(GeneUIDesignSystemContext);
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const arrowRef = useRef<HTMLDivElement | null>(null);

    const { refs, floatingStyles, context, middlewareData, placement } = useFloating({
        open: alwaysShow || isPopoverOpen,
        placement: correctPosition[position],
        onOpenChange: setIsPopoverOpen,
        platform: {
            ...platform,
            isRTL: () => false
        },
        middleware: [
            offset(padding),
            flip({
                fallbackAxisSideDirection: "none",
                fallbackPlacements: positions,
                mainAxis: true
            }),
            arrow({ element: arrowRef }),
            shift(),
            {
                name: "getCustomPosition",
                fn: () =>
                    customPosition
                        ? {
                              x: customPosition?.left,
                              y: customPosition?.top
                          }
                        : {}
            }
        ],
        whileElementsMounted: autoUpdate
    });

    const hover = useHover(context);

    const { getReferenceProps, getFloatingProps } = useInteractions([hover]);

    const referenceElement = findReferenceElement(children, Tooltip);
    const isReferenceRefable = !!referenceElement && canHoldRef(referenceElement.type);
    const referenceRef = useMergeRefs([
        isReferenceRefable && referenceElement ? getElementRef(referenceElement) : undefined,
        refs.setReference
    ]);

    // A component that doesn't forward its ref (a plain function or class component) can't give us its DOM node.
    // A hidden span is rendered right before it instead, and its next sibling, the component's root, is the reference.
    const anchorRef = useRef<HTMLSpanElement | null>(null);
    const usesAnchor = !!referenceElement && !isReferenceRefable;

    useLayoutEffect(() => {
        if (!usesAnchor) return;

        const anchoredElement = anchorRef.current?.nextElementSibling ?? null;
        if (anchoredElement !== refs.domReference.current) {
            refs.setReference(anchoredElement);
        }
    });

    if (!referenceElement) {
        return children;
    }

    const component = replaceReferenceElement(children, referenceElement, (element) => {
        const reference = cloneElement(element, {
            ...getReferenceProps(element.props),
            ...(isReferenceRefable && { ref: referenceRef })
        });

        return usesAnchor ? (
            <>
                <span hidden ref={anchorRef} />
                {reference}
            </>
        ) : (
            reference
        );
    });

    const [currentDirection] = placement.split("-") as [keyof typeof staticSides];

    const staticSide = staticSides[currentDirection];

    const middlewareArrowData = middlewareData.arrow;

    const offsetFromEdge = 8;

    const arrowPosition = arrowPositions[placement];
    const getCorrectPosition = arrowPosition
        ? { [arrowPosition]: offsetFromEdge }
        : { insetInlineStart: middlewareArrowData?.x };

    let arrowRegardingPosition = 0;
    if (arrowRef.current?.offsetWidth) {
        if (staticSide.match("top")) {
            arrowRegardingPosition = -arrowRef.current.offsetHeight;
        } else if (staticSide === "bottom") {
            arrowRegardingPosition = -arrowRef.current.offsetWidth + 8;
        } else {
            arrowRegardingPosition = -arrowRef.current.offsetWidth + 4;
        }
    }
    return (
        <>
            {component}
            {isVisible && (alwaysShow || isPopoverOpen) && (
                <FloatingPortal root={geneUIProviderRef.current}>
                    <div
                        className={`tooltip tooltip_color_${appearance}  tooltip_position_${currentDirection}`}
                        ref={refs.setFloating}
                        style={floatingStyles}
                        {...getFloatingProps()}
                    >
                        <div
                            className="tooltip__arrow"
                            ref={arrowRef}
                            style={{
                                ...getCorrectPosition,
                                top: middlewareArrowData?.y,
                                [staticSide!]: arrowRef.current ? `${arrowRegardingPosition}px` : 0
                            }}
                        >
                            <svg
                                width="12"
                                height="4"
                                viewBox="0 0 12 4"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path className="tooltip__arrowPath" d="M6 4L0 0L12 0L6 4Z" />
                            </svg>
                        </div>

                        <div className="tooltip__textWrapper">
                            <p className="tooltip__text">{text}</p>
                        </div>

                        {Icon && <Icon size={16} className="tooltip__icon" />}
                    </div>
                </FloatingPortal>
            )}
        </>
    );
};

export { ITooltipProps, Tooltip as default };
