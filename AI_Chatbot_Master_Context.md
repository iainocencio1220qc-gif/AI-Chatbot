# AI Chatbot Web App -- Master Context Document

**Project Owner:** Ivan Inocencio\
**Generated:** 2026-02-13

------------------------------------------------------------------------

# 1. Project Overview

## Purpose

This is a public-facing AI chatbot web application.

The chatbot will: - Chat conversationally - Answer questions - Be
powered by OpenAI - Be enhanced with uploaded knowledge files (RAG-style
retrieval) - Stream responses in real time - Have NO traditional backend
(no database, no authentication, no user accounts)

The system must be: - Extremely simple - Fast (edge deployed) - Clean
architecture - Maintainable by an AI coding agent

------------------------------------------------------------------------

# 2. High-Level Architecture

There is no traditional backend server. Instead, we use edge/serverless
infrastructure.

Architecture:

Browser\
→ Cloudflare Worker (serverless API proxy)\
→ OpenAI API\
→ Streamed response back to browser

No database.\
No login system.\
No persistent storage.

------------------------------------------------------------------------

# 3. Tech Stack

## Frontend

-   Next.js (App Router)
-   React
-   TypeScript preferred
-   Streaming chat UI

## Deployment Platform

-   Cloudflare Pages (frontend hosting)
-   Cloudflare Workers (API proxy)
-   Environment variables stored in Cloudflare

## Language

-   JavaScript / TypeScript

------------------------------------------------------------------------

# 4. OpenAI API Usage

## API Type

Use the modern OpenAI Responses API.

Recommended model: - gpt-4.1 (or current recommended general model)

## Streaming

-   Enable streaming (stream: true)
-   Use Server-Sent Events (SSE) or streaming fetch
-   Render tokens incrementally in UI

## Security

-   NEVER expose OpenAI API key in frontend
-   Store API key as Cloudflare environment variable
-   Worker handles all OpenAI communication

------------------------------------------------------------------------

# 5. Knowledge / "Training" Strategy

The model is NOT traditionally trained.

We use Retrieval-Augmented Generation (RAG).

## Recommended Approach: OpenAI File + Vector Store

Steps:

1.  Upload documents to OpenAI
2.  Create a Vector Store
3.  Attach files to the Vector Store
4.  On each user query:
    -   Model searches vector store
    -   Retrieves relevant chunks
    -   Uses retrieved content to answer

Advantages: - No external database needed - Fully managed by OpenAI -
Easily updateable knowledge base - Clean architecture

Fine-tuning is NOT recommended for storing knowledge.

------------------------------------------------------------------------

# 6. Application Structure

Single-page application.

Homepage includes: - Header - Chat message window - Input field -
Streaming response rendering

No: - User accounts - Authentication - Chat history persistence - Admin
panel

------------------------------------------------------------------------

# 7. Performance Goals

-   Fast initial load
-   Edge deployment
-   Streaming responses
-   Minimal dependencies
-   Clean UI

------------------------------------------------------------------------

# 8. Environment Requirements

Local development requires:

-   Node.js (LTS)
-   Git
-   Code editor (Cursor / VS Code)

Cloudflare setup requires:

-   Cloudflare account
-   GitHub account
-   OpenAI API key
-   Wrangler CLI (recommended)

------------------------------------------------------------------------

# 9. Deployment Flow

1.  Build Next.js app
2.  Create Cloudflare Worker for OpenAI proxy
3.  Store OpenAI key as environment variable
4.  Deploy frontend to Cloudflare Pages
5.  Connect Worker endpoint to frontend
6.  Enable streaming responses

------------------------------------------------------------------------

# 10. Design Principles

Keep everything:

-   Minimal
-   Simple
-   Fast
-   Secure
-   AI-agent maintainable
-   No overengineering

This system must remain lightweight and scalable.

------------------------------------------------------------------------

END OF DOCUMENT
