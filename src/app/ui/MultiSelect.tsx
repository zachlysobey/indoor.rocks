"use client";

import type { KeyboardEvent, ReactNode } from "react";
import {
  Button,
  ComboBox,
  ComboBoxValue,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Tag,
  TagGroup,
  TagList,
} from "react-aria-components";
import styles from "./MultiSelect.module.css";

export type MultiSelectOption = {
  value: string;
  // What it's searched, announced and shown as a pill by.
  text: string;
  // How it shows in the list, if not as its text.
  label?: ReactNode;
  // Shown quietly after it in the list, like a count.
  detail?: ReactNode;
};

type Props = {
  label: string;
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
};

// A search box that picks any number of options from a list, showing each pick as a removable pill
// inside the box. Backspace in the empty box removes the last pick.
export function MultiSelect({ label, options, value, onChange, placeholder }: Props) {
  const removeLast = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && event.currentTarget.value === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <ComboBox
      className={styles.root}
      selectionMode="multiple"
      menuTrigger="focus"
      // As defaultItems, not items: React Aria filters only the items it doesn't think we control.
      defaultItems={options}
      value={value}
      onChange={keys => onChange(keys.map(String))}
    >
      <Label className={styles.label}>{label}</Label>
      <Group className={styles.field}>
        <ComboBoxValue<MultiSelectOption>>
          {({ selectedItems }) => (
            <TagGroup
              aria-label={`Selected ${label.toLowerCase()}`}
              className={styles.pills}
              onRemove={keys => onChange(value.filter(picked => !keys.has(picked)))}
            >
              <TagList items={selectedItems.filter(option => option != null)}>
                {option => (
                  <Tag id={option.value} textValue={option.text} className={styles.pill}>
                    {option.text}
                    <Button slot="remove" className={styles.remove}>
                      ×
                    </Button>
                  </Tag>
                )}
              </TagList>
            </TagGroup>
          )}
        </ComboBoxValue>
        <Input className={styles.input} placeholder={value.length ? undefined : placeholder} onKeyDown={removeLast} />
        <Button className={styles.toggle} aria-label="Show options">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </Button>
      </Group>
      {/* Always below. Flipped above, it's placed from the bottom of <body>, which moves as picks
          change the page's length, and the list jumps away. */}
      <Popover className={styles.popover} shouldFlip={false}>
        <ListBox<MultiSelectOption> className={styles.list} renderEmptyState={() => "No matches"}>
          {option => (
            <ListBoxItem id={option.value} textValue={option.text} className={styles.option}>
              <span className={styles.check} aria-hidden="true" />
              {option.label ?? option.text}
              {option.detail != null && <span className={styles.detail}>{option.detail}</span>}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
