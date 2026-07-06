# Codex Kickoff

This file exists so new Codex threads can start without a pasted initializer prompt.

## Fresh Thread Contract

When a new Codex thread is asked to work on Ares, it should:

1. Use `/Users/neuroswish/Documents/Projects/ares` as the repo root.
2. Read `AGENTS.md`.
3. Read `docs/codex-workflow.md`.
4. Read `docs/codex-prompts.md` if present.
5. Inspect:
   - `git status --short --branch`
   - current branch
   - `git worktree list`
   - recent commits
6. Summarize repo state and active branches/worktrees before substantial work.

## Standing Rules

- Use Bun.
- Do not commit, push, merge, deploy, or delete worktrees unless explicitly asked.
- For non-trivial features or fixes, propose worker/worktree plans first.
- For small iteration feedback on an existing diff, keep it in the same worker/worktree when possible.
- Keep changes small and scoped.
- Run relevant validation after changes.

## Short User Prompt

The user should be able to start a new thread with:

```txt
Work on Ares.
```

or:

```txt
Work in the Ares repo and follow the repo kickoff docs.
```

The thread should then self-orient from the repo files above instead of asking the user to paste setup context.
