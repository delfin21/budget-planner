

"use client";

import { useState } from "react";
import Link from "next/link";

type Message = {
  role: "assistant" | "user";
  content: string;
};

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your BudgetWise AI Assistant. I can help you plan budgets, understand spending, and set savings goals. What would you like help with?",
    },
  ]);

  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    const newMessage: Message = {
      role: "user",
      content: input.trim(),
    };

    setMessages((previous) => [...previous, newMessage]);
    setInput("");
  };

  return (
    <main className="min-h-screen bg-[#fffaf5] text-slate-800">
      {/* Navigation */}
      <nav className="border-b border-orange-100 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-bold text-orange-500"
          >
            BudgetWise
          </Link>

          <Link
            href="/"
            className="text-sm font-medium text-slate-600 hover:text-orange-500"
          >
            Back to Dashboard
          </Link>
        </div>
      </nav>

      {/* Chat Interface */}
      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold">
            BudgetWise AI Assistant
          </h1>

          <p className="mt-2 text-slate-500">
            Your friendly personal financial assistant
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
          {/* Messages */}
          <div
            aria-live="polite"
            className="flex h-[450px] flex-col gap-4 overflow-y-auto p-6"
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    message.role === "user"
                      ? "bg-orange-400 text-white"
                      : "bg-orange-50 text-slate-700"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
          </div>

          {/* Input Area */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSend();
            }}
            className="flex gap-3 border-t border-orange-100 p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about your budget..."
              aria-label="Your message"
              className="min-w-0 flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-full bg-orange-400 px-6 py-3 font-semibold text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          BudgetWise AI is currently in development.
          AI-generated financial guidance will be informational.
        </p>
      </section>
    </main>
  );
}
