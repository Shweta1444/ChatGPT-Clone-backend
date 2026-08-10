import router from "express";
import multer from "multer";
import { PDFParse } from "pdf-parse";
import { Document } from "@langchain/core/documents";

import { splitDocuments } from "../services/documentProcessor.ts";
import { extractTextFromUrl } from "../services/urlExtractor.js";
import { ensureIndexAndUpsertDocs,clearKnowledge} from "../services/pinecone.ts";

const documentRouter = router();

const upload = multer({
  storage: multer.memoryStorage(),
});

documentRouter.post(
  "/documents/ingest",
  upload.single("pdf-file"),
  async (req, res) => {
    try {
      const docs = [];

      // -------------------------
      // PDF
      // -------------------------
      if (req.file) {
        const parser = new PDFParse({
          data: req.file.buffer,
        });

        const data = await parser.getText();

        docs.push(
          new Document({
            pageContent: data.text,
            metadata: {
              source: req.file.originalname,
              type: "pdf",
            },
          })
        );
      }

      // -------------------------
      // URL
      // -------------------------
      const url = req.body.url;

      if (url) {
        const websiteText = await extractTextFromUrl(url);

        docs.push(
          new Document({
            pageContent: websiteText,
            metadata: {
              source: url,
              type: "url",
            },
          })
        );
      }

      // -------------------------
      // Validation
      // -------------------------
      if (docs.length === 0) {
        return res.status(400).json({
          error:
            "Please provide a PDF, a URL, or both.",
        });
      }

      // -------------------------
      // Chunk everything
      // -------------------------
      const splitDocs = await splitDocuments(docs);

      // -------------------------
      // Store in Pinecone
      // -------------------------
      await ensureIndexAndUpsertDocs(splitDocs);

      res.status(200).json({
        message: "Knowledge ingested successfully.",
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        error: "Failed to ingest knowledge.",
      });
    }
  }
);
documentRouter.delete("/documents/clear", async (req, res) => {
    try {
        await clearKnowledge();

        return res.status(200).json({
            success: true,
            message: "Knowledge cleared successfully.",
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to clear knowledge.",
        });
    }
});

export default documentRouter;