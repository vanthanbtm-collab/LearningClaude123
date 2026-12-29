# Claude Cert Mastery — Interactive Exam Prep Platform

Self-contained, active-recall certification preparation platform built around **Decision Matrices**, **Whole-Table & Row Flashcards**, **Detailed Interactive Mind Maps**, **Exam Quizzes & Blueprint Mocks**, and **Claude Code Studio** hands-on labs.

Designed with a multi-exam track architecture (`src/data/tracks.ts`) starting with **Track 1: CCDV-F (Claude Certified Developer — Foundations)** and ready to plug in 4 additional Claude certification tracks.

## Quick Start (Windows)

Double-click `start-platform.bat` in the repository root, or run in PowerShell:

```powershell
cd platform
npm.cmd install
npm.cmd run dev
```

Then open **http://localhost:5173**.

## What’s Included (Track 1 · CCDV-F)

1. **Decision Tables & Active-Recall Studio (`53` Matrices)**: Every core concept, API protocol, Watch-Out failure mode, and enterprise governance rule distilled into original decision tables — complete with **Hide-Cells cloze mode**, **53 syntax-highlighted Code Examples**, **53 Per-Table Mind Maps**, **Whole-Table & Row Flashcards**, and **106 real-world scenarios + Matrix Row Drills**.
2. **Detailed Mind Maps (`29` Big Sections + `5` Module Posters)**: Multi-level expandable visual mind maps covering every major section across Modules 1–5 with Full-Screen zoom, Markdown outline copy, and vector SVG download.
3. **Quizzes & Timed Certification Mocks (`235+` MCQs)**: Per-module mastery quizzes, Practice-First 5-Q diagnostics, Spot-the-Trap & rapid-fire drills, and timed 53-Q Blueprint & 60-Q Mock Exams.
4. **Code Studio (`29` Hands-On Labs)**: Interactive dark Claude Code CLI + CodeMirror 6 workspace + unified diff viewer, 6-mode permission switcher, 4-level settings hierarchy, `PreToolUse` exit-code-2 hooks, and live config verification.
5. **Master Engineering Glossary (`42` Terms)**: Plain-English definitions linked directly to matching Decision Tables.

## Commands

- `npm.cmd run dev` — Start local Vite dev server on `http://localhost:5173`
- `npm.cmd test` — Run all Vitest integrity & engine tests
- `npm.cmd run build` — Strict TypeScript check (`tsc --noEmit`) + production build
