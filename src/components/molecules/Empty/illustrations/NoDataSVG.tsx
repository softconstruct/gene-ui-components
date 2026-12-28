import React, { FC } from "react";

const NoDataSVG: FC<{ id: string; className: string }> = ({ id, className }) => (
    <svg className={className} viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g clipPath={`url(#${id}-clip)`}>
            <rect x="35" width="140" height="140" rx="70" className="emptyIllustration__neutral" />
            <g filter={`url(#${id}-shadow0)`}>
                <rect
                    x="65"
                    y="42"
                    width="80"
                    height="98"
                    rx="4"
                    className="emptyIllustration__surface"
                    shapeRendering="crispEdges"
                />
                <rect x="93" y="50" width="24" height="24" rx="12" className="emptyIllustration__brand" />
                <path
                    d="M105.701 62L110.188 57.5124C110.234 57.4663 110.271 57.4117 110.295 57.3516C110.32 57.2914 110.333 57.227 110.333 57.1619C110.333 57.0968 110.32 57.0324 110.295 56.9723C110.27 56.9122 110.234 56.8576 110.188 56.8116C110.142 56.7656 110.087 56.7291 110.027 56.7042C109.967 56.6793 109.902 56.6665 109.837 56.6666C109.772 56.6666 109.708 56.6794 109.648 56.7044C109.588 56.7293 109.533 56.7658 109.487 56.8119L105 61.2988L100.513 56.8119C100.467 56.7656 100.412 56.7289 100.352 56.7039C100.292 56.6788 100.228 56.6658 100.162 56.6657C100.097 56.6656 100.033 56.6784 99.9724 56.7032C99.9121 56.7281 99.8574 56.7646 99.8113 56.8107C99.7652 56.8568 99.7286 56.9115 99.7037 56.9717C99.6788 57.0319 99.666 57.0965 99.666 57.1617C99.6661 57.2268 99.679 57.2914 99.704 57.3515C99.729 57.4117 99.7657 57.4664 99.8119 57.5124L104.299 62L99.8119 66.487C99.7657 66.533 99.729 66.5876 99.704 66.6478C99.679 66.708 99.6661 66.7725 99.666 66.8377C99.666 66.9029 99.6788 66.9674 99.7037 67.0276C99.7286 67.0879 99.7652 67.1426 99.8113 67.1886C99.8574 67.2347 99.9121 67.2712 99.9724 67.2961C100.033 67.321 100.097 67.3337 100.162 67.3336C100.228 67.3335 100.292 67.3206 100.352 67.2955C100.412 67.2704 100.467 67.2337 100.513 67.1875L105 62.7005L109.487 67.1882C109.533 67.2342 109.588 67.2707 109.648 67.2956C109.708 67.3206 109.772 67.3334 109.837 67.3334C109.902 67.3335 109.967 67.3207 110.027 67.2958C110.087 67.2709 110.142 67.2344 110.188 67.1884C110.234 67.1424 110.27 67.0878 110.295 67.0277C110.32 66.9676 110.333 66.9032 110.333 66.8381C110.333 66.773 110.32 66.7086 110.295 66.6484C110.271 66.5883 110.234 66.5337 110.188 66.4876L105.701 62Z"
                    className="emptyIllustration__inverse"
                />
                <rect x="73" y="80" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="88" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="96" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="104" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="112" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="120" width="64" height="4" rx="2" className="emptyIllustration__brandSubtle" />
                <rect x="73" y="128" width="42" height="4" rx="2" className="emptyIllustration__brandSubtle" />
            </g>
        </g>
        <defs>
            <filter
                id={`${id}-shadow0`}
                x="61"
                y="39"
                width="88"
                height="106"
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

export default NoDataSVG;
