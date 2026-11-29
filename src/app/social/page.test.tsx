import { describe } from "vitest";
import { linkPageChecks } from "../linkPageChecks";
import ClimbingSocialMediaPage from "./page";

describe("climbing social media page", () => {
  linkPageChecks(ClimbingSocialMediaPage);
});
