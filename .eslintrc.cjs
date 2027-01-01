module.exports = {
    root: true,
    env: { browser: true, es2020: true },
    extends: [
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended",
        "plugin:react-hooks/recommended",
    ],
    ignorePatterns: ["dist", "build", ".deploy", ".react-router", ".e2e", "*.cjs"],
    parser: "@typescript-eslint/parser",
    plugins: ["react-refresh"],
    rules: {
        "react-refresh/only-export-components": [
            "warn",
            {
                allowConstantExport: true,
                allowExportNames: ["handle", "meta", "clientLoader"],
            },
        ],
        "@typescript-eslint/no-explicit-any": ["off"],
    },
};
