# Playground

Run the Next.js app with `npm run dev -- --hostname 127.0.0.1`. The founder
workspace is at `/`, the tester workspace is at `/tester`, and sign-in is at
`/login`. Run `node scripts/enable-local-demo.mjs` before starting the server to
enable demo sign-in on localhost. The sign-in form can fill the demo credentials.

The demo directory uses fictional profiles. A connected Supabase project makes
tester profile editing, opt-in listings, and founder studies available. See
[Supabase setup](docs/SETUP-SUPABASE.md) for both fresh and existing projects.
The legacy portfolio editor and hiring directory remain at `/student/notes`
and `/recruiter/directory`.

## PM artifact LLM fallback

The `/pm` Dashboard calls providers only from the server route `app/api/pm/chat/route.ts`. No API keys are sent to the client bundle.

Fallback order:

1. `OPENAI_API_KEY_PRIMARY`
2. `GROQ_API_KEY_1`
3. `GROQ_API_KEY_2`
4. `GROQ_API_KEY_3`
5. `OPENAI_API_KEY_SECONDARY`

If `OPENAI_API_KEY_PRIMARY` is not set, the provider layer also accepts the legacy `OPENAI_API_KEY` variable as the primary OpenAI key.

Default models:

1. OpenAI: `OPENAI_MODEL`, default `gpt-4o`
2. Groq: `GROQ_MODEL`, default `llama-3.3-70b-versatile`

To add more keys, add a new environment variable and append another provider in `buildProviders()` in `lib/llm/providers.ts`. Keep provider calls server-side and never log key values.

## PM artifacts

Each `/pm` assistant response is normalized to an `ArtifactEnvelope` from `lib/llm/schema.ts`. The right pane renders the latest artifact with version history, JSON export, PNG export, and per-block drill-down prompts.
