import { Command } from "commander";

export function registerCommands(cli: Command, options: { prefix: string; plugin: string }) {

  cli
    .command(`anx tools ${options.prefix} image-to-text <file>`)
    .description("Extract text from an image.")
    .action((...args: unknown[]) => {
      console.log("Would run OCR image to text with args:", args);
    });

  cli
    .command(`anx tools ${options.prefix} pdf-to-text <file>`)
    .description("Extract text from a PDF.")
    .action((...args: unknown[]) => {
      console.log("Would run OCR pdf to text with args:", args);
    });

  cli
    .command(`anx tools ${options.prefix} scan-quality <file>`)
    .description("Score the quality of a scanned asset.")
    .action((...args: unknown[]) => {
      console.log("Would run OCR scan quality with args:", args);
    });

}
