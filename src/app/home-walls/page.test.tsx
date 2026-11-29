import { describe } from "vitest";
import { linkPageChecks } from "../linkPageChecks";
import HomeWallsPage from "./page";

describe("home walls page", () => {
  linkPageChecks(HomeWallsPage);
});
