import { Command } from "commander";
import { registerCommands } from "./index.js";

const program = new Command();

program
  .name("ocr")
  .description("OCR Tools CLI")
  .version("0.1.0");

// Register all OCR commands
registerCommands(program, { prefix: "", plugin: "ocr" });

program.parse(process.argv);
