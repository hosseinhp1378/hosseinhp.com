# hosseinhp.com

Personal site of Hossein Hosseinpour. Next.js 16.5 (App Router) with `output: 'export'`, React 19 and strict TypeScript; fully static.

@AGENTS.md

## Before writing code

- Read CONSTRAINTS.md before writing code. Do not weaken it to make a change pass.
- Read DESIGN.md (from Phase 2 on) before touching UI.
- Run `npm run check` before handing work back, and `npm run check:task` at the end of a task.

## Content

- Copy lives in `src/content/` as typed TypeScript, never inline in components, so a second language can be added later.
- Every fact, number, date and title traces to the owner's fact base. If a fact is missing, ask. Never invent one, not even in playful copy.
- Every prop in the world is a claim too: a guitar says he plays guitar. Use only props the owner confirmed, or neutral ones.
- Play never gates content. Every page renders as semantic HTML at build time, and the world and its play are progressive enhancement on top.

## Log

- Add decisions, skills and agents used, check results and what failed to BUILD_LOG.md. It feeds the "How I built this" case study, so it holds only true statements.
