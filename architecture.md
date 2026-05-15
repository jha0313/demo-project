# Architecture

**데이터 흐름은 한 방향**: 사용자가 CSV를 드롭 → 클라이언트에서 파싱 → 메시지 배열을 state로 보관 → 사용자가 최근 N개 슬라이스 선택 → `/api/analyze`로 POST → OpenAI에 JSON 모드로 호출 → 결과 렌더.

## 핵심 모듈

- `app/page.tsx` — 클라이언트 컴포넌트 하나가 전체 흐름의 오케스트레이션을 담당. CSV 파싱 후 메시지가 클라이언트 메모리에 머무름(서버 저장 없음).
- `lib/csvParse.ts` — Papa Parse로 헤더 기반 파싱. 컬럼명을 한/영 별칭(`timestamp`/`시간`/`날짜`, `user`/`닉네임`, `message`/`내용` 등)으로 자동 매핑하고, 시스템 메시지(입퇴장·공지·스팸 경고)를 정규식으로 필터링한 뒤 `ChatMessage[]`로 정규화.
- `lib/openai.ts` — `analyzeMessages()`가 시스템 프롬프트로 JSON 스키마를 강제하고 `response_format: { type: "json_object" }`로 호출. 응답 타입은 `AnalysisResult`(summary / actionItems / topics / vibe).
- `app/api/` — 서버 측 진입점. 라우트 계약·환경변수·스키마 동기화 규칙은 `app/api/CLAUDE.md` 참조.
- `components/` — `FileDropzone`(드래그/클릭 업로드 + 미리보기), `AnalysisOptions`(분석할 최근 N개 선택), `AnalysisResult`(결과 표시).

## 설계 메모

- 메시지 슬라이스는 **클라이언트에서** `messages.slice(-recentN)` (`app/page.tsx:22`). 서버는 슬라이스 책임이 없다.
- 시스템 메시지 필터링은 파싱 시점에서만 일어남. 한번 필터된 행은 카운트(`filteredOut`)로만 노출.
- 경로 별칭 `@/*` → 프로젝트 루트 (`tsconfig.json`).
