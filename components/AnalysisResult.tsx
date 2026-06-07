"use client";

import type { CSSProperties } from "react";
import type { AnalysisResult as Result } from "@/lib/openai";

type Props = {
  result: Result;
};

const card = (glow: string, delay: number): CSSProperties =>
  ({ "--glow": glow, "--d": `${delay}ms` } as CSSProperties);

export function AnalysisResult({ result }: Props) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 요약 — 전폭 */}
      <article
        className="reveal glass glass-glow glass-hover p-6 sm:p-8 lg:col-span-12"
        style={card("#fee500", 0)}
      >
        <div className="kicker mb-4" style={{ "--glow": "#fee500" } as CSSProperties}>
          Summary · 전체 요약
        </div>
        <p className="whitespace-pre-line text-[1.08rem] leading-relaxed text-ink">
          {result.summary}
        </p>
      </article>

      {/* 방장이 대응할 일 — 좌측 넓게 */}
      <article
        className="reveal glass glass-glow glass-hover p-6 sm:p-7 lg:col-span-7"
        style={card("#ff8a3d", 80)}
      >
        <header className="mb-5 flex items-center gap-3">
          <span className="kicker" style={{ "--glow": "#ff8a3d" } as CSSProperties}>
            Action
          </span>
          <h3 className="text-xl font-bold text-ink">방장이 대응할 일</h3>
          <span className="chip ml-auto">{result.actionItems.length}</span>
        </header>

        {result.actionItems.length === 0 ? (
          <Empty>대응이 필요한 항목이 없습니다.</Empty>
        ) : (
          <ol className="space-y-3">
            {result.actionItems.map((item, i) => (
              <li
                key={i}
                className="flex gap-4 border-t border-white/5 pt-3 first:border-t-0 first:pt-0"
              >
                <span className="w-8 shrink-0 font-mono text-2xl font-bold leading-none text-orange">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex-1">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 rounded"
                      style={{ accentColor: "#ff8a3d" }}
                    />
                    <p className="text-[0.95rem] font-medium leading-snug text-ink">{item.what}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 pl-6.5 text-xs text-ink-soft">
                    <span className="chip">@{item.who}</span>
                    <span>{item.why}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </article>

      {/* 우측 컬럼 — 토픽 + 분위기 */}
      <div className="flex flex-col gap-5 lg:col-span-5">
        <article
          className="reveal glass glass-glow glass-hover p-6 sm:p-7"
          style={card("#ffc400", 160)}
        >
          <header className="mb-4 flex items-center gap-3">
            <span className="kicker" style={{ "--glow": "#ffc400" } as CSSProperties}>
              Topics
            </span>
            <h3 className="text-xl font-bold text-ink">주요 토픽</h3>
            <span className="chip ml-auto">{result.topics.length}</span>
          </header>

          {result.topics.length === 0 ? (
            <Empty>주요 토픽이 없습니다.</Empty>
          ) : (
            <ul className="space-y-4">
              {result.topics.map((t, i) => (
                <li key={i} className="border-t border-white/5 pt-3 first:border-t-0 first:pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xs text-amber">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h4 className="text-base font-semibold text-ink">{t.title}</h4>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{t.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article
          className="reveal glass glass-glow glass-hover p-6 sm:p-7"
          style={card("#ffb300", 240)}
        >
          <div className="kicker mb-4" style={{ "--glow": "#ffb300" } as CSSProperties}>
            Vibe · 분위기
          </div>

          <div className="mb-5">
            <div className="mb-2.5 font-mono text-[0.64rem] uppercase tracking-[0.18em] text-ink-faint">
              활성 사용자
            </div>
            {result.vibe.activeUsers.length === 0 ? (
              <p className="text-sm italic text-ink-faint">집계된 사용자가 없습니다.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {result.vibe.activeUsers.map((u, i) => (
                  <span key={i} className="chip">
                    @{u}
                  </span>
                ))}
              </div>
            )}
          </div>

          <blockquote className="rounded-2xl border border-white/8 bg-white/5 p-4">
            <p className="text-lg font-medium leading-snug text-ink">
              <span className="text-honey">“</span>
              {result.vibe.mood}
              <span className="text-honey">”</span>
            </p>
          </blockquote>
        </article>
      </div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm italic text-ink-faint">{children}</p>;
}
