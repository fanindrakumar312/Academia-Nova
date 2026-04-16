# Nova Academia

## Overview

Nova Academia is a full-stack AI-powered university education platform aligned with SDG 4 (Quality Education). Built as a pnpm monorepo.

## Architecture

```
artifacts/
  nova-academia/       - React + Vite frontend (previewPath: /)
  api-server/          - Express 5 backend API (port 8080)
  mockup-sandbox/      - Component preview server
lib/
  db/                  - Drizzle ORM schemas + PostgreSQL
  api-spec/            - OpenAPI YAML spec + Orval codegen config
  api-zod/             - Generated Zod validators from openapi
  api-client-react/    - Generated React Query hooks from openapi
  integrations-openai-ai-server/ - OpenAI client via Replit AI proxy
```

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS v4 + shadcn/ui
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec → React Query hooks + Zod)
- **AI**: OpenAI gpt-5.2 via Replit AI Integrations proxy
- **Build**: esbuild (CJS bundle)

## Features

- **Dashboard** - KPI metrics, subject distribution charts, risk analysis, recent activity
- **Student Management** - Enroll, view, filter students; full profile with tabs
- **AI Learning Paths** - Generate Bloom's Taxonomy-aligned personalized learning paths
- **AI Tutor Chat** - Multi-session AI tutor with context awareness per student
- **AI Quiz Generation** - 5-section structured quizzes with auto-grading and AI feedback
- **Performance Analytics** - Score history, exam readiness, risk classification
- **Course Catalog** - 6 seeded courses with modules and topics
- **Concept Explorer** - Deep AI explanations with analogies, formulas, misconceptions + micro-quiz

## Key Commands

```bash
# Start all workflows
# Use the workflow panel in Replit

# Seed database (first time or after reset)
npx tsx artifacts/api-server/src/seed.ts

# Run codegen (after changing openapi.yaml)
pnpm --filter @workspace/api-spec run codegen
# IMPORTANT: After codegen, reset lib/api-zod/src/index.ts to just:
# export * from "./generated/api";

# Push schema changes to DB
pnpm --filter @workspace/db run push

# Type check
pnpm --filter @workspace/nova-academia exec tsc --noEmit
```

## Design System

- **Primary**: Teal `hsl(174, 60%, 41%)`
- **Accent**: Amber `hsl(38, 92%, 50%)`
- **Sidebar**: Dark Navy `hsl(222, 47%, 11%)`
- **Font**: Fraunces (headings), Plus Jakarta Sans (body)
- **Subject Colors**: ML=blue, DL=purple, NLP=teal
- **Level Colors**: Beginner=orange, Intermediate=blue, Advanced=purple

## Critical Notes

- OpenAI model: `gpt-5.2`, use `max_completion_tokens` (not `max_tokens`)
- `isCorrect` field on QuizQuestion is stored as text `"true"`/`"false"` - compare with `=== "true"`
- All hook imports from `@workspace/api-client-react`, never relative paths
- After codegen, `lib/api-zod/src/index.ts` is overwritten - always reset to just the export line
- The DB package exports raw `.ts` files (no build needed), api-server uses esbuild to bundle

## Database Tables

- `students` - Student profiles and preferences
- `learning_paths` - AI-generated Bloom's Taxonomy learning paths (JSONB phases)
- `tutor_sessions` - Chat session metadata
- `tutor_messages` - Individual chat messages (role: user/assistant)
- `quizzes` - Quiz metadata with score and completion
- `quiz_questions` - Individual questions with user answers and isCorrect
- `courses` - Course catalog with modules (JSONB)
- `student_progress` - Per-topic progress tracking
