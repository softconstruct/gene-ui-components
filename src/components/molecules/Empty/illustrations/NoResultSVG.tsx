import React, { FC } from "react";

const NoResultSVG: FC<{ id: string; className: string }> = ({ id, className }) => (
    <svg className={className} viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="29" width="140" height="140" rx="70" className="emptyIllustration__neutral" />
        <g filter={`url(#${id}-shadow0)`}>
            <rect
                x="17"
                y="70"
                width="110"
                height="34"
                rx="4"
                className="emptyIllustration__surface"
                shapeRendering="crispEdges"
            />
            <path
                d="M25 80C25 78.8954 25.8954 78 27 78H47C48.1046 78 49 78.8954 49 80C49 81.1046 48.1046 82 47 82H27C25.8954 82 25 81.1046 25 80Z"
                className="emptyIllustration__accent"
            />
            <path
                d="M25 88C25 86.8954 25.8954 86 27 86H117C118.105 86 119 86.8954 119 88C119 89.1046 118.105 90 117 90H27C25.8954 90 25 89.1046 25 88Z"
                className="emptyIllustration__brandSubtle"
            />
            <path
                d="M25 94C25 92.8954 25.8954 92 27 92H103C104.105 92 105 92.8954 105 94C105 95.1046 104.105 96 103 96H27C25.8954 96 25 95.1046 25 94Z"
                className="emptyIllustration__brandSubtle"
            />
        </g>
        <rect x="111" y="88" width="24" height="24" rx="12" className="emptyIllustration__brand" />
        <path
            d="M128.854 105.152L125.595 101.892C126.378 100.929 126.76 99.7032 126.665 98.4665C126.569 97.2297 126.002 96.0769 125.081 95.246C124.16 94.4152 122.955 93.9697 121.715 94.0016C120.475 94.0335 119.295 94.5403 118.417 95.4175C117.54 96.2946 117.034 97.475 117.002 98.7151C116.97 99.9551 117.415 101.16 118.246 102.081C119.077 103.002 120.23 103.569 121.467 103.665C122.703 103.76 123.93 103.377 124.892 102.595L128.151 105.854C128.198 105.901 128.252 105.937 128.313 105.962C128.373 105.987 128.438 106 128.503 106C128.568 106 128.633 105.987 128.693 105.962C128.753 105.937 128.808 105.901 128.854 105.854C128.901 105.808 128.937 105.753 128.962 105.693C128.987 105.633 129 105.568 129 105.503C129 105.438 128.987 105.373 128.962 105.313C128.937 105.252 128.901 105.198 128.854 105.152ZM118.013 98.8481C118.013 98.0895 118.238 97.3479 118.659 96.7171C119.081 96.0863 119.68 95.5947 120.381 95.3045C121.082 95.0143 121.853 94.9384 122.598 95.0865C123.342 95.2346 124.025 95.6 124.562 96.1365C125.098 96.673 125.463 97.3565 125.611 98.1007C125.759 98.8448 125.683 99.616 125.393 100.317C125.102 101.018 124.611 101.617 123.98 102.038C123.349 102.46 122.607 102.685 121.849 102.685C120.832 102.684 119.856 102.279 119.137 101.56C118.418 100.841 118.013 99.8653 118.013 98.8481Z"
            className="emptyIllustration__inverse"
        />
        <g filter={`url(#${id}-shadow1)`}>
            <rect
                x="71"
                y="28"
                width="110"
                height="34"
                rx="4"
                className="emptyIllustration__surface"
                shapeRendering="crispEdges"
            />
            <path
                d="M79 38C79 36.8954 79.8954 36 81 36H101C102.105 36 103 36.8954 103 38C103 39.1046 102.105 40 101 40H81C79.8954 40 79 39.1046 79 38Z"
                className="emptyIllustration__accent"
            />
            <path
                d="M79 46C79 44.8954 79.8954 44 81 44H171C172.105 44 173 44.8954 173 46C173 47.1046 172.105 48 171 48H81C79.8954 48 79 47.1046 79 46Z"
                className="emptyIllustration__brandSubtle"
            />
            <path
                d="M79 52C79 50.8954 79.8954 50 81 50H157C158.105 50 159 50.8954 159 52C159 53.1046 158.105 54 157 54H81C79.8954 54 79 53.1046 79 52Z"
                className="emptyIllustration__brandSubtle"
            />
        </g>
        <defs>
            <filter
                id={`${id}-shadow0`}
                x="13"
                y="67"
                width="118"
                height="42"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
            >
                <feDropShadow className="emptyIllustration__shadow" dx="0" dy="1" stdDeviation="2" />
            </filter>
            <filter
                id={`${id}-shadow1`}
                x="67"
                y="25"
                width="118"
                height="42"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
            >
                <feDropShadow className="emptyIllustration__shadow" dx="0" dy="1" stdDeviation="2" />
            </filter>
        </defs>
    </svg>
);

export default NoResultSVG;
