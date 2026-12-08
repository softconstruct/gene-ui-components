import React, { useState, useEffect } from "react";
import customDecorators from "./decorators";
import { INITIAL_VIEWPORTS } from "@storybook/addon-viewport";
import { DocsContainer } from "./components/DocContainer";
import { themes } from "@storybook/theming";
import { softConstructThem } from "./softConstructThem";

// Import global styles
import "./style.css";

import { Title, Subtitle, Description, Controls, Stories } from "@storybook/blocks";
import { withTests } from "@storybook/addon-jest";
import results from "../coverage/.jest-test-results.json";

export const decorators = [
    (Story, context) => {
        const { RTL } = context.globals;

        const [dir, setDir] = useState(RTL || "ltr");
        useEffect(() => {
            setDir(RTL);
        }, [RTL]);
        document.documentElement.dir = dir ? dir.toString() : "ltr";

        // Inverse logic part
        const { inverse } = context.globals;

        const [inverseMode, setInverseMode] = useState(inverse === "inverse");

        useEffect(() => {
            setInverseMode(inverse === "inverse");
        }, [inverse]);

        const body = document.querySelector("body");

        if (inverseMode) {
            if (body) {
                body.style.background = "#3273e6";
            }
        } else {
            body.style.background = "initial";
        }

        return customDecorators(Story);
    },
    withTests({ results })
];

export const parameters = {
    docs: {
        container: DocsContainer,
        page: () => (
            <>
                <Title />
                <Subtitle />
                <Description />
                <Controls />
                <Stories />
            </>
        )
    },
    controls: {
        matchers: {
            color: /(background|color)$/i,
            date: /Date$/
        },
        sort: "requiredFirst", // 👈 sort type
        hideNoControlsWarning: false
    },
    actions: { argTypesRegex: "^on.*" }, // 👈 The following configuration automatically creates actions for each on argType (which you can either specify manually
    viewport: {
        viewports: INITIAL_VIEWPORTS
    },
    backgrounds: {
        disable: true,
        grid: {
            // Grid control
            cellSize: 20,
            opacity: 1,
            cellAmount: 5,
            offsetX: 10, // default is 0 if story has 'fullscreen' layout, 16 if layout is 'padded'
            offsetY: 10 // default is 0 if story has 'fullscreen' layout, 16 if layout is 'padded'
        }
    },
    darkMode: {
        dark: {
            ...themes.dark,
            ...softConstructThem.dark
        },
        light: {
            ...themes.light,
            ...softConstructThem.light
        }
    },
    options: {
        // Storybook reads this function from the file's source, so it must be self-contained (no outer variables)
        storySort: (a, b) => {
            const order = [
                "Introduction",
                "Changelog",
                "Getting started",
                "Provider",
                "Atoms",
                "Molecules",
                "Organisms",
                "Charts",
                "Hooks"
            ];
            const rankOf = (entry) => {
                const index = order.indexOf(entry.title.split("/")[0].trim());

                return index === -1 ? order.length : index;
            };
            // The component's stories file: an MDX page attached with `<Meta of>` lists it in `storiesImports`
            const fileOf = (entry) => (entry.storiesImports && entry.storiesImports[0]) || entry.importPath;

            // The comparison has to be a consistent total order, or the sort may leave entries where they are
            if (rankOf(a) !== rankOf(b)) return rankOf(a) - rankOf(b);
            if (fileOf(a) !== fileOf(b)) return fileOf(a) < fileOf(b) ? -1 : 1;

            // Within a component, every docs page (Docs and its feature pages) comes before the stories
            if (a.type !== b.type) return a.type === "docs" ? -1 : 1;

            return 0;
        }
    }
};

export const globalTypes = {
    RTL: {
        name: "RTL",
        description: "Controls RTL mode",
        toolbar: {
            icon: "transfer",
            items: [
                { value: "ltr", right: "⇒", title: "LTR" },
                { value: "rtl", right: "⇐", title: "RTL" }
            ]
        }
    },
    inverse: {
        name: "inverse",
        description: "inverse mode",
        toolbar: {
            icon: "mirror",
            items: [
                { value: "default", title: "default" },
                { value: "inverse", title: "inverse" }
            ]
        }
    }
};

export const argTypes = {
    componentStage: {
        table: {
            disable: true
        }
    }
};

export const tags = ["autodocs"];
