import React, { FC } from "react";

const WarningSVG: FC<{ id: string; className: string }> = ({ id, className }) => (
    <svg className={className} viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g clipPath={`url(#${id}-clip)`}>
            <rect x="35" width="140" height="140" rx="70" className="emptyIllustration__neutral" />
            <g filter={`url(#${id}-shadow0)`}>
                <rect
                    x="63"
                    y="47"
                    width="118"
                    height="46"
                    rx="4"
                    className="emptyIllustration__surface"
                    shapeRendering="crispEdges"
                />
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M71.1568 79.0031L82.0459 59.8077C82.1509 59.6226 82.3031 59.4687 82.4869 59.3619C82.6707 59.2552 82.8795 59.1993 83.0919 59.2C83.3043 59.2008 83.5127 59.2581 83.6957 59.3662C83.8788 59.4742 84.0299 59.6291 84.1337 59.815L94.8473 79.0104C94.9494 79.1934 95.002 79.4 94.9999 79.6096C94.9979 79.8193 94.9411 80.0248 94.8354 80.2057C94.7297 80.3866 94.5786 80.5367 94.3972 80.6409C94.2158 80.7452 94.0104 80.8 93.8013 80.8H72.1987C71.9889 80.8 71.7828 80.7448 71.601 80.6399C71.4191 80.535 71.2679 80.384 71.1625 80.2021C71.057 80.0202 71.001 79.8138 71 79.6034C70.999 79.393 71.0531 79.186 71.1568 79.0031ZM82.3516 72.9616C82.5202 73.1307 82.7488 73.2257 82.9872 73.2257C83.2256 73.2257 83.4543 73.1307 83.6229 72.9616C83.7914 72.7925 83.8862 72.5632 83.8862 72.324V66.0201C83.8862 65.781 83.7915 65.5516 83.6229 65.3825C83.4543 65.2134 83.2257 65.1184 82.9872 65.1184C82.7488 65.1184 82.5201 65.2134 82.3515 65.3825C82.1829 65.5516 82.0882 65.781 82.0882 66.0201V72.324C82.0883 72.5632 82.183 72.7925 82.3516 72.9616ZM84.083 76.0245C84.083 76.6318 83.5922 77.124 82.9868 77.124C82.3814 77.124 81.8907 76.6318 81.8907 76.0245C81.8907 75.4173 82.3814 74.925 82.9868 74.925C83.5922 74.925 84.083 75.4173 84.083 76.0245Z"
                    className="emptyIllustration__brand"
                />
                <rect x="103" y="55" width="24" height="4" rx="2" className="emptyIllustration__accent" />
                <rect x="103" y="63" width="70" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="103" y="69" width="70" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="103" y="75" width="70" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="103" y="81" width="42" height="4" rx="2" className="emptyIllustration__brandSubtle" />
            </g>
        </g>
        <defs>
            <filter
                id={`${id}-shadow0`}
                x="59"
                y="44"
                width="126"
                height="54"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
            >
                <feDropShadow className="emptyIllustration__shadow" dx="0" dy="1" stdDeviation="2" />
            </filter>
            <clipPath id={`${id}-clip`}>
                <rect x="35" width="140" height="140" rx="70" />
            </clipPath>
        </defs>
    </svg>
);

export default WarningSVG;
