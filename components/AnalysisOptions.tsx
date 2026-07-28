"use client";

import type { CSSProperties } from "react";
import posthog from "posthog-js";

type Props = {
  recentN: number;
  onChange: (n: number) => void;
  onAnalyze: () => void;
  disabled: boolean;
  loading: boolean;
  availableCount: number;
};

const OPTIONS = [100, 300, 500, 1000];

export function AnalysisOptions({ recentN, onChange, onAnalyze, disabled, loading, availableCount }: Props) {
  return (
    <div
      className="glass glass-glow flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-7"
      style={{ "--glow": "#fee500" } as CSSProperties}
    >
      <div className="flex flex-col gap-3.5">
        <span className="kicker" style={{ "--glow": "#fee500" } as CSSProperties}>
          Analysis Scope
        </span>
        <label className="text-lg font-semibold text-ink">분석할 최근 메시지 수</label>
        <div className="seg w-fit">
          {OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              data-active={recentN === n}
              onClick={() => {
                onChange(n);
                posthog.capture("analysis_scope_changed", { message_count: n });
              }}
              disabled={disabled}
              className="seg-btn disabled:cursor-not-allowed disabled:opacity-50"
            >
              {n.toLocaleString()}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-faint">
          가장 최근 {Math.min(recentN, availableCount).toLocaleString()}개 메시지를 분석합니다.
          {availableCount > 0 && availableCount < recentN && (
            <span className="text-amber"> (사용 가능 메시지가 {availableCount.toLocaleString()}개뿐)</span>
          )}
        </p>
      </div>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={disabled || loading}
        className="btn-primary flex h-12 items-center justify-center gap-2 px-8 text-base"
      >
        {loading ? (
          <>
            <span className="dots inline-flex gap-1" aria-hidden>
              <span>●</span>
              <span>●</span>
              <span>●</span>
            </span>
            분석 중
          </>
        ) : (
          <>
            인사이트 생성
            <span aria-hidden>→</span>
          </>
        )}
      </button>
    </div>
  );
}
