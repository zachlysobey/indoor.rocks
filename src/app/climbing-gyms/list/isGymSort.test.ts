import { describe, expect, it } from "vitest";
import { sorts } from "./gymFilter";
import { isGymSort } from "./isGymSort";

describe("isGymSort", () => {
  it("accepts each sort", () => {
    for (const sort of Object.keys(sorts)) expect(isGymSort(sort), sort).toBe(true);
  });

  it("rejects anything else, including keys every object inherits", () => {
    for (const value of ["", "Region", "toString", "constructor", "__proto__"]) expect(isGymSort(value), value).toBe(false);
  });
});
