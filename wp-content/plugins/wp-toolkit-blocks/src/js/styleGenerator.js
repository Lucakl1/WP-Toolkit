/**
 * Finds out if a style is one side/corner of a box style, and which shorthand it belongs to.
 *
 * @param {string} styleName - The CSS property, e.g. "padding-top"
 * @return {Object|null} { shorthand, index } or null if it isn't a box style
 */
function getBoxSide(styleName) {
    const sides = ["top", "right", "bottom", "left"];
    const corners = ["top-left", "top-right", "bottom-right", "bottom-left"];
    const parts = styleName.split("-");

    // Corners, e.g. "border-top-left-radius" --> "border-radius"
    const corner = `${parts[1]}-${parts[2]}`;
    if (parts.length >= 4 && corners.includes(corner)) {
        // "border" + "-" + "radius"
        const shorthand = parts[0] + "-" + parts[3];
        const index = corners.indexOf(corner);
        return { shorthand, index };
    }

    if (sides.includes(parts[1])) {
        //styles like "border-top" is a shorthand ("1px solid red") and will not be acounted fore in the styles
        //styles like border-top-width is linger the 2 in .lenght
        if (parts[0] === "border" && parts.length === 2) {
            return null;
        }
        //Check if the style is border-top-width we dont need the middle part anymore
        const shorthand = parts.length === 3 ? parts[0] + "-" + parts[2] : parts[0];
        const index = sides.indexOf(parts[1]);
        return { shorthand, index };
    }

    return null;
}

/**
 * Makes the shortest possible shorthand from 4 values
 *
 * @param {Array} values - The 4 values, e.g. [top, right, bottom, left]
 * @return {string} The shortest shorthand value
 */
function shortestShorthand(values) {
    const [top, right, bottom, left] = values;

    // Left and right are different --> all 4 values are needed
    if (left !== right) {
        return `${top} ${right} ${bottom} ${left}`;
    }
    // Left and right are the same, but top and bottom are different --> 3 values
    if (top !== bottom) {
        return `${top} ${right} ${bottom}`;
    }
    // Top = bottom and left = right, but the two pairs are different --> 2 values
    if (top !== right) {
        return `${top} ${right}`;
    }
    // All 4 are the same --> 1 value
    return top;
}
// ######################### /\ helpers to the style generator /\ ##############################

/**
 * Generates css
 * Requed in the block.json attributes to have "responsiveStyles" then under each breakpoint
 * it will take the name literall and add it as css, even tho it isn't a valid css
 *
 * Box styles (padding-top, border-top-left-radius...) are combined into the shortest shorthand
 * when all 4 sides/corners are set on the same level, e.g. "padding:10px 20px;"
 *
 * @param {Object} attributes  - The block's attributes (needs breakPoints and responsiveStyles)
 * @param {Object} breakPoints - breakPoints attribute, mapping each breakpoint name to its width (e.g. { tablet: 1024, mobile: 768 })
 * @return {string} The generated CSS.
 */
function generateCSS(attributes, breakPoints) {
    let css = "";

    const existingStyles = [];
    // key is the full path (e.g. "p/font-size"), so "font-size" and "p/font-size" don't overwrite each other
    function addCSS(key, style, value) {
        if (existingStyles[key] === value) {
            return "";
        }
        existingStyles[key] = value;
        return `${style}:${value};`;
    }

    /**
     * Turns one level of styles into CSS. A child group becomes a nested rule:
     * { "font-size": "20px", "p": { "color": "red" } } --> "font-size:20px;p{color:red;}"
     * { "p": { "color": "red", "font-size": "16px" } } --> "p{color:red;font-size:16px}"
     *
     * @param {Object} styles - The styles on this level
     * @param {string} parent - The path of the groups we are inside, e.g. "p/" (empty on the top level)
     * @return {string} The CSS for this level and everything inside it
     */
    function buildStyles(styles, parent) {
        let tempCSS = "";
        const boxGroups = {};

        // Collect styles able to be put into a shorthand
        for (const [styleName, value] of Object.entries(styles)) {
            if (value === "" || value === null || value === undefined || typeof value === "object") {
                continue;
            }

            const boxSide = getBoxSide(styleName);
            if (boxSide === null) {
                continue;
            }

            if (boxGroups[boxSide.shorthand] === undefined) {
                boxGroups[boxSide.shorthand] = ["", "", "", ""];
            }
            boxGroups[boxSide.shorthand][boxSide.index] = value;
        }

        // Shorthands that have already been added
        const addedShorthands = [];

        // Turn styles into CSS
        for (const [styleName, value] of Object.entries(styles)) {
            if (value === "" || value === null || value === undefined) {
                continue;
            }

            // A child group, e.g. "p": { "color": "red" }
            // A recursion call on itself
            if (typeof value === "object") {
                // Build the CSS inside the group the same way, one level deeper
                const childCSS = buildStyles(value, `${parent}${styleName}/`);

                // Skip empty groups, e.g. "p": {} left behind by a reset
                if (childCSS !== "") {
                    tempCSS += `${styleName}{${childCSS}}`;
                }
                continue;
            }

            //Find out if is has a shorthand form and checks weather the last check found all 4 longforms
            const boxSide = getBoxSide(styleName);
            if (boxSide !== null && !boxGroups[boxSide.shorthand].includes("")) {
                if (!addedShorthands.includes(boxSide.shorthand)) {
                    addedShorthands.push(boxSide.shorthand);
                    const shorthandValue = shortestShorthand(boxGroups[boxSide.shorthand]);
                    tempCSS += addCSS(parent + boxSide.shorthand, boxSide.shorthand, shorthandValue);
                }
                continue;
            }

            tempCSS += addCSS(parent + styleName, styleName, value);
        }
        return tempCSS;
    }

    const resposiveStyle = attributes.responsiveStyles;
    function generator(stylesName) {
        const listOfStyles = attributes.responsiveStyles?.[stylesName];
        if (listOfStyles === undefined || listOfStyles === null || listOfStyles === "") {
            return "";
        }

        return buildStyles(listOfStyles, "");
    }
    css = generator(Object.keys(resposiveStyle)[0]);

    for (const [breakpoint, value] of Object.entries(breakPoints)) {
        const tempCSS = generator(breakpoint);
        if (tempCSS === null || tempCSS === "") {
            continue;
        }
        css += `@media(max-width:${value}px){${tempCSS}}`;
    }

    return css;
}
export { generateCSS };
