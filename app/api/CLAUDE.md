# API routes

이 디렉터리의 모든 라우트는 Next.js App Router의 Route Handler(`route.ts`)다.

## Environment

이 디렉터리의 라우트가 사용하는 환경변수:

- `OPENAI_API_KEY` — 필수. 없으면 `lib/openai.ts`의 `analyzeMessages`에서 throw → 500.
- `OPENAI_MODEL` — 선택. 기본 `gpt-4o-mini`.

## `POST /api/analyze`

`analyze/route.ts`. 채팅 메시지 배열을 받아 OpenAI 분석 결과를 반환.

- **Runtime**: Node.js (`runtime = "nodejs"`) — OpenAI SDK는 Edge에서 동작하지 않으므로 변경 금지.
- **Timeout**: `maxDuration = 60`초. 더 긴 컨텍스트가 필요하면 스트리밍으로 전환을 먼저 고려할 것.

### Request

```json
{ "messages": [{ "timestamp": "...", "user": "...", "message": "..." }] }
```

- `messages` 배열이 비었거나 누락 → 400.
- JSON 파싱 실패 → 400.
- **슬라이싱(최근 N개)은 클라이언트 책임**. 라우트는 받은 배열을 그대로 OpenAI에 보낸다. 서버에서 다시 자르지 말 것 — 클라이언트 의도(분석 범위)를 침해한다.

### Response

성공: `{ "result": AnalysisResult }`. 실패: `{ "error": string }` + 4xx/5xx.

`AnalysisResult` 스키마는 `lib/openai.ts`의 타입과 `SYSTEM_PROMPT`에 **이중으로** 정의되어 있다:

- `summary` (string)
- `actionItems` (`{ who, what, why }[]`, 없으면 `[]`)
- `topics` (`{ title, detail }[]`)
- `vibe` (`{ activeUsers: string[], mood: string }`)

OpenAI 호출은 `response_format: { type: "json_object" }` 모드라 모델이 JSON을 강제로 출력하지만, 서버 측 스키마 검증(zod 등)은 없다. **스키마를 변경할 때는 `lib/openai.ts`의 타입과 `SYSTEM_PROMPT`를 반드시 함께 수정**할 것 — 둘이 어긋나면 런타임에 조용히 깨진다. 변경 후 `npm run validate:schema`로 두 정의의 키 집합 일치를 확인할 수 있다(한계: `type` alias만 추적, interface/union 비지원).
