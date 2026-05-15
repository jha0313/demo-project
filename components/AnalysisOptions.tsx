"use client";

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
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">분석할 최근 메시지 수</label>
        <div className="flex gap-2">
          {OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              disabled={disabled}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                recentN === n
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {n.toLocaleString()}개
            </button>
          ))}
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          가장 최근 {Math.min(recentN, availableCount).toLocaleString()}개 메시지를 분석합니다.
          {availableCount > 0 && availableCount < recentN && ` (사용 가능 메시지가 ${availableCount}개뿐)`}
        </p>
      </div>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={disabled || loading}
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-zinc-900 px-8 text-base font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        {loading ? (
          <>
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-black/30 dark:border-t-black" />
            분석 중...
          </>
        ) : (
          "분석하기"
        )}
      </button>
    </div>
  );
}
