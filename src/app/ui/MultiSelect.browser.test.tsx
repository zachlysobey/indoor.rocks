import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { MultiSelect, type MultiSelectOption } from "./MultiSelect";

const options: MultiSelectOption[] = [
  { value: "", text: "None", label: <em>None</em>, detail: "(4)" },
  { value: "apple", text: "Apple", detail: "(3)" },
  { value: "apricot", text: "Apricot" },
  { value: "banana", text: "Banana" },
];

// Defaults for Fruit's props, made once: in the parameters they'd be new on every render.
const noPicks: string[] = [];
const ignore = () => {};

// The select with its value in state, as a page would hold it, reporting each change.
function Fruit({ initial = noPicks, onChange = ignore }: { initial?: string[]; onChange?: (value: string[]) => void }) {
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

// A tall page that shrinks with each pick, like the gym list, with the box low enough that the
// list doesn't fit below it.
function Shrinking() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <>
      <div style={{ height: "85vh" }} />
      <MultiSelect label="Fruit" options={options} value={value} onChange={setValue} />
      <div style={{ height: `${300 - 100 * value.length}vh` }} />
    </>
  );
}

const box = page.getByRole("combobox", { name: "Fruit" });
// The list opens in a popover outside the component, so these look across the whole page.
const listed = () => page.getByRole("option").elements().map(option => option.textContent);
// Hidden too: while the list is open, React Aria hides the rest of the page from screen readers.
const pills = () =>
  page
    .getByRole("row", { includeHidden: true })
    .elements()
    .map(pill => pill.getAttribute("aria-label"));

describe("MultiSelect", () => {
  it("lists every option, with its label and detail, when the box gets focus", async () => {
    await render(<Fruit />);
    await expect.element(box).toHaveAttribute("placeholder", "Search fruit");
    await box.click();
    await expect.element(page.getByRole("option").first()).toBeVisible();
    expect(listed()).toEqual(["None(4)", "Apple(3)", "Apricot", "Banana"]);
    expect(page.getByRole("option").first().element().querySelector("em")?.textContent).toBe("None");
  });

  it("narrows the list to the options whose text matches what's typed", async () => {
    await render(<Fruit />);
    await userEvent.type(box, "ap");
    await expect.poll(listed).toEqual(["Apple(3)", "Apricot"]);
  });

  it("picks with the keyboard, keeping the list open for more", async () => {
    const onChange = vi.fn<(value: string[]) => void>();
    await render(<Fruit onChange={onChange} />);
    await userEvent.type(box, "ban");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["banana"]);
    await userEvent.type(box, "no");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["banana", ""]);
    expect(pills()).toEqual(["Banana", "None"]);
    await expect.element(box).toHaveAttribute("aria-expanded", "true");
  });

  it("unpicks an option picked again", async () => {
    const onChange = vi.fn<(value: string[]) => void>();
    await render(<Fruit initial={["apple"]} onChange={onChange} />);
    await box.click();
    const apple = page.getByRole("option", { name: /Apple/ });
    await expect.element(apple).toHaveAttribute("aria-selected", "true");
    await apple.click();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("shows each pick as a pill, which its remove button takes out", async () => {
    const onChange = vi.fn<(value: string[]) => void>();
    await render(<Fruit initial={["apple", "banana"]} onChange={onChange} />);
    expect(pills()).toEqual(["Apple", "Banana"]);
    await expect.element(box).not.toHaveAttribute("placeholder");
    await page.getByRole("row", { name: "Apple" }).getByRole("button", { name: /Remove/ }).click();
    expect(onChange).toHaveBeenLastCalledWith(["banana"]);
    expect(pills()).toEqual(["Banana"]);
  });

  it("takes out the last pick on Backspace in an empty box, but not while there's text", async () => {
    const onChange = vi.fn<(value: string[]) => void>();
    await render(<Fruit initial={["apple", "banana"]} onChange={onChange} />);
    await userEvent.type(box, "x");
    await userEvent.keyboard("{Backspace}");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith(["apple"]);
  });

  it("scrolls a long list within the space left below the box, keeping it on screen", async () => {
    // The box low enough that the list's full height doesn't fit below it.
    const many = Array.from({ length: 30 }, (_, i) => ({ value: `${i}`, text: `Fruit ${i}` }));
    await render(
      <>
        <div style={{ height: "75vh" }} />
        <MultiSelect label="Fruit" options={many} value={[]} onChange={() => {}} />
      </>,
    );
    await box.click();
    await userEvent.keyboard("{End}");
    const list = page.getByRole("listbox").element();
    expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    expect(page.getByRole("option", { name: "Fruit 29" }).element().getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    );
    await expect.element(box).toHaveAttribute("aria-expanded", "true");
  });

  it("types at 16px or more, so iOS doesn't zoom the page in on focus", async () => {
    await render(<Fruit />);
    expect(parseFloat(getComputedStyle(box.element()).fontSize)).toBeGreaterThanOrEqual(16);
  });

  it("stays below the box, and on screen, as picks change the page's length", async () => {
    document.body.style.position = "relative"; // as the site's is
    await render(<Shrinking />);
    await box.click();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await userEvent.type(box, "b");
    const list = page.getByRole("listbox").element().getBoundingClientRect();
    expect(list.top).toBeGreaterThanOrEqual(box.element().getBoundingClientRect().bottom);
    expect(list.top).toBeLessThan(window.innerHeight);
    expect(list.right).toBeLessThanOrEqual(window.innerWidth);
    expect(window.scrollY).toBe(0);
    await expect.element(box).toHaveValue("b");
    document.body.style.position = "";
  });
});
