import { describe, test, expect, vi } from "vitest";
import { useDragHandle } from "../../../src/blocks/WPT-Posts/helpers/dragHandle";

// Simple stand-ins, so the rows still have a Button/Icon we can read the props of
vi.mock("@wordpress/components", () => ({ Button: "button", Icon: "span" }));
vi.mock("@wordpress/icons", () => ({ dragHandle: "drag-handle-icon" }));
// InspectorControlsHelper (for the colors) imports this one
vi.mock("@wordpress/block-editor", () => ({}));

// vi.mock runs before everything else, so shared values must be made with vi.hoisted
const fake = vi.hoisted(() => ({
    draggedKey: null,
    dragOrder: null,
    setDraggedKey: null,
    setDragOrder: null,
    calls: 0,
}));

// useState only works while React renders, so we fake it.
// useDragHandle always calls useState twice: 1st = draggedKey, 2nd = dragOrder
vi.mock("@wordpress/element", () => ({
    useState: () => {
        fake.calls++;
        if (fake.calls === 1) {
            return [fake.draggedKey, fake.setDraggedKey];
        }
        return [fake.dragOrder, fake.setDragOrder];
    },
}));

/**
 * A small post structure to test with.
 * image = linked, header = hidden, button = always a link
 *
 * @return {Object} A new post structure
 */
function makeStructure() {
    return {
        image: { nameInEditor: "Image", icon: "format-image", position: 1, visible: true, link: true },
        header: { nameInEditor: "Header", icon: "heading", position: 2, visible: false, link: false },
        button: { nameInEditor: "Button", icon: "button", position: 3, visible: true, link: "allways" },
    };
}

/**
 * Builds the rows with the given drag state.
 * The rows are React elements (objects), not HTML, so we read their props.
 *
 * @param {Object}      postStructure - The post structure
 * @param {string|null} draggedKey    - (Optional) The row being dragged
 * @param {Array|null}  dragOrder     - (Optional) The live order while dragging
 * @return {Object} The rows and the fake setAttributes
 */
function Setup(postStructure, draggedKey = null, dragOrder = null) {
    // Reset the fake state fore this test
    fake.calls = 0;
    fake.draggedKey = draggedKey;
    fake.dragOrder = dragOrder;
    fake.setDraggedKey = vi.fn();
    fake.setDragOrder = vi.fn();

    const setAttributes = vi.fn();
    const list = useDragHandle({ postStructure }, setAttributes);
    return { rows: list.props.children, setAttributes };
}

/**
 * Gets the keys of the rows, in the order they are shown.
 *
 * @param {Array} rows - The rows from Setup()
 * @return {Array} The keys, e.g. ["image", "header", "button"]
 */
function rowKeys(rows) {
    const keys = [];
    for (let i = 0; i < rows.length; i++) {
        keys.push(rows[i].key);
    }
    return keys;
}

/**
 * Finds the row with the given key.
 *
 * @param {Array}  rows - The rows from Setup()
 * @param {string} key  - The key of the row, e.g. "image"
 * @return {Object} The row
 */
function findRow(rows, key) {
    for (let i = 0; i < rows.length; i++) {
        if (rows[i].key === key) {
            return rows[i];
        }
    }
    return undefined;
}

/**
 * Finds a button in a row by its label.
 *
 * @param {Object} row   - One row
 * @param {string} label - "Show / hide" or "Link to post"
 * @return {Object|undefined} The button, or undefined if the row doesn't have it
 */
function findButton(row, label) {
    const children = row.props.children;
    for (let i = 0; i < children.length; i++) {
        // The link button is "false" when the part is always a link, so skip that
        if (children[i] && children[i].props && children[i].props.label === label) {
            return children[i];
        }
    }
    return undefined;
}

