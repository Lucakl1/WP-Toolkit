import { useResponsiveStyles } from "../src/js/InspectorControlsResponsiveHelpers";
import { describe, test, expect, vi } from "vitest";
vi.mock("@wordpress/components", () => ({}));
vi.mock("@wordpress/block-editor", () => ({}));
vi.mock("@wordpress/data", () => ({}));

// The same toggle options the blocks use, widest first
const responsiveness = [
    { label: "Desktop", value: "desktop" },
    { label: "Tablet", value: "tablet" },
    { label: "Mobile", value: "mobile" },
];

/**
 * Calls useResponsiveStyles with a fake setAttributes, so we can see what it saves.
 * useResponsiveStyles uses no React hooks inside, so it can be called like a normal function.
 *
 * @param {Object} responsiveStyles  - The styles the block already has
 * @param {string} currentBreakpoint - The selected breakpoint
 * @return {Object} The helper functions plus the fake setAttributes
 */
function Setup(responsiveStyles, currentBreakpoint) {
    const setAttributes = vi.fn();
    const helpers = useResponsiveStyles({ responsiveStyles }, setAttributes, currentBreakpoint, responsiveness);
    return { ...helpers, setAttributes };
}

/**
 * Gets the responsiveStyles that setAttributes was called with the first time.
 *
 * @param {Function} setAttributes - The fake setAttributes from Setup()
 * @return {Object} The saved responsiveStyles
 */
function savedStyles(setAttributes) {
    return setAttributes.mock.calls[0][0].responsiveStyles;
}

describe("getResponsiveStyle", () => {
    test("returns the value on the current breakpoint", () => {
        const { getResponsiveStyle } = Setup({ tablet: { "font-size": "16px" } }, "tablet");
        expect(getResponsiveStyle("font-size")).toBe("16px");
    });

    test("falls back to the nearest larger breakpoint", () => {
        const styles = {
            desktop: { "font-size": "20px", color: "red" },
            tablet: { "font-size": "16px" },
        };
        const { getResponsiveStyle } = Setup(styles, "mobile");

        // Mobile has nothing, so tablet is used
        expect(getResponsiveStyle("font-size")).toBe("16px");
        // Tablet has nothing either, so desktop is used
        expect(getResponsiveStyle("color")).toBe("red");
    });

    test("never uses a smaller breakpoint", () => {
        const { getResponsiveStyle } = Setup({ mobile: { "font-size": "12px" } }, "desktop");
        expect(getResponsiveStyle("font-size")).toBe("");
    });

    test("returns an empty string when no breakpoint has the style", () => {
        const { getResponsiveStyle } = Setup({}, "mobile");
        expect(getResponsiveStyle("font-size")).toBe("");
    });

    test("reads child styles with /", () => {
        const { getResponsiveStyle } = Setup({ desktop: { p: { color: "blue" } } }, "desktop");
        expect(getResponsiveStyle("p/color")).toBe("blue");
    });

    test("only skips empty strings when checkForeEmpty is true", () => {
        const styles = {
            desktop: { "font-size": "20px" },
            tablet: { "font-size": "" },
        };
        const { getResponsiveStyle } = Setup(styles, "tablet");

        expect(getResponsiveStyle("font-size")).toBe("");
        expect(getResponsiveStyle("font-size", true)).toBe("20px");
    });
});

describe("setResponsiveStyle", () => {
    test("saves the style on the current breakpoint", () => {
        const { setResponsiveStyle, setAttributes } = Setup({ desktop: { color: "red" } }, "tablet");
        setResponsiveStyle("font-size", "16px");

        expect(savedStyles(setAttributes)).toEqual({
            desktop: { color: "red" },
            tablet: { "font-size": "16px" },
        });
    });

    test("saves child styles with /", () => {
        const { setResponsiveStyle, setAttributes } = Setup({}, "desktop");
        setResponsiveStyle("p/color", "blue");

        expect(savedStyles(setAttributes)).toEqual({
            desktop: { p: { color: "blue" } },
        });
    });

    test("saves the same value to several styles at once", () => {
        const { setResponsiveStyle, setAttributes } = Setup({}, "desktop");
        setResponsiveStyle(["padding-top", "padding-bottom"], "10px");

        expect(savedStyles(setAttributes)).toEqual({
            desktop: { "padding-top": "10px", "padding-bottom": "10px" },
        });
    });

    test("does not change the old styles object", () => {
        const oldStyles = { desktop: { p: { color: "red" } } };
        const { setResponsiveStyle } = Setup(oldStyles, "desktop");
        setResponsiveStyle("p/color", "blue");

        // React needs a new object, so the old one must stay the same
        expect(oldStyles).toEqual({ desktop: { p: { color: "red" } } });
    });
});

describe("resetResponsiveStyle", () => {
    test("removes the style from the current breakpoint only", () => {
        const styles = {
            desktop: { "font-size": "20px" },
            tablet: { "font-size": "16px", color: "red" },
        };
        const { resetResponsiveStyle, setAttributes } = Setup(styles, "tablet");
        resetResponsiveStyle("font-size");

        expect(savedStyles(setAttributes)).toEqual({
            desktop: { "font-size": "20px" },
            tablet: { color: "red" },
        });
    });

    test("removes several styles at once", () => {
        const styles = { desktop: { "padding-top": "10px", "padding-bottom": "10px", color: "red" } };
        const { resetResponsiveStyle, setAttributes } = Setup(styles, "desktop");
        resetResponsiveStyle(["padding-top", "padding-bottom"]);

        expect(savedStyles(setAttributes)).toEqual({
            desktop: { color: "red" },
        });
    });
});

describe("hasOwnResponsiveStyle", () => {
    test("is true when the current breakpoint has the style", () => {
        const { hasOwnResponsiveStyle } = Setup({ tablet: { "font-size": "16px" } }, "tablet");
        expect(hasOwnResponsiveStyle("font-size")).toBe(true);
    });

    test("is false when the style is only inherited", () => {
        const { hasOwnResponsiveStyle } = Setup({ desktop: { "font-size": "20px" } }, "tablet");
        expect(hasOwnResponsiveStyle("font-size")).toBe(false);
    });

    test("is false when the style is an empty string", () => {
        const { hasOwnResponsiveStyle } = Setup({ tablet: { "font-size": "" } }, "tablet");
        expect(hasOwnResponsiveStyle("font-size")).toBe(false);
    });
});
