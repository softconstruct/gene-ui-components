import React, { FC } from "react";
import { Meta, StoryObj } from "@storybook/react";

import { Receipt } from "@geneui/icons";

import { Col, Grid, Row } from "@components/atoms/Grid";
import Section from "@components/molecules/Section";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
// Components
import Breadcrumb, { IBreadcrumbProps } from "./index";

const meta: Meta<IBreadcrumbProps> = {
    title: "Molecules/Breadcrumb",
    component: Breadcrumb,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        items: args({ control: "false", ...propCategory.content }),
        iconOnly: args({ control: "boolean", ...propCategory.appearance }),
        render: args({ control: "false", ...propCategory.content }),
        onClick: args({ control: "false", ...propCategory.action })
    }
};

export default meta;

type Story = StoryObj<IBreadcrumbProps>;

const BreadcrumbVariations: FC<IBreadcrumbProps> = (props) => {
    return (
        <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%" }}>
            <div style={{ display: "flex", flexWrap: "nowrap" }}>
                <Grid>
                    <Row>
                        <Col size={8}>
                            <Section title="Col 8 with 5 item">
                                <Breadcrumb {...props} />
                            </Section>
                        </Col>
                        <Col size={4}>
                            <Section title="Col 4 with 5 item">
                                <Breadcrumb {...props} />
                            </Section>
                        </Col>
                    </Row>
                    <Row>
                        <Col size={12}>
                            <Section title="Col 12 with 9 item">
                                <Breadcrumb
                                    {...props}
                                    items={[
                                        { title: "Nav Item 1", path: "#/nav-item-1" },
                                        {
                                            title: "Nav Item 2",
                                            path: "#/nav-item-2",
                                            Icon: Receipt
                                        },
                                        { title: "Nav Item 3", path: "#/nav-item-3" },
                                        { title: "Nav Item 4", path: "#/nav-item-4" },
                                        { title: "Nav Item 5", path: "#/nav-item-5" },
                                        { title: "Nav Item 6", path: "#/nav-item-6" },
                                        { title: "Nav Item 7", path: "#/nav-item-7" },
                                        { title: "Nav Item 8", path: "#/nav-item-8" },
                                        { title: "Nav Item 9", path: "#/nav-item-9" }
                                    ]}
                                />
                            </Section>
                        </Col>
                    </Row>
                    <Row>
                        <Col size={12}>
                            <Section title="Col 12 with an item without page">
                                <Breadcrumb
                                    {...props}
                                    items={[
                                        { title: "Home", path: "#/" },
                                        { title: "Reports" },
                                        { title: "Login", path: "#/reports/login", Icon: Receipt }
                                    ]}
                                />
                            </Section>
                        </Col>
                    </Row>
                    <Row>
                        <Col size={12}>
                            <Section title="Col 12 with 9 item and an item without page in the menu">
                                <Breadcrumb
                                    {...props}
                                    items={[
                                        { title: "Nav Item 1", path: "#/nav-item-1" },
                                        { title: "Nav Item 2", path: "#/nav-item-2", Icon: Receipt },
                                        { title: "Nav Item 3", path: "#/nav-item-3" },
                                        { title: "Nav Item 4", path: "#/nav-item-4" },
                                        { title: "Reports" },
                                        { title: "Nav Item 6", path: "#/nav-item-6" },
                                        { title: "Nav Item 7", path: "#/nav-item-7" },
                                        { title: "Nav Item 8", path: "#/nav-item-8" },
                                        { title: "Nav Item 9", path: "#/nav-item-9" }
                                    ]}
                                />
                            </Section>
                        </Col>
                    </Row>
                    <Row>
                        <Col size={12}>
                            <Section title="Col 12 with 9 item and icon only">
                                <Breadcrumb
                                    iconOnly
                                    {...props}
                                    items={[
                                        { title: "Nav Item 1", path: "#/nav-item-1" },
                                        {
                                            title: "Nav Item 2",
                                            path: "#/nav-item-2",
                                            Icon: Receipt
                                        },
                                        { title: "Nav Item 3", path: "#/nav-item-3" },
                                        { title: "Nav Item 4", path: "#/nav-item-4" },
                                        { title: "Nav Item 5", path: "#/nav-item-5" },
                                        { title: "Nav Item 6", path: "#/nav-item-6" },
                                        { title: "Nav Item 7", path: "#/nav-item-7" },
                                        { title: "Nav Item 8", path: "#/nav-item-8" },
                                        { title: "Nav Item 9", path: "#/nav-item-9" }
                                    ]}
                                />
                            </Section>
                        </Col>
                    </Row>
                    <Row>
                        <Col size={12}>
                            <Section title="Col 12 with 5 item">
                                <Breadcrumb {...props} />
                            </Section>
                        </Col>
                    </Row>
                </Grid>
            </div>
        </div>
    );
};

export const Default: Story = {
    render: (props) => <BreadcrumbVariations {...props} />,
    args: {
        items: [
            { title: "Nav Item 1", path: "#/nav-item-1" },
            {
                title: "Nav Item 2",
                path: "#/nav-item-2",
                Icon: Receipt
            },
            { title: "Nav Item 3", path: "#/nav-item-3" },
            { title: "Nav Item 4", path: "#/nav-item-4" },
            { title: "Nav Item 5", path: "#/nav-item-5" }
        ]
    }
};

export const WithRender: Story = {
    args: {
        items: [
            { title: "Home", path: "#/home" },
            {
                title: "Products",
                path: "#/products",
                Icon: Receipt
            },
            { title: "Reports" },
            { title: "Current Page 1", path: "#/current-page-1" },
            { title: "Current Page 2", path: "#/current-page-2" },
            { title: "Current Page 3", path: "#/current-page-3", Icon: Receipt },
            { title: "Current Page 4", path: "#/current-page-4" },
            { title: "Current Page 5", path: "#/current-page-5" }
        ],
        // Stands in for a router link, e.g. `({ path, title }) => <Link to={path}>{title}</Link>`
        render: ({ path, title }) => <a href={path}>{title}</a>
    },
    render: (props) => <Breadcrumb {...props} />
};
