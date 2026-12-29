import React, { FC } from "react";

const ErrorSVG: FC<{ id: string; className: string }> = ({ id, className }) => (
    <svg className={className} viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g clipPath={`url(#${id}-clip)`}>
            <rect x="41" width="140" height="140" rx="70" className="emptyIllustration__neutral" />
            <g filter={`url(#${id}-shadow0)`}>
                <rect
                    x="83"
                    y="74"
                    width="110"
                    height="34"
                    rx="4"
                    className="emptyIllustration__surface"
                    shapeRendering="crispEdges"
                />
                <rect x="91" y="82" width="24" height="4" rx="2" className="emptyIllustration__accent" />
                <rect x="91" y="90" width="94" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="91" y="96" width="80" height="4" rx="2" className="emptyIllustration__brandSubtle" />
            </g>
        </g>
        <g filter={`url(#${id}-shadow1)`}>
            <rect
                x="29"
                y="32"
                width="110"
                height="34"
                rx="4"
                className="emptyIllustration__surface"
                shapeRendering="crispEdges"
            />
            <rect x="37" y="40" width="24" height="4" rx="2" className="emptyIllustration__accent" />
            <rect x="37" y="48" width="94" height="4" rx="2" className="emptyIllustration__brandSubtle" />
            <rect x="37" y="54" width="80" height="4" rx="2" className="emptyIllustration__brandSubtle" />
            <rect x="123" y="24" width="24" height="24" rx="12" className="emptyIllustration__surface" />
            <path
                d="M135 24C132.627 24 130.307 24.7038 128.333 26.0224C126.36 27.3409 124.822 29.2151 123.913 31.4078C123.005 33.6005 122.768 36.0133 123.231 38.3411C123.694 40.6689 124.836 42.807 126.515 44.4853C128.193 46.1635 130.331 47.3064 132.659 47.7694C134.987 48.2324 137.399 47.9948 139.592 47.0865C141.785 46.1783 143.659 44.6402 144.978 42.6668C146.296 40.6934 147 38.3734 147 36C147 32.8174 145.736 29.7652 143.485 27.5148C141.235 25.2644 138.183 24.0001 135 24ZM134.1 30.9094C134.1 30.6707 134.195 30.4418 134.363 30.273C134.532 30.1042 134.761 30.0094 135 30.0094C135.239 30.0094 135.467 30.1042 135.636 30.273C135.805 30.4418 135.9 30.6707 135.9 30.9094V37.2012C135.9 37.4399 135.805 37.6688 135.636 37.8376C135.467 38.0064 135.239 38.1012 135 38.1012C134.761 38.1012 134.532 38.0064 134.363 37.8376C134.195 37.6688 134.1 37.4399 134.1 37.2012V30.9094ZM135 41.9918C134.783 41.9918 134.571 41.9275 134.39 41.8069C134.21 41.6863 134.069 41.5149 133.986 41.3144C133.903 41.1139 133.881 40.8933 133.924 40.6804C133.966 40.4675 134.07 40.272 134.224 40.1185C134.377 39.965 134.573 39.8604 134.786 39.818C134.998 39.7756 135.219 39.7973 135.42 39.8802C135.62 39.9632 135.792 40.1038 135.912 40.2842C136.033 40.4646 136.097 40.6768 136.097 40.8938C136.097 41.1849 135.982 41.4641 135.776 41.67C135.57 41.8759 135.291 41.9916 135 41.9918Z"
                className="emptyIllustration__brand"
            />
        </g>
        <defs>
            <filter
                id={`${id}-shadow0`}
                x="79"
                y="71"
                width="118"
                height="42"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
            >
                <feDropShadow className="emptyIllustration__shadow" dx="0" dy="1" stdDeviation="2" />
            </filter>
            <filter
                id={`${id}-shadow1`}
                x="25"
                y="21"
                width="126"
                height="50"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
            >
                <feDropShadow className="emptyIllustration__shadow" dx="0" dy="1" stdDeviation="2" />
            </filter>
            <clipPath id={`${id}-clip`}>
                <rect x="41" width="140" height="140" rx="70" />
            </clipPath>
        </defs>
    </svg>
);

export default ErrorSVG;
