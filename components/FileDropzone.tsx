"use client";

import { useCallback, useRef, useState } from "react";
import posthog from "posthog-js";
import { parseChatCsv, type ChatMessage } from "@/lib/csvParse";

type Props = {
  onParsed: (messages: ChatMessage[], meta: { totalRows: number; filteredOut: number; fileName: string }) => void;
  onError: (message: string) => void;
};

export function FileDropzone({ onParsed, onError }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<ChatMessage[] | null>(null);
  const [meta, setMeta] = useState<{ totalRows: number; filteredOut: number } | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const result = parseChatCsv(text);
        setFileName(file.name);
        setPreview(result.messages.slice(0, 5));
        setMeta({ totalRows: result.totalRows, filteredOut: result.filteredOut });
        posthog.capture("csv_uploaded", {
          file_name: file.name,
          total_rows: result.totalRows,
          filtered_out: result.filteredOut,
          message_count: result.messages.length,
        });
        onParsed(result.messages, {
          totalRows: result.totalRows,
          filteredOut: result.filteredOut,
          fileName: file.name,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "파일을 읽을 수 없습니다.";
        posthog.capture("csv_parse_error", { error_message: msg });
        onError(msg);
        setFileName(null);
        setPreview(null);
        setMeta(null);
      }
    },
    [onParsed, onError]
  );

  return (
    <div className="w-full">
      <div
        data-drag={dragOver}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className="dropzone glass flex cursor-pointer flex-col items-center justify-center px-8 py-16 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        <span
          className={`grid h-14 w-14 place-items-center rounded-2xl border border-white/10 transition-all duration-300 ${
            dragOver ? "scale-110 [background:var(--grad-brand)]" : "bg-white/5"
          }`}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke={dragOver ? "#1c1500" : "currentColor"}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-ink-soft"
          >
            <path d="M12 16V4m0 0L7 9m5-5 5 5" />
            <path d="M4 17v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1" />
          </svg>
        </span>

        <p className="mt-5 max-w-md text-lg font-semibold text-ink sm:text-xl">
          {fileName ?? "CSV 파일을 끌어다 놓거나 클릭"}
        </p>
        <p className="mt-2 text-sm text-ink-faint">
          {fileName ? "다른 파일로 교체하려면 다시 클릭하세요" : "카카오톡 채팅방 내보내기(.csv)를 지원합니다"}
        </p>
      </div>

      {meta && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat label="총 메시지" value={meta.totalRows} glow="#ffc400" />
          <Stat label="시스템 제외" value={meta.filteredOut} glow="#ff8a3d" />
          <Stat label="분석 대상" value={meta.totalRows - meta.filteredOut} glow="#fee500" highlight />
        </div>
      )}

      {preview && preview.length > 0 && (
        <div className="glass mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-[0.66rem] uppercase tracking-[0.2em] text-ink-faint">
            <span>미리보기</span>
            <span>First 5</span>
          </div>
          <ul className="divide-y divide-white/5">
            {preview.map((m, i) => (
              <li key={i} className="px-5 py-3.5">
                <div className="font-mono text-[0.68rem] text-ink-faint">
                  <span>{m.timestamp}</span> · <span className="text-gold">{m.user}</span>
                </div>
                <div className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {m.message}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  glow,
  highlight,
}: {
  label: string;
  value: number;
  glow: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="glass glass-glow px-4 py-3.5"
      style={{ "--glow": glow } as React.CSSProperties}
    >
      <div className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
        {label}
      </div>
      <div
        className={`mt-1 font-mono text-xl font-semibold ${highlight ? "text-gold" : "text-ink"}`}
      >
        {value.toLocaleString()}
      </div>
    </div>
  );
}
