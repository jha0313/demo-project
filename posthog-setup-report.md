<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog into the KakaoTalk chat analysis app. It installed `posthog-js` and `posthog-node`, initialized client-side tracking via `instrumentation-client.ts` (Next.js 15.3+ pattern), configured a reverse proxy in `next.config.ts`, and added a shared server-side client in `lib/posthog-server.ts`. Nine events were instrumented across the key user flows — CSV upload, analysis scope selection, analysis request/completion/failure — on both the client and the API route, with the client's PostHog distinct ID forwarded as `x-posthog-distinct-id` so client and server events correlate to the same user.

| Event | Description | File |
|---|---|---|
| `csv_uploaded` | User successfully uploaded and parsed a KakaoTalk CSV file | `components/FileDropzone.tsx` |
| `csv_parse_error` | CSV file failed to parse, blocking the user from proceeding | `components/FileDropzone.tsx` |
| `analysis_scope_changed` | User changed the number of recent messages to include in the analysis | `components/AnalysisOptions.tsx` |
| `analysis_started` | User clicked '인사이트 생성' to kick off an analysis request | `app/page.tsx` |
| `analysis_completed` | Analysis API returned a successful result and results are displayed | `app/page.tsx` |
| `analysis_failed` | Analysis request failed and an error message was shown to the user | `app/page.tsx` |
| `server_analysis_requested` | Server received a valid analysis request with message count | `app/api/analyze/route.ts` |
| `server_analysis_succeeded` | Server successfully completed OpenAI analysis and returned the result | `app/api/analyze/route.ts` |
| `server_analysis_failed` | Server-side analysis threw an error, returning a 500 response | `app/api/analyze/route.ts` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics (wizard) — Dashboard](https://us.posthog.com/project/482376/dashboard/1748851)
- [CSV Upload → Analysis Funnel (wizard)](https://us.posthog.com/project/482376/insights/OJ7dBgba)
- [Analysis volume over time (wizard)](https://us.posthog.com/project/482376/insights/gZYwvDng)
- [CSV uploads over time (wizard)](https://us.posthog.com/project/482376/insights/f5SHyg0R)
- [Analysis failure rate (wizard)](https://us.posthog.com/project/482376/insights/CEBNljKA)
- [Unique users per day (wizard)](https://us.posthog.com/project/482376/insights/2osSPH6R)

## Verify before merging

- [ ] Run a full production build (the wizard only verified the files it touched) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` to `.env.example` and any bootstrap scripts so collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify.

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
