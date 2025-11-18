import { Command } from "commander";
import { registerCommands } from "./commands/index.js";

const plugin = {
  name: "ocr",
  version: "0.1.0",
  install(cli: Command) {
    let toolsCmd = cli.commands.find((cmd: Command) => cmd.name() === "tools");
    if (!toolsCmd) {
      toolsCmd = cli.command("tools");
    }
    let ocrCmd = toolsCmd.commands.find((cmd: Command) => cmd.name() === "ocr");
    if (!ocrCmd) {
      ocrCmd = toolsCmd.command("ocr");
    }
    registerCommands(ocrCmd, { prefix: "", plugin: "ocr" });
  },
};

export default plugin;
import { Command } from "commander";
import { registerCommands } from "./commands/index.js";

export default {
  name: "ocr",
  version: "0.1.0",
  install(cli: Command) {
    registerCommands(cli, { prefix: "ocr", plugin: "ocr" });
  },
};
