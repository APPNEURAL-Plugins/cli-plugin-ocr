import fs from "node:fs";
import path from "node:path";
import { recognize } from "tesseract.js";

type ImageToTextOptions = {
  lang?: string;
  out?: string;
};

export default {
  command: "image-to-text <file>",
  description: "Extract text from an image file",

  async action(args: [string, ImageToTextOptions]) {
    console.log("[OCR] Running image-to-text...");

    const [file, options] = args;
    const opts = options || {};

    if (!file) {
      console.log("[OCR] Please provide an image file.");
      console.log("Example:");
      console.log("  ocr image-to-text ./sample.png");
      return;
    }

    const filePath = path.resolve(process.cwd(), file);

    if (!fs.existsSync(filePath)) {
      console.log(`[OCR] File not found: ${filePath}`);
      return;
    }

    const lang = opts.lang ?? "eng";

    console.log(`[OCR] Input file: ${filePath}`);
    console.log(`[OCR] Language: ${lang}`);
    console.log("[OCR] Starting OCR…");

    try {
      const result = await recognize(filePath, lang, {
        logger: (m: any) => {
          if (m.status && typeof m.progress === "number") {
            const pct = Math.round(m.progress * 100);
            console.log(`[OCR] ${m.status} ${pct}%`);
          }
        },
      });

      const text = (result.data.text || "").trim();

      console.log("[OCR] Output:");
      console.log(text || "(no text detected)");

      // 👉 yahan --out handle kar rahe hain
      if (opts.out) {
        const outPath = path.resolve(process.cwd(), opts.out);
        fs.writeFileSync(outPath, text, "utf8");
        console.log(`[OCR] Saved output to: ${outPath}`);
      }
    } catch (err) {
      console.error("[OCR] Error while running OCR:", err);
    }
  },
};
