import React, { FC, useEffect, useState } from "react";

import { CaretDownFilled } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import PartnersPopover, { IPartnerItemData } from "@components/organisms/GlobalHeader/Partners/PartnersPopover";

interface IPartnersProps {
    onPartnerSelect?: (partner: IPartnerItemData) => void;
    partners?: IPartnerItemData[];
    loading?: boolean;
    loadingText?: string;
    searchPlaceholder?: string;
    disabled?: boolean;
    title?: string;
    idName?: string;
}

const Partners: FC<IPartnersProps> = ({
    onPartnerSelect,
    partners,
    loading,
    searchPlaceholder,
    loadingText = "Loading",
    disabled = false,
    title = "Partner",
    idName = "ID"
}) => {
    const [propsForProductsPopover, setPropsForProductsPopover] = useState<Record<string, unknown>>({});
    const [selectedPartner, setSelectedPartner] = useState<IPartnerItemData | null>(null);
    const [isProductsOpen, setIsProductsOpen] = useState(false);

    useEffect(() => {
        if (!partners || partners.length === 0) return;
        const selected = partners.find((p) => p.selected) || null;
        setSelectedPartner(selected);
    }, [partners]);

    const onProductsToggle = () => {
        setIsProductsOpen((prevState) => !prevState);
    };

    const onPartnerItemSelect = (partner: IPartnerItemData) => {
        onPartnerSelect?.(partner);
        setIsProductsOpen(false);
    };

    return (
        <div className="partners">
            <Button
                disabled={disabled}
                onClick={onProductsToggle}
                appearance="inverse"
                layout="text"
                size="medium"
                Icon={CaretDownFilled}
                iconPosition="after"
                {...propsForProductsPopover}
            >
                {selectedPartner?.title || title}
            </Button>
            <PartnersPopover
                open={isProductsOpen}
                setProps={setPropsForProductsPopover}
                onClose={() => setIsProductsOpen(false)}
                partners={partners || []}
                onPartnerSelect={onPartnerItemSelect}
                title={title}
                idName={idName}
                searchPlaceholder={searchPlaceholder}
                loading={loading}
                loadingText={loadingText}
            />
        </div>
    );
};

export type { IPartnerItemData };
export { IPartnersProps, Partners as default };
