"use client";

import { useState, type CSSProperties } from "react";
import posthog from "posthog-js";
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
    const slice = messages.slice(-recentN);
    posthog.capture("analysis_started", {
      message_count: slice.length,
      total_messages: messages.length,
      scope: recentN,
    });
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-posthog-distinct-id": posthog.get_distinct_id() ?? "",
        },
        body: JSON.stringify({ messages: slice }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `요청 실패 (${res.status})`);
      }
      setResult(data.result);
      posthog.capture("analysis_completed", {
        message_count: slice.length,
        scope: recentN,
        action_items_count: data.result?.actionItems?.length ?? 0,
        topics_count: data.result?.topics?.length ?? 0,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "분석 중 오류가 발생했습니다.";
      posthog.captureException(err, { message_count: slice.length });
      posthog.capture("analysis_failed", {
        error_message: message,
        message_count: slice.length,
      });
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const hasMessages = messages.length > 0;

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
      {/* ── 헤더 바 ─────────────────────────────────────────── */}
      <header
        className="reveal flex items-center justify-between gap-4"
        style={{ "--d": "0ms" } as CSSProperties}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl [background:var(--grad-brand)] text-base font-black text-[#1c1500] shadow-[0_8px_24px_-8px_rgba(254,229,0,0.7)]">
            ✦
          </span>
          <span className="text-sm font-semibold tracking-tight text-ink">
            오늘의 채팅방
          </span>
        </div>
        <span className="chip hidden sm:inline-flex">
          <span className="text-gold">●</span>&nbsp;AI Briefing
        </span>
      </header>

      {/* ── 히어로 ──────────────────────────────────────────── */}
      <section className="mt-14 sm:mt-20">
        <span
          className="kicker reveal"
          style={{ "--d": "80ms", "--glow": "#fee500" } as CSSProperties}
        >
          Kakao Chatroom Intelligence
        </span>

        <h1
          className="reveal mt-6 text-[2.9rem] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-[4.6rem]"
          style={{ "--d": "150ms" } as CSSProperties}
        >
          수백 개의 메시지를,
          <br />
          <span className="text-gradient">한 장의 인사이트</span>로.
        </h1>

        <p
          className="reveal mt-7 max-w-xl text-[1.02rem] leading-relaxed text-ink-soft"
          style={{ "--d": "230ms" } as CSSProperties}
        >
          카카오톡 채팅 CSV를 올리면 방장이 봐야 할 것만 정리합니다 — 요약 · 대응할 일 ·
          토픽 · 분위기까지 한눈에.
        </p>

        <div
          className="reveal mt-8 flex flex-wrap items-center gap-2.5"
          style={{ "--d": "310ms" } as CSSProperties}
        >
          {["CSV 업로드", "AI 분석", "인사이트"].map((step, i) => (
            <span key={step} className="flex items-center gap-2.5">
              {i > 0 && <span className="text-ink-faint">→</span>}
              <span className="chip">{step}</span>
            </span>
          ))}
        </div>
      </section>

      {/* ── 본문 ────────────────────────────────────────────── */}
      <section className="mt-12 space-y-6">
        <div className="reveal" style={{ "--d": "390ms" } as CSSProperties}>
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
        </div>

        {hasMessages && (
          <div className="reveal">
            <AnalysisOptions
              recentN={recentN}
              onChange={setRecentN}
              onAnalyze={handleAnalyze}
              disabled={!hasMessages}
              loading={loading}
              availableCount={messages.length}
            />
          </div>
        )}

        {error && (
          <div
            className="reveal glass glass-glow flex items-start gap-3 p-4"
            style={{ "--glow": "#ff5a4d" } as CSSProperties}
          >
            <span className="mt-0.5 font-mono text-xs font-semibold tracking-wider text-coral">
              ERR
            </span>
            <p className="text-sm leading-relaxed text-ink">{error}</p>
          </div>
        )}

        {result && (
          <div className="pt-8">
            <div className="mb-6 flex items-baseline justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-ink">
                브리핑 <span className="text-gradient">결과</span>
              </h2>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Generated by AI
              </span>
            </div>
            <AnalysisResult result={result} />
          </div>
        )}
      </section>

      {/* ── 푸터 ────────────────────────────────────────────── */}
      <footer className="mt-24 flex items-center justify-between border-t border-line pt-6 font-mono text-xs text-ink-faint">
        <span>데이터는 서버에 저장되지 않습니다</span>
        <span aria-hidden>✦</span>
      </footer>
    </main>
  );
}
