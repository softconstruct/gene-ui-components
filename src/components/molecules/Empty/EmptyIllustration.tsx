import React, { FC, useMemo } from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

import ErrorSVG from "./illustrations/ErrorSVG";
import ForbiddenSVG from "./illustrations/ForbiddenSVG";
import InfoSVG from "./illustrations/InfoSVG";
import NoDataSVG from "./illustrations/NoDataSVG";
import NoResultSVG from "./illustrations/NoResultSVG";
import NotFoundSVG from "./illustrations/NotFoundSVG";
import ServerErrorSVG from "./illustrations/ServerErrorSVG";
import SuccessSVG from "./illustrations/SuccessSVG";
import WarningSVG from "./illustrations/WarningSVG";

// Styles
import "./EmptyIllustration.scss";

const illustrations = {
    error: ErrorSVG,
    forbidden: ForbiddenSVG,
    info: InfoSVG,
    noData: NoDataSVG,
    noResult: NoResultSVG,
    notFound: NotFoundSVG,
    serverError: ServerErrorSVG,
    success: SuccessSVG,
    warning: WarningSVG
};

interface IEmptyIllustrationProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Illustration to render.<br>
     * Possible values: `noData | noResult | success | warning | info |`<br>` error | notFound | forbidden | serverError`
     */
    appearance: keyof typeof illustrations;
}

const EmptyIllustration: FC<IEmptyIllustrationProps> = ({ className, appearance }) => {
    const id = useMemo(() => `empty-${nanoid()}`, []);
    const Illustration = illustrations[appearance];

    return <Illustration id={id} className={classNames("emptyIllustration", className)} />;
};

export default EmptyIllustration;
