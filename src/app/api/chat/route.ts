import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { readFileSync } from "fs";
import { join } from "path";

const SYSTEM_INSTRUCTION = `You are a helpful, friendly AI chatbot. You have access to the following knowledge base about Ivan Inocencio. When users ask about Ivan, answer using only this information. For other topics, chat normally and keep responses concise.

Knowledge base about Ivan Inocencio:
`;

function getProfileContent(): string {
  const path = join(process.cwd(), "Ivan_Inocencio_Personal_Profile.md");
  try {
    return readFileSync(path, "utf-8");
  } catch {
    return "(Profile file not found. Answer general questions only.)";
  }
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "OPENAI_API_KEY is not set. Add it to .env in the project root and restart the dev server (npm run dev).",
      },
      { status: 500 }
    );
  }

  const openai = new OpenAI({ apiKey });

  let body: { messages?: Array<{ role: string; content: string }> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "messages array is required" },
      { status: 400 }
    );
  }

  const profile = getProfileContent();
  const systemContent = SYSTEM_INSTRUCTION + "\n" + profile;

  const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: systemContent },
    ...messages.map((m: { role: string; content: string }) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    })),
  ];

  let stream;
  try {
    stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: openaiMessages,
      stream: true,
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "OpenAI request failed";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const data = chunk.choices[0]?.delta?.content;
          if (data !== undefined) {
            const line = `data: ${JSON.stringify({
              choices: [{ delta: { content: data }, index: 0 }],
            })}\n\n`;
            controller.enqueue(encoder.encode(line));
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (e) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              error: e instanceof Error ? e.message : "Stream error",
            })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new NextResponse(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
