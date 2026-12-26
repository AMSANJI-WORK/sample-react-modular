import js from "@eslint/js";
import ts from "typescript-eslint";
import hooks from "eslint-plugin-react-hooks";
import query from "@tanstack/eslint-plugin-query";
export default ts.config(
  js.configs.recommended,
  ...ts.configs.recommended,
  ...query.configs["flat/recommended"],
  {
    plugins: { "react-hooks": hooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "@typescript-eslint/no-floating-promises": "error",
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-globals": ["error", "fetch", "WebSocket"],
      "no-restricted-imports": [
        "error",
        { patterns: ["**/features/*/_common/*"] },
      ],
    },
  },
);
