# Tests
Unit tests for the JS logic, using Vitest. Run them with `npm test` from the plugin folder.

Components aren't tested. Rendering them would need React Testing Library, jsdom and mocks of the WordPress components, which is out of scope for this plugin. You're free to add it if you need it.

If a tested file imports a `@wordpress/*` package, mock it at the top of the test: `vi.mock("@wordpress/components", () => ({}));`

Example (`tests/myHelper.test.js`):
```js
import { describe, test, expect, vi } from "vitest";
import { myFunction } from "../src/js/myHelper";
vi.mock("@wordpress/components", () => ({}));

describe("myFunction", () => {
    test("says what should happen", () => {
        expect(myFunction("input")).toBe("expected output");
    });
});
```
