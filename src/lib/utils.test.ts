import { describe, expect, it } from "vitest";

import { cn } from "./utils";

describe("cn", () => {
  it("joins truthy class names", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("drops falsy and conditional values", () => {
    expect(cn("text-sm", false, null, undefined, "", "font-bold")).toBe(
      "text-sm font-bold",
    );
  });

  it("resolves conflicting Tailwind utilities in favour of the last one", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("supports arrays and object syntax like clsx", () => {
    expect(cn(["p-2", "m-1"], { hidden: false, block: true })).toBe(
      "p-2 m-1 block",
    );
  });

  it("returns an empty string when given no meaningful input", () => {
    expect(cn()).toBe("");
    expect(cn(false, null, undefined)).toBe("");
  });
});
