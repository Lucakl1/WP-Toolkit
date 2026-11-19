import { describe, test, expect, vi } from "vitest";
import { useSquaresButtons } from "../../../src/blocks/WPT-Table/helpers/squareGrid";
vi.mock("@wordpress/components", () => ({}));
vi.mock("@wordpress/block-editor", () => ({}));

// useState only works while React renders, so we fake it.
// It returns the start value, so "hovered" is always null (nothing is hovered).
vi.mock("@wordpress/element", () => ({
    useState: (startValue) => [startValue, vi.fn()],
}));

/**
 * Builds the grid for a table of the given size.
 * squaresButtons returns React elements (objects), not HTML, so we read their props.
 *
 * @param {number}   rows          - The table's rows
 * @param {number}   columns       - The table's columns
 * @param {boolean}  addAllSquears - true for the full 10 x 10 grid, false for the small toolbar grid
 * @param {Function} setAttributes - (Optional) A fake setAttributes
 * @return {Object} The grid element, its style and its squares
 */
function buildGrid(rows, columns, addAllSquears, setAttributes = vi.fn()) {
    const { squaresButtons } = useSquaresButtons({ rows, columns }, setAttributes);
    const grid = squaresButtons(addAllSquears);
    return { style: grid.props.style, squares: grid.props.children };
}

describe("squaresButtons", () => {
    test("shows the full 10 x 10 grid in the settings", () => {
        const { style, squares } = buildGrid(2, 3, true);

        expect(squares.length).toBe(100);
        expect(style.gridTemplateColumns).toBe("repeat(10, 1fr)");
    });

    test("the small grid shows at least 5 rows and 5 columns", () => {
        const { style, squares } = buildGrid(2, 3, false);

        // 5 x 5 squares, each 20px wide
        expect(squares.length).toBe(25);
        expect(style.gridTemplateColumns).toBe("repeat(5, 1fr)");
    });

    test("the small grid grows one bigger than the table", () => {
        const { style, squares } = buildGrid(6, 7, false);

        // 7 rows x 8 columns
        expect(squares.length).toBe(56);
        expect(style.gridTemplateColumns).toBe("repeat(8, 1fr)");
    });

    test("the small grid never gets bigger than 10 x 10", () => {
        const { squares } = buildGrid(20, 20, false);

        expect(squares.length).toBe(100);
    });

    test("the big grid never gets bigger than 10 x 10", () => {
        const { squares } = buildGrid(20, 20, true);

        expect(squares.length).toBe(100);
    });

    test("clicking a square sets the table size", () => {
        const setAttributes = vi.fn();
        const { squares } = buildGrid(2, 2, true, setAttributes);

        // Expecting all squares to be there
        expect(squares.length).toBe(100);

        // Find the square on 3 row x 4 column and click it
        let square;
        for (let i = 0; i < squares.length; i++) {
            if (squares[i].props["aria-label"] === "3 x 4") {
                square = squares[i];
            }
        }
        square.props.onClick();

        expect(setAttributes).toHaveBeenCalledWith({ columns: 4 });
        expect(setAttributes).toHaveBeenCalledWith({ rows: 3 });
    });
});
