// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MultiSelect, type MultiSelectOption } from "./MultiSelect";

const options: MultiSelectOption[] = [
  { value: "", text: "None", label: <em>None</em>, detail: "(4)" },
  { value: "apple", text: "Apple", detail: "(3)" },
  { value: "apricot", text: "Apricot" },
  { value: "banana", text: "Banana" },
];

// The select with its value in state, as a page would hold it, reporting each change.
function Fruit({ initial = [], onChange = () => {} }: { initial?: string[]; onChange?: (value: string[]) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <MultiSelect
      label="Fruit"
      placeholder="Search fruit"
      options={options}
      value={value}
      onChange={next => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

const box = () => screen.getByRole("combobox", { name: "Fruit" });
const listed = () => screen.queryAllByRole("option").map(option => option.textContent);
// Hidden too: while the list is open, React Aria hides the rest of the page from screen readers.
const pills = () => screen.queryAllByRole("row", { hidden: true }).map(pill => pill.getAttribute("aria-label"));

afterEach(cleanup);

describe("MultiSelect", () => {
  it("lists every option, with its label and detail, when the box gets focus", async () => {
    render(<Fruit />);
    expect(box()).toHaveProperty("placeholder", "Search fruit");
    await userEvent.click(box());
    expect(listed()).toEqual(["None(4)", "Apple(3)", "Apricot", "Banana"]);
    expect(within(screen.getAllByRole("option")[0]).getByText("None").tagName).toBe("EM");
  });

  it("narrows the list to the options whose text matches what's typed", async () => {
    render(<Fruit />);
    await userEvent.type(box(), "ap");
    expect(listed()).toEqual(["Apple(3)", "Apricot"]);
  });

  it("picks with the keyboard, keeping the list open for more", async () => {
    const onChange = vi.fn();
    render(<Fruit onChange={onChange} />);
    await userEvent.type(box(), "ban{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["banana"]);
    await userEvent.clear(box());
    await userEvent.type(box(), "no{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["banana", ""]);
    expect(pills()).toEqual(["Banana", "None"]);
    expect(box().getAttribute("aria-expanded")).toBe("true");
  });

  it("unpicks an option picked again", async () => {
    const onChange = vi.fn();
    render(<Fruit initial={["apple"]} onChange={onChange} />);
    await userEvent.click(box());
    expect(screen.getByRole("option", { name: /Apple/ }).getAttribute("aria-selected")).toBe("true");
    await userEvent.click(screen.getByRole("option", { name: /Apple/ }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("shows each pick as a pill, which its remove button takes out", async () => {
    const onChange = vi.fn();
    render(<Fruit initial={["apple", "banana"]} onChange={onChange} />);
    expect(pills()).toEqual(["Apple", "Banana"]);
    expect(box()).toHaveProperty("placeholder", "");
    await userEvent.click(within(screen.getByRole("row", { name: "Apple" })).getByRole("button", { name: /Remove/ }));
    expect(onChange).toHaveBeenLastCalledWith(["banana"]);
    expect(pills()).toEqual(["Banana"]);
  });

  it("takes out the last pick on Backspace in an empty box, but not while there's text", async () => {
    const onChange = vi.fn();
    render(<Fruit initial={["apple", "banana"]} onChange={onChange} />);
    await userEvent.type(box(), "x{Backspace}");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith(["apple"]);
  });
});
