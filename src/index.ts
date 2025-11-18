import { Command } from "commander";
import { registerCommands } from "./commands/index.js";

export default {
  name: "ocr",
  version: "0.1.0",
  install(cli: Command) {
    registerCommands(cli, { prefix: "ocr", plugin: "ocr" });
  },
};
