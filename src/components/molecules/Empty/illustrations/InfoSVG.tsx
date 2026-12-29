import React, { FC } from "react";

const InfoSVG: FC<{ id: string; className: string }> = ({ id, className }) => (
    <svg className={className} viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g clipPath={`url(#${id}-clip)`}>
            <rect x="35" width="140" height="140" rx="70" className="emptyIllustration__neutral" />
            <g filter={`url(#${id}-shadow0)`}>
                <rect
                    x="65"
                    y="29"
                    width="80"
                    height="40"
                    rx="4"
                    className="emptyIllustration__surface"
                    shapeRendering="crispEdges"
                />
                <path
                    d="M85 61C87.3734 61 89.6935 60.2962 91.6668 58.9776C93.6402 57.6591 95.1783 55.7849 96.0865 53.5922C96.9948 51.3995 97.2324 48.9867 96.7694 46.6589C96.3064 44.3311 95.1635 42.193 93.4853 40.5147C91.807 38.8365 89.6689 37.6936 87.3411 37.2306C85.0133 36.7676 82.6005 37.0052 80.4078 37.9135C78.2151 38.8217 76.3409 40.3598 75.0224 42.3332C73.7038 44.3066 73 46.6266 73 49C73.0001 52.1826 74.2644 55.2348 76.5148 57.4852C78.7652 59.7356 81.8174 60.9999 85 61ZM85.9001 54.0906C85.9001 54.3293 85.8053 54.5582 85.6365 54.727C85.4678 54.8958 85.2388 54.9906 85.0001 54.9906C84.7614 54.9906 84.5325 54.8958 84.3637 54.727C84.195 54.5582 84.1001 54.3293 84.1001 54.0906V47.7988C84.1001 47.5601 84.195 47.3312 84.3637 47.1624C84.5325 46.9936 84.7614 46.8988 85.0001 46.8988C85.2388 46.8988 85.4678 46.9936 85.6365 47.1624C85.8053 47.3312 85.9001 47.5601 85.9001 47.7988V54.0906ZM85 43.0082C85.217 43.0082 85.4292 43.0725 85.6097 43.1931C85.7901 43.3137 85.9308 43.4851 86.0139 43.6856C86.097 43.8861 86.1187 44.1067 86.0764 44.3196C86.0341 44.5325 85.9297 44.728 85.7762 44.8815C85.6228 45.035 85.4273 45.1396 85.2144 45.182C85.0016 45.2244 84.7809 45.2027 84.5804 45.1198C84.3798 45.0368 84.2084 44.8962 84.0878 44.7158C83.9671 44.5354 83.9026 44.3232 83.9025 44.1062C83.9026 43.8151 84.0182 43.5359 84.224 43.33C84.4298 43.1241 84.7089 43.0084 85 43.0082Z"
                    className="emptyIllustration__brand"
                />
                <path
                    d="M105 42C105 40.8954 105.895 40 107 40H127C128.105 40 129 40.8954 129 42C129 43.1046 128.105 44 127 44H107C105.895 44 105 43.1046 105 42Z"
                    className="emptyIllustration__accent"
                />
                <path
                    d="M105 50C105 48.8954 105.895 48 107 48H135C136.105 48 137 48.8954 137 50C137 51.1046 136.105 52 135 52H107C105.895 52 105 51.1046 105 50Z"
                    className="emptyIllustration__brandSubtle"
                />
                <path
                    d="M105 56C105 54.8954 105.895 54 107 54H127C128.105 54 129 54.8954 129 56C129 57.1046 128.105 58 127 58H107C105.895 58 105 57.1046 105 56Z"
                    className="emptyIllustration__brandSubtle"
                />
            </g>
            <g filter={`url(#${id}-shadow1)`}>
                <rect
                    x="65"
                    y="73"
                    width="80"
                    height="68"
                    rx="4"
                    className="emptyIllustration__surface"
                    shapeRendering="crispEdges"
                />
                <rect x="73" y="81" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="89" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="97" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="105" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="113" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="121" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="129" width="42" height="4" rx="2" className="emptyIllustration__brandSubtle" />
            </g>
        </g>
        <defs>
            <filter
                id={`${id}-shadow0`}
                x="61"
                y="26"
                width="88"
                height="48"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
            >
                <feDropShadow className="emptyIllustration__shadow" dx="0" dy="1" stdDeviation="2" />
            </filter>
            <filter
                id={`${id}-shadow1`}
                x="61"
                y="70"
                width="88"
                height="76"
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

export default InfoSVG;
