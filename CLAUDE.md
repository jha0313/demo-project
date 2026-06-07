# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

카카오톡 채팅 CSV를 업로드하면 OpenAI로 분석해서 방장이 봐야 할 핵심(요약·액션 아이템·토픽·분위기)을 정리해주는 Next.js 웹앱. 단일 페이지 SPA에 가까운 MVP.

## Commands

```bash
npm run dev             # 개발 서버 (http://localhost:3000)
npm run build           # 프로덕션 빌드
npm run start           # 빌드된 서버 실행
npm run lint            # ESLint (eslint-config-next, core-web-vitals + typescript)
npm run type-check      # tsc --noEmit (타입 검사)
npm run test            # Vitest 실행 (test:watch는 watch 모드)
npm run validate:schema # AnalysisResult 타입 ↔ SYSTEM_PROMPT 키 집합 일치 검증
```

테스트는 Vitest로 `lib/`의 비즈니스 로직(csvParse, openai)만 커버한다. UI/컴포넌트 테스트는 없다.

환경변수(`OPENAI_API_KEY` 등)는 API 라우트에서만 쓰이므로 `app/api/CLAUDE.md`에 정리되어 있다.

## Architecture

데이터 흐름·핵심 모듈·설계 메모는 @architecture.md 참조. 서버 측(라우트 계약·환경변수·스키마 동기화)은 @app/api/CLAUDE.md.

## TDD guard 훅

`.claude/hooks/tdd-guard.sh`가 PreToolUse[Write|Edit]로 걸려 있다. 구현 파일(`lib/`·`app/`·`components/` 등)을 **대응하는 테스트 파일 없이** 작성/수정하려 하면 차단된다. 테스트 파일과 설정/타입/스타일 파일(`*.test.*`, `*.json`, `*.css`, `*.md`, `*.config.*`, `types/` 등)은 예외. 구현을 건드리기 전에 `*.test.ts`를 먼저 만들 것.

## Next.js 16 caveat

이 프로젝트는 **Next.js 16.2.6**(React 19, App Router)을 사용한다. 16.x는 학습 시점 이후 릴리스 및 변경사항이 많으므로, 라우팅·data fetching·캐싱·`route.ts` 시그니처 등 Next 동작에 의존하는 코드를 작성/수정하기 전에 `node_modules/next/dist/docs/` 안의 해당 가이드를 먼저 확인하라. deprecation 경고를 무시하지 말 것.

Tailwind는 v4 + `@tailwindcss/postcss` 플러그인 구성이라 v3의 `tailwind.config.js` 패턴이 아님(`postcss.config.mjs` 참조).