describe("useDragHandle - the rows", () => {
    test("shows the rows sorted by position", () => {
        const structure = makeStructure();
        structure.image.position = 3;
        structure.header.position = 1;
        structure.button.position = 2;

        const { rows } = Setup(structure);

        expect(rowKeys(rows)).toEqual(["header", "button", "image"]);
    });

    test("a hidden part is shown faded", () => {
        const { rows } = Setup(makeStructure());

        expect(findRow(rows, "header").props.style.opacity).toBe("0.5");
        expect(findRow(rows, "image").props.style.opacity).toBe("1");
    });

    test("a part that is always a link has no link button", () => {
        const { rows } = Setup(makeStructure());
        const buttonRow = findRow(rows, "button");

        expect(findButton(buttonRow, "Link to post")).toBeUndefined();
        // It can still be hidden
        expect(findButton(buttonRow, "Show / hide")).toBeDefined();
    });

    test("clicking show / hide toggles only that part", () => {
        const structure = makeStructure();
        const { rows, setAttributes } = Setup(structure);

        findButton(findRow(rows, "header"), "Show / hide").props.onClick();

        const saved = setAttributes.mock.calls[0][0].postStructure;
        expect(saved.header.visible).toBe(true);
        expect(saved.image.visible).toBe(true);
        // The old attributes must not be changed directly
        expect(structure.header.visible).toBe(false);
    });

    test("clicking the link button toggles the link", () => {
        const structure = makeStructure();
        const { rows, setAttributes } = Setup(structure);

        findButton(findRow(rows, "image"), "Link to post").props.onClick();

        const saved = setAttributes.mock.calls[0][0].postStructure;
        expect(saved.image.link).toBe(false);
        expect(structure.image.link).toBe(true);
    });
});

describe("useDragHandle - dragging", () => {
    test("drag start saves the key and the starting order", () => {
        // setDraggedKey is called inside a setTimeout, so we control the time
        vi.useFakeTimers();
        const { rows } = Setup(makeStructure());
        const event = { dataTransfer: { setData: vi.fn() } };

        findRow(rows, "header").props.onDragStart(event);

        expect(event.dataTransfer.setData).toHaveBeenCalledWith("text/plain", "header");
        expect(fake.setDragOrder).toHaveBeenCalledWith(["image", "header", "button"]);

        // Not set yet, it waits fore the timeout
        expect(fake.setDraggedKey).not.toHaveBeenCalled();
        vi.runAllTimers();
        expect(fake.setDraggedKey).toHaveBeenCalledWith("header");

        vi.useRealTimers();
    });

    test("dragging over another row moves the dragged row to its spot", () => {
        const { rows } = Setup(makeStructure(), "image", ["image", "header", "button"]);

        findRow(rows, "button").props.onDragEnter();

        expect(fake.setDragOrder).toHaveBeenCalledWith(["header", "button", "image"]);
    });

    test("dragging over its own row changes nothing", () => {
        const { rows } = Setup(makeStructure(), "image", ["image", "header", "button"]);

        findRow(rows, "image").props.onDragEnter();

        expect(fake.setDragOrder).not.toHaveBeenCalled();
    });

    test("while dragging, the rows follow the live order and the dragged row is hidden", () => {
        const { rows } = Setup(makeStructure(), "header", ["header", "image", "button"]);

        expect(rowKeys(rows)).toEqual(["header", "image", "button"]);
        expect(findRow(rows, "header").props.style.visibility).toBe("hidden");
        expect(findRow(rows, "image").props.style.visibility).toBe("visible");
    });

    test("drag end saves the new positions and resets the drag state", () => {
        const structure = makeStructure();
        const { rows, setAttributes } = Setup(structure, "button", ["button", "image", "header"]);

        findRow(rows, "button").props.onDragEnd();

        const saved = setAttributes.mock.calls[0][0].postStructure;
        expect(saved.button.position).toBe(1);
        expect(saved.image.position).toBe(2);
        expect(saved.header.position).toBe(3);
        // The old attributes must not be changed directly
        expect(structure.button.position).toBe(3);

        expect(fake.setDraggedKey).toHaveBeenCalledWith(null);
        expect(fake.setDragOrder).toHaveBeenCalledWith(null);
    });
});
