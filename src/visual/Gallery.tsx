import type { ReactNode } from "react";
import { expect } from "vitest";
import { page } from "vitest/browser";
import styles from "./Gallery.module.css";

// A component's variants in one picture, each under its name, like a page of stories.
export function Gallery({ variants }: { variants: Record<string, ReactNode> }) {
  return (
    <div className={styles.gallery} data-testid="visual">
      {Object.entries(variants).map(([name, variant]) => (
        <figure key={name} className={styles.variant}>
          <figcaption className={styles.name}>{name}</figcaption>
          {variant}
        </figure>
      ))}
    </div>
  );
}

// A fixed-size space for one variant in a state reached by interacting, with room for anything it
// opens, like a popover, which renders outside the component but is still in the picture.
export function Stage({ height, children }: { height: number; children: ReactNode }) {
  return (
    <div className={styles.stage} style={{ height }} data-testid="visual">
      {children}
    </div>
  );
}

// Saves a picture of the rendered Gallery or Stage once it's stable, as `<name>.png`.
export async function screenshot(name: string) {
  await document.fonts.ready;
  await expect.element(page.getByTestId("visual")).toMatchScreenshot(name, {
    screenshotOptions: { animations: "disabled", caret: "hide" },
  });
}
