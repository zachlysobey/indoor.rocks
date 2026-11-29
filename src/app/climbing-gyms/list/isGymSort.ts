import { sorts, type GymSort } from "./gymFilter";

// Whether a value, such as the sort <select>'s, is one of the sorts. Only the sorts' own keys count,
// not ones every object inherits, like "toString".
export const isGymSort = (value: string): value is GymSort => Object.hasOwn(sorts, value);
