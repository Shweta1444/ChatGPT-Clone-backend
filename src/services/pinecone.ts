import { Pinecone } from "@pinecone-database/pinecone";
import { Document } from "@langchain/core/documents";
import dotenv from "dotenv";
import { randomUUID } from "crypto";

dotenv.config();

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY || "",
});

const indexName = "rag-project";
const namespace = "Anuj";

/**
 * Creates the Pinecone index if it doesn't already exist.
 */
async function ensureIndexExists() {
    const existingIndexes = await pc.listIndexes();

    const indexExists = existingIndexes.indexes
        ?.map((index) => index.name)
        .includes(indexName);

    if (!indexExists) {
        console.log(`Creating Pinecone index "${indexName}"...`);

        await pc.createIndexForModel({
            name: indexName,
            cloud: "aws",
            region: "us-east-1",
            embed: {
                model: "llama-text-embed-v2",
                fieldMap: {
                    text: "chunk_text",
                },
            },
            waitUntilReady: true,
        });

        console.log("Pinecone index created successfully.");
    }
}

/**
 * Splits records into batches and uploads them.
 */
export const ensureIndexAndUpsertDocs = async (
    docs: Document[]
) => {
    try {
        await ensureIndexExists();

        const index = pc.index(indexName).namespace(namespace);

        const pineconeRecords = docs.map((doc) => ({
            id: randomUUID(),
            chunk_text: doc.pageContent,
            category: doc.metadata?.source || "unknown",
        }));

        console.log(
            `Uploading ${pineconeRecords.length} records to Pinecone...`
        );

        const batchSize = 96;

        for (
            let i = 0;
            i < pineconeRecords.length;
            i += batchSize
        ) {
            const batch = pineconeRecords.slice(
                i,
                i + batchSize
            );

            console.log(
                `Uploading batch ${Math.floor(i / batchSize) + 1
                } (${batch.length} records)`
            );

            await index.upsertRecords({
                records: batch,
            });
        }

        console.log("Knowledge uploaded successfully.");
    } catch (error) {
        console.error("Error uploading documents:", error);
        throw error;
    }
};

/**
 * Searches Pinecone using semantic search.
 */
export const queryDocs = async (query: string) => {
    try {
        const index = pc.index(indexName).namespace(namespace);

        const results = await index.searchRecords({
            query: {
                topK: 3,
                inputs: {
                    text: query,
                },
            },
        });

        console.log("\n========== Search Results ==========");

        results.result.hits.forEach((hit) => {
            const fields = hit.fields as {
                category?: string;
                chunk_text?: string;
            };

            console.log({
                id: hit._id,
                score: hit._score,
                category: fields.category,
            });
        });

        console.log("====================================\n");

        return results;
    } catch (error) {
        console.error("Error querying Pinecone:", error);
        throw error;
    }
};

/**
 * Delete all vectors from the namespace
 */
export const clearKnowledge = async () => {
    try {
        const index = pc.index(indexName);

        // Delete the namespace
     await pc.index(indexName).deleteNamespace(namespace);

        console.log("Knowledge cleared successfully.");
    } catch (error) {
        console.error("Error clearing knowledge:", error);
        throw error;
    }
};