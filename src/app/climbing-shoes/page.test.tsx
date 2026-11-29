import { describe } from "vitest";
import { linkPageChecks } from "../linkPageChecks";
import ClimbingShoesPage from "./page";

describe("climbing shoes page", () => {
  linkPageChecks(ClimbingShoesPage);
});
