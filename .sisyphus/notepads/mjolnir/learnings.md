
## Embedding Service (2026-05-25)
- `verbatimModuleSyntax: true` in tsconfig — must use `import type` for type-only imports
- `noUncheckedIndexedAccess: true` — array index returns `T | undefined`, need explicit guards
- `EmbeddingConfigSchema` in `src/core/config.ts` is NOT exported — defined own interface matching it
- OpenAI-compatible embedding API: POST `${baseUrl}/embeddings` with model, input, dimensions
- Bun has native `fetch()` — no need for node-fetch or similar
