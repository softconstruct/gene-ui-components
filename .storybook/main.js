const path = require("path");

module.exports = {
    stories: [
        "./../stories/introduction.mdx",
        "./../stories/changelog.mdx",
        "./../stories/gettingStarted.mdx",
        "./../stories/provider.mdx",
        "./../src/components/**/**/*.stories.tsx",
        "./../src/components/**/*.mdx",
        "./../stories/**/**/*.stories.tsx",
        "./../src/hooks/**/*.mdx"
    ],
    addons: [
        "@storybook/preset-scss",
        "storybook-dark-mode",
        {
            name: "@storybook/addon-essentials",
            options: {
                backgrounds: true
            }
        },
        "@storybook/addon-a11y",
        "@storybook/addon-jest",
        "@storybook/addon-webpack5-compiler-babel"
    ],
    staticDirs: ["./public"],
    framework: {
        name: "@storybook/react-webpack5",
        options: {
            fastRefresh: true
        }
    },
    core: {
        builder: "webpack5"
    },
    typescript: {
        reactDocgen: "react-docgen-typescript",
        reactDocgenTypescriptOptions: {
            shouldExtractValuesFromUnion: false,
            shouldExtractLiteralValuesFromEnum: true,
            shouldSortUnions: true,
            shouldRemoveUndefinedFromOptional: true,
            propFilter: (prop) => prop.name === "ref" || !prop.parent || !/node_modules/.test(prop.parent.fileName)
        }
    },
    webpackFinal: async (config, options) => {
        const aliasPaths = {
            src: "../src/",
            hooks: "../src/hooks/index.ts",
            components: "../src/index.ts",
            stories: "../stories/"
        };

        for (let aliasPath in aliasPaths) {
            config.resolve.alias[aliasPath] = path.resolve(__dirname, aliasPaths[aliasPath]);
        }

        // Hardcode to specify custom babel config file path for storybook
        // as the last one not supporting the babel custom config file path
        const babelLoaderRule = config.module.rules.find((rule) => {
            // Example: if the rule has a 'use' that includes 'babel-loader'
            return (
                rule.use &&
                rule.use.some((useEntry) => {
                    return typeof useEntry === "object" && useEntry.loader && useEntry.loader.includes("babel-loader");
                })
            );
        });

        if (babelLoaderRule) {
            // If you really need to override Babel options, do so carefully
            // Example if the loader is the first item in "use" (common case)
            const babelLoader = babelLoaderRule.use[0];
            babelLoader.options = {
                ...babelLoader.options,
                babelrc: true,
                configFile: "./.storybook/.babelrc"
            };
        }

        options.cache.set = () => Promise.resolve();

        return config;
    },
    features: {
        previewMdx2: true
    },
    docs: {}
};
