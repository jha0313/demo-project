"use client";

import { useState } from "react";
import { FileDropzone } from "@/components/FileDropzone";
import { AnalysisOptions } from "@/components/AnalysisOptions";
import { AnalysisResult } from "@/components/AnalysisResult";
import type { ChatMessage } from "@/lib/csvParse";
import type { AnalysisResult as Result } from "@/lib/openai";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [recentN, setRecentN] = useState(500);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const slice = messages.slice(-recentN);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: slice }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `요청 실패 (${res.status})`);
      }
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "분석 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            🗨️ 채팅방 방장 어시스턴트
          </h1>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
            카카오톡 채팅 CSV를 업로드하면 방장이 봐야 할 것을 정리해드립니다.
          </p>
        </header>

        <section className="space-y-6">
          <FileDropzone
            onParsed={(msgs) => {
              setMessages(msgs);
              setError(null);
              setResult(null);
            }}
            onError={(msg) => {
              setError(msg);
              setMessages([]);
              setResult(null);
            }}
          />

          {hasMessages && (
            <AnalysisOptions
              recentN={recentN}
              onChange={setRecentN}
              onAnalyze={handleAnalyze}
              disabled={!hasMessages}
              loading={loading}
              availableCount={messages.length}
            />
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              ⚠️ {error}
            </div>
          )}

          {result && (
            <div className="pt-4">
              <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-50">분석 결과</h2>
              <AnalysisResult result={result} />
            </div>
          )}
        </section>

        <footer className="mt-16 text-center text-xs text-zinc-400 dark:text-zinc-600">
          MVP · 데이터는 서버에 저장되지 않습니다
        </footer>
      </main>
    </div>
  );
}
