import { generateCSS } from "../src/js/styleGenerator";
import { describe, test, expect } from "vitest";

const breakPoints = {
    "tablet": 980,
    "mobile": 768,
};

describe("generateCSS", () => {
    // ===================== BASICS =====================

    test("writes several styles in the order they are set", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "color": "green",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding-top:10px;color:green;");
    });

    test("puts tablet styles inside a media query", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                },
                tablet: {
                    "color": "green",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;@media(max-width:980px){color:green;}");
    });

    test("turns a child group into a nested rule", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                    ".otherColor": {
                        "color": "blue",
                    },
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;.otherColor{color:blue;}");
    });

    test("handles a child group inside another child group", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                    ".otherColor": {
                        "color": "blue",
                        "font-size": "12px",
                        "h2": {
                            "font-weight": "200",
                        },
                    },
                    "font-size": "10px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;.otherColor{color:blue;font-size:12px;h2{font-weight:200;}}font-size:10px;");
    });

    test("combines 4 equal padding sides into one value", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "padding-right": "10px",
                    "padding-bottom": "10px",
                    "padding-left": "10px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding:10px;");
    });

    // ===================== SHORTHAND LENGTHS =====================

    test("top = bottom and left = right gives 2 values", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "padding-right": "20px",
                    "padding-bottom": "10px",
                    "padding-left": "20px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding:10px 20px;");
    });

    test("left = right but top and bottom are different gives 3 values", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "padding-right": "20px",
                    "padding-bottom": "30px",
                    "padding-left": "20px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding:10px 20px 30px;");
    });

    test("left and right are different gives 4 values", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "padding-right": "20px",
                    "padding-bottom": "30px",
                    "padding-left": "40px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding:10px 20px 30px 40px;");
    });

    // ===================== WHEN NOT TO COMBINE =====================

    test("does not combine when only 3 sides are set", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "padding-right": "10px",
                    "padding-bottom": "10px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding-top:10px;padding-right:10px;padding-bottom:10px;");
    });

    test("keeps border-top as it is", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "border-top": "1px solid red",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("border-top:1px solid red;");
    });

    // ===================== OTHER BOX TYPES =====================

    test("combines 4 corners into border-radius", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "border-top-left-radius": "5px",
                    "border-top-right-radius": "5px",
                    "border-bottom-right-radius": "5px",
                    "border-bottom-left-radius": "5px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("border-radius:5px;");
    });

    test("combines 4 border widths into border-width", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "border-top-width": "1px",
                    "border-right-width": "1px",
                    "border-bottom-width": "1px",
                    "border-left-width": "1px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("border-width:1px;");
    });

    // ===================== EMPTY VALUES =====================

    test("skips empty values", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "",
                    "font-size": null,
                    "margin": "5px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("margin:5px;");
    });

    test("skips empty nested groups", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                    "p": {},
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;");
    });

    // ===================== NOT REPEATING VALUES =====================

    test("skips the media query when tablet has the same value as desktop", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                },
                tablet: {
                    "color": "red",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;");
    });

    test("skips mobile when it has the same value as tablet", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                },
                tablet: {
                    "color": "green",
                },
                mobile: {
                    "color": "green",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;@media(max-width:980px){color:green;}");
    });

    test("still writes mobile when it goes back to the desktop value", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                },
                tablet: {
                    "color": "green",
                },
                mobile: {
                    "color": "red",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;@media(max-width:980px){color:green;}@media(max-width:768px){color:red;}");
    });

    test("the same value in a child group is not seen as a repeat", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                    "p": {
                        "color": "red",
                    },
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;p{color:red;}");
    });

    // ===================== BREAKPOINTS =====================

    test("writes all breakpoints in order", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                },
                tablet: {
                    "color": "green",
                },
                mobile: {
                    "color": "blue",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;@media(max-width:980px){color:green;}@media(max-width:768px){color:blue;}");
    });

    test("skips a breakpoint without styles", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "color": "red",
                },
                mobile: {
                    "color": "blue",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("color:red;@media(max-width:768px){color:blue;}");
    });

    test("shorthand on desktop and a single side on tablet", () => {
        const attributes = {
            responsiveStyles: {
                desktop: {
                    "padding-top": "10px",
                    "padding-right": "10px",
                    "padding-bottom": "10px",
                    "padding-left": "10px",
                },
                tablet: {
                    "padding-top": "20px",
                },
            },
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("padding:10px;@media(max-width:980px){padding-top:20px;}");
    });

    test("returns an empty string when there are no styles", () => {
        const attributes = {
            responsiveStyles: {},
        };
        const css = generateCSS(attributes, breakPoints);
        expect(css).toBe("");
    });
});
