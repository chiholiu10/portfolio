import nextConfig from "eslint-config-next";
import prettierConfig from "eslint-config-prettier";
import js from "@eslint/js";
import globals from "globals";
import tsPlugin from "@typescript-eslint/eslint-plugin";

const serverOnlyImports = [
  "@/lib/analytics/vacancy-usage",
  "@/lib/career-agent/gemini",
  "@/lib/career-agent/history",
  "@/lib/career-agent/rate-limit",
  "@/lib/contact/email",
  "@/lib/contentful/client",
];

const serverOnlyImportRestriction = {
  group: serverOnlyImports,
  message:
    "Server-only modules must stay behind an API route or server data boundary.",
};

const config = [
  { ignores: ["**/.next/**", "**/.venv/**", "**/next-env.d.ts"] },
  {
    settings: {
      next: { rootDir: "apps/web" },
      "import/resolver": {
        typescript: { project: "./apps/web/tsconfig.json" },
      },
    },
  },
  ...nextConfig,
  { plugins: { "@typescript-eslint": tsPlugin } },
  js.configs.recommended,
  prettierConfig,
  {
    files: ["**/*.{ts,tsx,js}"],
    languageOptions: {
      globals: {
        ...globals.commonjs,
        ...globals.node,
        Atomics: "readonly",
        SharedArrayBuffer: "readonly",
      },
      ecmaVersion: 2018,
      sourceType: "module",
    },
    ignores: ["**/.next/**", "**/.venv/**", "**/next-env.d.ts"],
    rules: {
      // Formatting is handled by Prettier.
      "function-paren-newline": "off",
      "operator-linebreak": "off",
      indent: "off",
      camelcase: "off",
      "arrow-body-style": "off",
      "import/no-extraneous-dependencies": "off",
      "import/order": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "react-hooks/exhaustive-deps": "warn",
      "no-underscore-dangle": "off",
      "object-curly-newline": "off",
      "no-multiple-empty-lines": ["error", { max: 1 }],
      "import/newline-after-import": ["error", { count: 1 }],
      "import/no-unresolved": [2, { caseSensitive: false }],
      "import/extensions": "off",
      "no-nested-ternary": "error",
      "no-console": ["error", { allow: ["error"] }],
      "import/prefer-default-export": "off",
      quotes: ["error", "double", { avoidEscape: true }],
      "max-len": "off",
      "import/no-cycle": "off",
      "no-tabs": "off",
      "comma-dangle": ["error", "only-multiline"],
      "no-trailing-spaces": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "implicit-arrow-linebreak": "off",
    },
  },
  {
    files: ["**/*.js"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      "no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["apps/web/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            serverOnlyImportRestriction,
            {
              group: [
                "**/contentful/**",
                "@apollo/client",
                "@apollo/client/**",
              ],
              message:
                "Load CMS data in lib/contentful and pass it through page props.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/pages/**/*.{ts,tsx}"],
    ignores: ["apps/web/pages/api/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [serverOnlyImportRestriction],
        },
      ],
    },
  },
  ...[
    {
      layer: "atoms",
      forbidden: ["**/molecules/**", "**/organisms/**", "**/templates/**"],
    },
    { layer: "molecules", forbidden: ["**/organisms/**", "**/templates/**"] },
    { layer: "organisms", forbidden: ["**/templates/**"] },
  ].map(({ layer, forbidden }) => ({
    files: [`apps/web/components/${layer}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            serverOnlyImportRestriction,
            {
              group: forbidden,
              message:
                "Atomic components may only depend on their own layer and lower layers.",
            },
            {
              group: [
                "**/contentful/**",
                "@apollo/client",
                "@apollo/client/**",
              ],
              message:
                "Load CMS data in lib/contentful and pass it through page props.",
            },
          ],
        },
      ],
    },
  })),
];

export default config;
