"use client";

import type { AnalysisResult as Result } from "@/lib/openai";

type Props = {
  result: Result;
};

export function AnalysisResult({ result }: Props) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card title="📋 전체 요약" accent="bg-blue-100 dark:bg-blue-950/40">
        <p className="whitespace-pre-line leading-relaxed text-zinc-800 dark:text-zinc-200">
          {result.summary}
        </p>
      </Card>

      <Card title="✅ 방장이 답변·대응할 것" accent="bg-amber-100 dark:bg-amber-950/40">
        {result.actionItems.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">대응이 필요한 항목이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {result.actionItems.map((item, i) => (
              <li key={i} className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1 h-4 w-4 rounded" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.what}</div>
                    <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium">관련:</span> {item.who} · <span className="font-medium">이유:</span> {item.why}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="💬 주요 토픽·이슈" accent="bg-emerald-100 dark:bg-emerald-950/40">
        {result.topics.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">주요 토픽이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {result.topics.map((t, i) => (
              <li key={i}>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">#{t.title}</div>
                <div className="mt-0.5 text-sm text-zinc-700 dark:text-zinc-300">{t.detail}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="🔥 활성 사용자·분위기" accent="bg-rose-100 dark:bg-rose-950/40">
        <div className="mb-3">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            활성 사용자
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.vibe.activeUsers.map((u, i) => (
              <span
                key={i}
                className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {u}
              </span>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            분위기
          </div>
          <p className="text-sm text-zinc-800 dark:text-zinc-200">{result.vibe.mood}</p>
        </div>
      </Card>
    </div>
  );
}

function Card({
  title,
  accent,
  children,
}: {
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <header className={`px-5 py-3 text-sm font-semibold ${accent}`}>{title}</header>
      <div className="p-5">{children}</div>
    </section>
  );
}
