"use client";

import ReactMarkdown from "react-markdown"
import { useState } from "react";

export default function Home() {
  const [prUrl, setPrUrl] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReview = async () => {
    setLoading(true);
    setResponse("");
    const res = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prUrl }),
    });

    const reader = res.body!.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const text = decoder.decode(value, { stream: true })
    setResponse(prev => prev + text)
}
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col gap-4 items-center justify-center py-32 px-16 bg-white dark:bg-black">
        <input
          className="w-full border border-zinc-300 dark:border-zinc-700 rounded px-4 py-2 bg-transparent"
          type="text"
          placeholder="https://github.com/owner/repo/pull/123"
          value={prUrl}
          onChange={(e) => setPrUrl(e.target.value)}
        />
        <button
          className="w-full bg-black text-white dark:bg-white dark:text-black rounded px-4 py-2"
          onClick={handleReview}
          disabled={loading}
        >
          {loading ? "Reviewing..." : "Review PR"}
        </button>
        {response && (
          <div className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
            <br/> <br/>
            <ReactMarkdown >{response}</ReactMarkdown>
            </div>
        )}
      </main>
    </div>
  );
}
