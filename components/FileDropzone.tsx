"use client";

import { useCallback, useRef, useState } from "react";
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
        onParsed(result.messages, {
          totalRows: result.totalRows,
          filteredOut: result.filteredOut,
          fileName: file.name,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "파일을 읽을 수 없습니다.";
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
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 transition ${
          dragOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
            : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600"
        }`}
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
        <p className="text-base font-medium text-zinc-800 dark:text-zinc-200">
          {fileName ? `📄 ${fileName}` : "CSV 파일을 끌어다 놓거나 클릭해서 업로드"}
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          카카오톡 채팅방 내보내기(.csv) 지원
        </p>
      </div>

      {meta && (
        <div className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          총 <span className="font-semibold text-zinc-900 dark:text-zinc-100">{meta.totalRows.toLocaleString()}</span>행 중
          시스템 메시지 <span className="font-semibold">{meta.filteredOut.toLocaleString()}</span>개 제외
          → 분석 가능 메시지 <span className="font-semibold text-zinc-900 dark:text-zinc-100">{(meta.totalRows - meta.filteredOut).toLocaleString()}</span>개
        </div>
      )}

      {preview && preview.length > 0 && (
        <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
          <div className="bg-zinc-50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
            미리보기 (첫 5개)
          </div>
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {preview.map((m, i) => (
              <li key={i} className="px-4 py-2 text-sm">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {m.timestamp} · <span className="font-medium">{m.user}</span>
                </div>
                <div className="mt-1 line-clamp-2 text-zinc-800 dark:text-zinc-200">{m.message}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
