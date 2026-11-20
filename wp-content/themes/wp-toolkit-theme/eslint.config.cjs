const wpPlugin = require("@wordpress/eslint-plugin");
const globals = require("globals");

// Browser types (HTMLElement, Event, Element...) for "jsdoc/no-undefined-types" below.
// Only names starting with a capital letter, since lowercase ones are things like `onclick`.
const browserTypes = Object.keys(globals.browser).filter((name) => /^[A-Z]/.test(name));

module.exports = [
    // WordPress base: React, React hooks, accessibility, JSDoc, imports, i18n.
    ...wpPlugin.configs.recommended,
    // assets/js is the built output from esbuild, so it isn't linted
    { ignores: ["build/**", "node_modules/**", "assets/**"] },

    // The theme's JS runs in the browser (document, IntersectionObserver...)
    { files: ["src/**"], languageOptions: { globals: globals.browser } },
    // The build script runs in Node (process, __dirname...)
    { files: ["esbuild.js"], languageOptions: { globals: globals.node } },

    {
        rules: {
            // ===================== FORMATTING =====================
            "prettier/prettier": "off",                                     // Turns off standard wordpress formating
            semi: ["error", "always"],                                      // Semicolon at the end of statements. Options: ["always", "never"]
            quotes: ["error", "double", { avoidEscape: true }],             // Quote style for strings. Options: ["double", "single", "backtick"] + { avoidEscape: true|false, allowTemplateLiterals: true|false }
            "jsx-quotes": ["error", "prefer-double"],                       // Quote style for JSX attributes: <div className="x">. Options: ["prefer-double", "prefer-single"]
            indent: ["error", 4, { SwitchCase: 1 }],                        // Indentation. Options: [2, 4, "tab"] + { SwitchCase: 0|1 }
            "brace-style": ["error", "1tbs"],                               // Brace placement. Options: ["1tbs" (} else {), "stroustrup" (}\n else {), "allman" (every { on its own line)]
            curly: ["error", "all"],                                        // Braces around if/else/for bodies. Options: ["all", "multi", "multi-line", "multi-or-nest", "consistent"]
            "space-infix-ops": "error",                                     // Spaces around operators: a + b, not a+b
            "space-in-parens": ["error", "never"],                          // Spaces inside (): fn(a) vs fn( a ). Options: ["never", "always"]
            "object-curly-spacing": ["error", "always"],                    // Spaces inside {}: { a } vs {a}. Options: ["always", "never"]
            "array-bracket-spacing": ["error", "never"],                    // Spaces inside []: [a] vs [ a ]. Options: ["never", "always"]
            "computed-property-spacing": ["error", "never"],                // Spaces inside [] when reading a value: obj[key] vs obj[ key ]. Options: ["never", "always"]
            "comma-spacing": "error",                                       // Space after commas: a, b - not a ,b
            "key-spacing": "error",                                         // Space after colons in objects: { a: 1 }
            "comma-dangle": ["error", "always-multiline"],                  // Trailing comma after the last item. Options: ["never", "always", "always-multiline", "only-multiline"]
            "arrow-parens": ["error", "always"],                            // Parens around arrow function params: (x) => x. Options: ["always", "as-needed"]
            "no-trailing-spaces": "error",                                  // No spaces at the end of lines
            "eol-last": ["error", "always"],                                // Empty line at the end of the file. Options: ["always", "never"]
            "no-multiple-empty-lines": ["error", { max: 1 }],               // Max empty lines in a row. Options: { max: number, maxEOF: number }
            "max-len": "off",                                               // Max line length. Options: { code: 80|100|120, ignoreComments: true|false, ignoreStrings: true|false }

            // ===================== VARIABLES =====================
            "no-var": "error",                                              // Use let/const instead of var
            "prefer-const": ["error", { destructuring: "all" }],            // Use const when a variable is never reassigned. Options: { destructuring: "all"|"any" }
            "no-unused-vars": ["error", { ignoreRestSiblings: true }],      // Variables that are declared but never used. Options: { args: "after-used"|"all"|"none", argsIgnorePattern: "^_", ignoreRestSiblings: true|false }
            "no-undef": "error",                                            // Using variables that don't exist
            "no-shadow": "error",                                           // Same variable name as one in an outer scope. Options: { allow: ["name"], hoist: "functions"|"all"|"never" }
            camelcase: "error",                                             // Forces camelcase and prevents the use of the dash or underscore

            // ===================== BEST PRACTICES =====================
            eqeqeq: "error",                                                // === instead of ==. Options: ["always", "smart"]
            yoda: "warn",                                                   // x === 5, not 5 === x. Options: ["never", "always"]
            "no-console": "warn",                                           // console.log left in code. Options: { allow: ["warn", "error", "info"] }
            "no-debugger": "error",                                         // debugger; statements
            "no-alert": "error",                                            // alert(), confirm(), prompt()
            "no-array-constructor": "error",                                // [] instead of new Array()
            "no-object-constructor": "error",                               // {} instead of new Object()
            "no-unneeded-ternary": "error",                                 // x ? true : false -> just x
            "no-nested-ternary": "error",                                   // No a ? b : c ? d : e
            "no-else-return": ["error", { allowElseIf: true }],             // No else after return. Options: { allowElseIf: true|false }
            "object-shorthand": "error",                                    // { foo } instead of { foo: foo }. Options: ["always", "methods", "properties", "never", "consistent"]
            "no-empty": "warn",                                             // Empty { } blocks. Options: { allowEmptyCatch: true|false }
            "no-template-curly-in-string": "error",                         // "${x}" in a normal string (should be `${x}`)

            // ===================== POSSIBLE BUGS =====================
            "no-dupe-keys": "error",                                        // Same key twice in an object
            "no-dupe-else-if": "error",                                     // Same condition twice in an if / else if chain
            "no-duplicate-case": "error",                                   // Same case twice in a switch
            "for-direction": "error",                                       // for loop counting the wrong way (infinite loop)
            "no-sparse-arrays": "error",                                    // Holes in arrays: [1, , 3]
            "no-cond-assign": "warn",                                       // if (x = 5) instead of if (x === 5). Options: ["except-parens", "always"]
            "no-constant-condition": "warn",                                // if (true), while (1). Options: { checkLoops: "all"|"allExceptWhileTrue"|"none" }
            "valid-typeof": "error",                                        // typeof x === "strnig" (typo)
            "no-unreachable": "error",                                      // Code after return/throw

            // ===================== REACT =====================
            "react-hooks/rules-of-hooks": "error",                          // Hooks only at top level, not inside if/loops. Don't turn off
            "react-hooks/exhaustive-deps": "off",                          // useEffect/useMemo dependency arrays must be complete. Options: { additionalHooks: "^(useMyHook)$" }
            "react/jsx-key": "error",                                       // key prop on elements inside .map()
            "react/jsx-curly-spacing": ["error", { when: "never" }],        // No spaces inside JSX attribute braces: style={{ ... }}, not style={ { ... } }. Options: { when: "never"|"always", children: true|false }

            // ===================== IMPORTS =====================
            "import/no-unresolved": ["error", { ignore: ["^@wordpress/"] }], // Imported file/package must exist. @wordpress/* is provided by WordPress, so ignored. Options: { ignore: ["regex"] }
            "import/no-extraneous-dependencies": "off",                     // Imported packages must be listed in package.json. Off because @wordpress/* isn't. Options: { devDependencies: true|false, peerDependencies: true|false }

            // ===================== JSDOC (/** */ comments only) =====================
            "jsdoc/no-undefined-types": ["error", { definedTypes: [...browserTypes, "React", "JSX", "void", "bool"] }], // Types allowed in JSDoc comments. Options: { definedTypes: ["TypeName", ...] }
            "jsdoc/reject-any-type": "off",                                 // Allow {any} as a JSDoc type. Options: ["off", "warn", "error"]
            "jsdoc/reject-function-type": "off",                            // Allow {Function} as a JSDoc type. Options: ["off", "warn", "error"]
        },
    },
];
