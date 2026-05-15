import Papa from "papaparse";

export type ChatMessage = {
  timestamp: string;
  user: string;
  message: string;
};

export type ParseResult = {
  messages: ChatMessage[];
  totalRows: number;
  filteredOut: number;
};

const COLUMN_PATTERNS: Record<keyof ChatMessage, string[]> = {
  timestamp: ["date", "time", "timestamp", "datetime", "시간", "날짜", "일시"],
  user: ["user", "name", "sender", "author", "닉네임", "이름", "보낸사람"],
  message: ["message", "msg", "text", "content", "body", "내용", "메시지", "본문"],
};

const SYSTEM_MESSAGE_PATTERNS = [
  /joined this chatroom/i,
  /left this chatroom/i,
  /Announcement in Boards/i,
  /Please beware of fake agencies/i,
  /You may temporarily be banned/i,
  /invited .* to this chatroom/i,
  /채팅방에 초대했습니다/,
  /채팅방을 나갔습니다/,
  /님이 들어왔습니다/,
];

function detectColumnMap(headers: string[]): Record<keyof ChatMessage, string> {
  const lowered = headers.map((h) => h.trim().toLowerCase());
  const map = {} as Record<keyof ChatMessage, string>;

  (Object.keys(COLUMN_PATTERNS) as (keyof ChatMessage)[]).forEach((key) => {
    const patterns = COLUMN_PATTERNS[key];
    const idx = lowered.findIndex((h) =>
      patterns.some((p) => h === p.toLowerCase() || h.includes(p.toLowerCase()))
    );
    if (idx === -1) {
      throw new Error(
        `CSV에서 "${key}"에 해당하는 컬럼을 찾지 못했습니다. 헤더: ${headers.join(", ")}`
      );
    }
    map[key] = headers[idx];
  });

  return map;
}

function isSystemMessage(text: string): boolean {
  if (!text || !text.trim()) return true;
  return SYSTEM_MESSAGE_PATTERNS.some((re) => re.test(text));
}

export function parseChatCsv(csvText: string): ParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors.length > 0) {
    const first = parsed.errors[0];
    if (first.type !== "FieldMismatch") {
      throw new Error(`CSV 파싱 오류: ${first.message}`);
    }
  }

  const rows = parsed.data;
  if (rows.length === 0) {
    throw new Error("CSV에 데이터 행이 없습니다.");
  }

  const headers = parsed.meta.fields ?? [];
  const colMap = detectColumnMap(headers);

  let filteredOut = 0;
  const messages: ChatMessage[] = [];

  for (const row of rows) {
    const message = (row[colMap.message] ?? "").toString();
    if (isSystemMessage(message)) {
      filteredOut++;
      continue;
    }
    messages.push({
      timestamp: (row[colMap.timestamp] ?? "").toString().trim(),
      user: (row[colMap.user] ?? "").toString().trim(),
      message: message.trim(),
    });
  }

  return {
    messages,
    totalRows: rows.length,
    filteredOut,
  };
}
