import { describe } from "vitest";
import { linkPageChecks } from "../linkPageChecks";
import SystemBoardsPage from "./page";

describe("system boards page", () => {
  linkPageChecks(SystemBoardsPage);
});
