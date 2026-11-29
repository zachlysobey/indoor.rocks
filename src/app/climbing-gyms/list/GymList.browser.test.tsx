import { expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { getData } from "../../getData";
import { GymList } from "./GymList";

it("types at 16px or more in every box and dropdown, so iOS doesn't zoom the page in on focus", async () => {
  await render(<GymList gyms={getData().climbingGyms} />);
  await page.getByText("Filters").click();
  const fields = [...document.querySelectorAll("input:not([type=checkbox]), select")];
  expect(fields.length).toBeGreaterThanOrEqual(4); // search, sort, country, chain
  for (const field of fields) expect(parseFloat(getComputedStyle(field).fontSize)).toBeGreaterThanOrEqual(16);
});
