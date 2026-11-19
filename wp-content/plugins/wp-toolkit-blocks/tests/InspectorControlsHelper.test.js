import { cleanValue, toKebabCase, format } from "../src/js/InspectorControlsHelper";
import { describe, test, expect, vi } from "vitest";
vi.mock("@wordpress/components", () => ({}));
vi.mock("@wordpress/block-editor", () => ({}));

describe("cleanValue", () => {
    test("removes leading zeros", () => {
        expect(cleanValue("010")).toBe("10");
        expect(cleanValue("00100")).toBe("100");
    });

    test("keeps a single zero before a decimal", () => {
        expect(cleanValue("0.5")).toBe("0.5");
        expect(cleanValue("00.5")).toBe("0.5");
        expect(cleanValue("000000.5")).toBe("0.5");
    });

    test("keeps a value that is only zero", () => {
        expect(cleanValue("0")).toBe("0");
        expect(cleanValue("0px")).toBe("0px");
    });

    test("trims spaces", () => {
        expect(cleanValue("  20px ")).toBe("20px");
    });

    test("turns numbers into strings", () => {
        expect(cleanValue(5)).toBe("5");
    });

    test("returns an empty string for empty values", () => {
        expect(cleanValue(undefined)).toBe("");
        expect(cleanValue(null)).toBe("");
        expect(cleanValue("")).toBe("");
        expect(cleanValue("   ")).toBe("");
    });

    test("returns the default value for empty values", () => {
        expect(cleanValue(undefined, "10px")).toBe("10px");
        expect(cleanValue(null, "10px")).toBe("10px");
        expect(cleanValue("", "10px")).toBe("10px");
        expect(cleanValue("   ", "10px")).toBe("10px");
    });
});

describe("format", () => {
    test("adds px to a number when no suffix is given", () => {
        expect(format(10)).toBe("10px");
    });

    test("adds the suffix to a number written as a string", () => {
        expect(format("10")).toBe("10px");
    });

    test("leaves a value that is not a number unchanged", () => {
        expect(format("test")).toBe("test");
    });

    test("uses the given suffix instead of px", () => {
        expect(format(10, "rem")).toBe("10rem");
    });

    test("leaves an empty value empty", () => {
        expect(format("", "rem")).toBe("");
    });
});

describe("toKebabCase", () => {
    test("adds a dash between a letter and a number", () => {
        expect(toKebabCase("h1")).toBe("h-1");
    });

    test("adds a dash between a number and a letter", () => {
        expect(toKebabCase("2xl")).toBe("2-xl");
    });

    test("turns camelCase into kebab-case", () => {
        expect(toKebabCase("bigTitle")).toBe("big-title");
    });

    test("leaves an already kebab-cased slug alone", () => {
        expect(toKebabCase("x-large")).toBe("x-large");
    });
});
