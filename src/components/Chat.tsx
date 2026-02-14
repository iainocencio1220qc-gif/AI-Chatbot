"use client";

import { useState, useRef, useEffect } from "react";

export type Message = { role: "user" | "assistant"; content: string };

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsStreaming(true);

    const apiUrl =
      process.env.NEXT_PUBLIC_CHAT_API_URL || "/api/chat";

    let res: Response;
    try {
      res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
    } catch (fetchErr) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            fetchErr instanceof Error
              ? `Network error: ${fetchErr.message}`
              : "Network error. Is the dev server running?",
        },
      ]);
      setIsStreaming(false);
      return;
    }

    if (!res.ok) {
      const errText = await res.text();
      let errMessage = errText;
      try {
        const parsed = JSON.parse(errText);
        if (parsed?.error) errMessage = parsed.error;
      } catch {
        if (!errText) errMessage = `Server error (${res.status}). Check that OPENAI_API_KEY is set in .env.`;
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${errMessage}` },
      ]);
      setIsStreaming(false);
      return;
    }

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    let assistantContent = "";
    let buffer = "";
    let hasAssistantMessage = false;

    function appendAssistantMessage(content: string) {
      hasAssistantMessage = true;
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === "assistant") {
          next[next.length - 1] = { ...last, content };
        } else {
          next.push({ role: "assistant", content });
        }
        return next;
      });
    }

    try {
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (value) buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.error) {
                appendAssistantMessage(`Error: ${parsed.error}`);
                break;
              }
              const delta = parsed.choices?.[0]?.delta?.content;
              if (typeof delta === "string") {
                assistantContent += delta;
                appendAssistantMessage(assistantContent);
              }
            } catch {
              // skip invalid JSON
            }
          }

          if (done) {
            if (buffer.trim()) {
              const data = buffer.startsWith("data: ") ? buffer.slice(6).trim() : buffer;
              if (data !== "[DONE]") {
                try {
                  const parsed = JSON.parse(data);
                  const delta = parsed.choices?.[0]?.delta?.content;
                  if (typeof delta === "string") {
                    assistantContent += delta;
                    appendAssistantMessage(assistantContent);
                  }
                } catch {
                  // ignore
                }
              }
            }
            if (!hasAssistantMessage) {
              appendAssistantMessage(assistantContent || "No response received. Please try again.");
            }
            break;
          }
        }
      } else {
        appendAssistantMessage("No response body received.");
      }
    } catch (err) {
      appendAssistantMessage(
        err instanceof Error ? err.message : "Something went wrong while reading the response."
      );
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto">
      <header className="border-b border-[var(--border)] px-4 py-3 shrink-0">
        <h1 className="text-lg font-semibold">AI Chatbot</h1>
        <p className="text-sm text-[var(--muted)]">
          Ask me anything — I know about Ivan Inocencio.
        </p>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <p className="text-[var(--muted)] text-center py-8">
            Send a message to start. Try: &ldquo;Who is Ivan?&rdquo; or
            &ldquo;What does Ivan like to do?&rdquo;
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "ml-auto max-w-[85%] rounded-lg px-4 py-2 bg-[var(--accent)] text-white"
                : "mr-auto max-w-[85%] rounded-lg px-4 py-2 bg-[var(--surface)] border border-[var(--border)]"
            }
          >
            <div className="whitespace-pre-wrap break-words">
              {m.content}
              {isStreaming && i === messages.length - 1 && m.role === "assistant" && (
                <span className="streaming-cursor" />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-[var(--border)] shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            disabled={isStreaming}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="rounded-lg bg-[var(--accent)] px-4 py-2.5 font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isStreaming ? "..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
