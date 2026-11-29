import { useState } from "react";
import { describe, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Gallery, Stage, screenshot } from "../../visual/Gallery";
import { MultiSelect, type MultiSelectOption } from "./MultiSelect";

const options: MultiSelectOption[] = [
  { value: "", text: "None", label: <em>None</em>, detail: "(4)" },
  { value: "ma", text: "Massachusetts", detail: "(12)" },
  { value: "nh", text: "New Hampshire", detail: "(3)" },
  { value: "nj", text: "New Jersey" },
  { value: "ny", text: "New York", detail: "(31)" },
  { value: "ri", text: "Rhode Island" },
];

// A default prop's [] would be a new array on every render.
const noPicks: string[] = [];

function Region({ initial = noPicks, placeholder = "Search regions" }: { initial?: string[]; placeholder?: string }) {
  const [value, setValue] = useState(initial);
  return <MultiSelect label="Region" placeholder={placeholder} options={options} value={value} onChange={setValue} />;
}

const box = page.getByRole("combobox", { name: "Region" });

describe("MultiSelect", () => {
  test("variants", async () => {
    await render(
      <Gallery
        variants={{
          empty: <Region />,
          "no placeholder": <Region placeholder="" />,
          "some picks": <Region initial={["ma", "ny"]} />,
          "picks that wrap": <Region initial={["", "ma", "nh", "nj", "ny", "ri"]} />,
        }}
      />,
    );
    await screenshot("variants");
  });

  test("open", async () => {
    await render(
      <Stage height={320}>
        <Region initial={["ny"]} />
      </Stage>,
    );
    await box.click();
    await screenshot("open");
  });

  test("filtered", async () => {
    await render(
      <Stage height={240}>
        <Region />
      </Stage>,
    );
    await userEvent.type(box, "new");
    await screenshot("filtered");
  });

  test("no matches", async () => {
    await render(
      <Stage height={120}>
        <Region />
      </Stage>,
    );
    await userEvent.type(box, "zzz");
    await screenshot("no matches");
  });
});
