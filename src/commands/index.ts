import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { Command } from "commander";
import { createWorker } from 'tesseract.js';
import pdfParse = require('pdf-parse');
import sharp from 'sharp';

type CommandVariant = "prefixed" | "shortcut";

function handleError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(chalk.red(`[ocr] ${message}`));
  process.exitCode = 1;
}

async function extractTextFromImage(filePath: string): Promise<string> {
  const worker = await createWorker('eng');
  try {
    const { data: { text } } = await worker.recognize(filePath);
    return text;
  } finally {
    await worker.terminate();
  }
}

async function extractTextFromPdf(filePath: string): Promise<string> {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await (pdfParse as any)(dataBuffer);
  return data.text;
}

async function scoreScanQuality(filePath: string): Promise<number> {
  try {
    const metadata = await sharp(filePath).metadata();
    // Simple quality score based on resolution (DPI) and file size
    const dpi = metadata.density || 72;
    const fileSize = fs.statSync(filePath).size;
    const score = Math.min(100, (dpi / 300) * 50 + (fileSize / 1000000) * 50); // Arbitrary formula
    return Math.round(score);
  } catch {
    return 0; // If not an image, score 0
  }
}

function registerOcrCommand(
  cli: Command,
  prefix: string,
  pattern: string,
  description: string,
  configure: (command: Command, variant: CommandVariant) => void,
) {
  // Register commands directly, ignore prefix
  if (!cli.commands.some(cmd => cmd.name() === pattern.split(' ')[0])) {
    const command = cli.command(pattern);
    command.description(description);
    configure(command, "prefixed");
  }
}

export function registerCommands(cli: Command, options: { prefix: string; plugin: string }) {
  registerOcrCommand(
    cli,
    "",
    "image-to-text <file>",
    "Extract text from an image.",
    (command) => {
      command.action(async (filePath: string) => {
        try {
          if (!fs.existsSync(filePath)) {
            throw new Error(`File does not exist: ${filePath}`);
          }
          console.log(chalk.bold(`Extracting text from image: ${filePath}`));
          const text = await extractTextFromImage(filePath);
          console.log(text);
        } catch (error) {
          handleError(error);
        }
      });
    },
  );

  registerOcrCommand(
    cli,
    "",
    "pdf-to-text <file>",
    "Extract text from a PDF.",
    (command) => {
      command.action(async (filePath: string) => {
        try {
          if (!fs.existsSync(filePath)) {
            throw new Error(`File does not exist: ${filePath}`);
          }
          console.log(chalk.bold(`Extracting text from PDF: ${filePath}`));
          const text = await extractTextFromPdf(filePath);
          console.log(text);
        } catch (error) {
          handleError(error);
        }
      });
    },
  );

  registerOcrCommand(
    cli,
    "",
    "scan-quality <file>",
    "Score the quality of a scanned asset.",
    (command) => {
      command.action(async (filePath: string) => {
        try {
          if (!fs.existsSync(filePath)) {
            throw new Error(`File does not exist: ${filePath}`);
          }
          console.log(chalk.bold(`Scoring quality of: ${filePath}`));
          const score = await scoreScanQuality(filePath);
          console.log(`Quality score: ${score}/100`);
        } catch (error) {
          handleError(error);
        }
      });
    },
  );
}
