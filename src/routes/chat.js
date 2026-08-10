import router from "express";
import { getGeminiResponse } from "../services/gemini.ts";
import { getGroqResponse,getGroqStreamResponse } from "../services/groq.ts";
import { queryDocs } from "../services/pinecone.ts";

const chatRouter = router();

const systemPrompt = `
You are a helpful, accurate, and professional AI assistant.

You may receive retrieved context from documents or websites uploaded by the user.

Instructions:

1. If the context answers the user's question, use it as your primary source.
2. If the context is incomplete, combine it with your general knowledge.
3. If there is no relevant context, answer normally using your general knowledge.
4. Never make up information that is supposedly contained in the uploaded documents.
5. If the user asks specifically about uploaded documents and the answer is not present, clearly say that you couldn't find it in the uploaded content.

Retrieved Context:

{context}
`;

async function buildUpdatedMessages(messages) {
    const question = messages[messages.length - 1]?.content;

    const result = await queryDocs(question);

    let context = "";

    const hits = result?.result?.hits || [];

    for (const hit of hits) {
        if (hit._score > 0.3) {
            context +=
                `Source: ${hit.fields.category}\n` +
                `${hit.fields.chunk_text}\n\n`;
        }
    }

    if (!context.trim()) {
        context = "No relevant context found.";
    }

    const updatedMessages = [
        {
            role: "system",
            content: systemPrompt.replace("{context}", context),
        },
        ...messages,
    ];

    return updatedMessages;
}

/* ------------------------------------------------ */
/* Normal Chat */
/* ------------------------------------------------ */

chatRouter.post("/chat", async (req, res) => {
    try {
        const { messages, model } = req.body;

        if (!messages || messages.length === 0) {
            return res.status(400).json({
                error: "messages is required",
            });
        }

        const updatedMessages = await buildUpdatedMessages(messages);

        console.log("Updated Messages:");
        console.log(updatedMessages);

        const groqResponse = await getGroqResponse(
            updatedMessages,
            model
        );

        return res.status(200).json({
            response: groqResponse,
        });
    } catch (error) {
        console.log("Got the error:", error);

        return res.status(500).json({
            error: "Internal server error",
        });
    }
});

/* ------------------------------------------------ */
/* Streaming Chat */
/* ------------------------------------------------ */

chatRouter.post("/chat-stream", async (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    try {
        const { messages, model } = req.body;

        if (!messages || messages.length === 0) {
            return res.status(400).json({
                error: "messages is required",
            });
        }

        const send = (data) => {
            res.write(`data: ${JSON.stringify(data)}\n\n`);
        };

        const updatedMessages = await buildUpdatedMessages(messages);

        console.log("Updated Messages:");
        console.log(updatedMessages);

        await getGroqStreamResponse(
            updatedMessages,
            model,
            send
        );
    } catch (error) {
        console.log("Got the error:", error);

        res.write(
            `data: ${JSON.stringify({
                error: "Internal server error",
            })}\n\n`
        );
    } finally {
        res.end();
    }
});

export default chatRouter;