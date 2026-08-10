# ChatGPT Clone — Backend

Backend service for a full-stack ChatGPT-style AI application. The backend provides APIs for AI chat, streaming responses, document ingestion, URL ingestion, and Retrieval-Augmented Generation (RAG).

The application combines Large Language Models with document retrieval so that users can ask questions using both general AI knowledge and information from their uploaded documents or provided URLs.

## ✨ Features

* 🤖 AI-powered chat
* ⚡ Streaming AI responses
* 💬 Chat API
* 📄 PDF/document ingestion
* 🌐 URL ingestion
* 🧠 Retrieval-Augmented Generation (RAG)
* 🔎 Semantic document retrieval
* 🗃️ Pinecone vector database integration
* 🔤 Document text extraction and processing
* 🤝 Groq and Google Gemini integration
* 🔐 Environment-based API configuration
* 🧪 Document processing and RAG tests

## 🏗️ Architecture

```text
                         ┌──────────────────┐
                         │     Frontend     │
                         │   ChatGPT Clone  │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │   Express API    │
                         └────────┬─────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
             ┌──────────────┐           ┌──────────────┐
             │  Chat Route  │           │Document Route│
             └──────┬───────┘           └──────┬───────┘
                    │                          │
                    ▼                          ▼
             ┌──────────────┐           ┌──────────────┐
             │ Groq / Gemini│           │Document      │
             │     LLM      │           │Processing    │
             └──────┬───────┘           └──────┬───────┘
                    │                          │
                    │                          ▼
                    │                   ┌──────────────┐
                    │                   │  Embeddings  │
                    │                   └──────┬───────┘
                    │                          │
                    │                          ▼
                    │                   ┌──────────────┐
                    │                   │   Pinecone   │
                    │                   │Vector Database│
                    │                   └──────┬───────┘
                    │                          │
                    └────────────┬─────────────┘
                                 ▼
                         ┌──────────────────┐
                         │   AI Response    │
                         └──────────────────┘
```

## 🛠️ Technologies

* **Node.js**
* **Express.js**
* **TypeScript / JavaScript**
* **Groq**
* **Google Gemini**
* **Pinecone**
* **LangChain**
* **Axios**
* **Cheerio**
* **Multer**
* **PDF processing**
* **Server-Sent Events (SSE)**

## 📁 Project Structure

```text
backend/
│
├── src/
│   │
│   ├── routes/
│   │   ├── chat.js
│   │   └── document.js
│   │
│   ├── services/
│   │   ├── documentLoader.ts
│   │   ├── documentProcessor.ts
│   │   ├── gemini.ts
│   │   ├── groq.ts
│   │   ├── pinecone.ts
│   │   ├── urlExtractor.js
│   │   └── urlIngestion.ts
│   │
│   └── tests/
│       ├── documentLoader.ts
│       ├── documentProcessor.ts
│       └── rag.ts
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/chatgpt-clone-backend.git
cd chatgpt-clone-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

Example:

```env
PORT=3000

GROQ_API_KEY=
GEMINI_API_KEY=
PINECONE_API_KEY=

```

Add any other environment variables required by your local configuration.

**Never commit `.env` to GitHub.**

### 4. Start the backend

Run the development server using the script configured in `package.json`.

For example:

```bash
npm run dev
```

The backend will normally run at:

```text
http://localhost:3000
```

## 🔌 API Routes

### Chat

The chat route handles communication between the frontend and the configured AI model.

```http
POST /chat
```

Example request:

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Explain artificial intelligence"
    }
  ],
  "model": "llama-3.3-70b-versatile"
}
```

The exact request format depends on the configuration implemented in `src/routes/chat.js`.

### Document Ingestion

The document route handles document/knowledge ingestion.

```http
POST /documents/ingest
```

Documents can be processed and converted into information that can later be retrieved during AI conversations.

### URL Ingestion

The backend also supports extracting content from URLs.

```text
URL
 │
 ▼
URL Extraction
 │
 ▼
Text Processing
 │
 ▼
Document Processing
 │
 ▼
Embeddings
 │
 ▼
Pinecone
```

## 🧠 RAG Pipeline

The backend implements a Retrieval-Augmented Generation workflow.

### Document ingestion

```text
PDF / URL
   │
   ▼
Document Loader
   │
   ▼
Text Extraction
   │
   ▼
Document Processor
   │
   ▼
Text Chunks
   │
   ▼
Embeddings
   │
   ▼
Pinecone
```

### Question answering

```text
User Question
      │
      ▼
   Embedding
      │
      ▼
Pinecone Similarity Search
      │
      ▼
Relevant Documents
      │
      ▼
Context + User Question
      │
      ▼
   LLM
      │
      ▼
Generated Answer
```

This allows the chatbot to generate responses using relevant information retrieved from the user's knowledge base.

## 📄 Document Processing

The backend separates document processing into dedicated services.

### `documentLoader.ts`

Responsible for loading and extracting content from supported documents.

### `documentProcessor.ts`

Processes extracted content before it is stored and used for retrieval.

### `urlExtractor.js`

Extracts useful text/content from web pages.

### `urlIngestion.ts`

Handles the URL ingestion workflow and connects URL content with the document processing pipeline.

## 🤖 AI Services

### Groq

`groq.ts` handles communication with the Groq API and configured language models.

### Google Gemini

`gemini.ts` provides integration with Google Gemini models for AI-related operations.

The application can therefore use configurable LLM services depending on the functionality being implemented.

## 🗃️ Pinecone

`pinecone.ts` handles integration with the Pinecone vector database.

Pinecone is used to store and retrieve vector representations of processed documents.

This enables semantic search instead of relying only on exact keyword matching.

## ⚡ Streaming

The backend supports streaming AI responses so that the frontend can display generated content progressively.

```text
Frontend
   │
   │ Chat Request
   ▼
Express Backend
   │
   ▼
AI Service
   │
   ├── Response chunk
   ├── Response chunk
   ├── Response chunk
   └── Final response
          │
          ▼
      Frontend UI
```

Streaming provides a more responsive chatbot experience.

## 🧪 Testing

The repository contains tests for document loading, document processing, and RAG functionality.

```text
src/tests/
│
├── documentLoader.ts
├── documentProcessor.ts
└── rag.ts
```

These tests help verify individual components of the document and retrieval pipeline before integrating them with the complete application.

## 🔐 Environment Variables

Example `.env.example`:

```env
PORT=3000

GROQ_API_KEY=
GEMINI_API_KEY=
PINECONE_API_KEY=

```

Keep actual API keys inside `.env`.

Never upload:

```text
.env
```

to GitHub.

## 🔗 Frontend

This backend is designed to work with a separate ChatGPT Clone frontend.


```

Run the backend and frontend separately during development.

```text
Frontend
http://localhost:5173

        │
        ▼

Backend
http://localhost:3000
```

## 🎯 Project Goals

This project was developed to explore practical implementation of:

* Generative AI
* Large Language Models
* RAG
* Vector databases
* Embeddings
* Semantic search
* Document processing
* PDF ingestion
* URL ingestion
* AI streaming
* REST API development
* Full-stack application architecture

## 📌 Future Improvements

Potential future improvements include:

* Authentication and user accounts
* Conversation persistence
* Multiple conversation threads
* Improved document chunking
* More embedding models
* More LLM providers
* Better source citations
* Production deployment
* Rate limiting and API security
* Improved automated testing

## 👩‍💻 Author

**Shweta Sinha**

