# Agent instructions and skills

Simorgh's instructions and skills for AI coding agents are kept in shared, tool-neutral locations, so Copilot, Codex, Claude Code and other agents get the same guidance from a single source.

## Layout

```text
repo/
├─ AGENTS.md                          # repo-wide instructions (single source of truth)
├─ CLAUDE.md                          # imports AGENTS.md for Claude Code
├─ .agents/
│  └─ skills/
│     └─ <skill-name>/SKILL.md        # task-specific skills
├─ .claude/
│  └─ skills -> ../.agents/skills     # symlink so Claude Code finds the same skills
└─ .github/
   └─ instructions/
      └─ *.instructions.md            # path-specific instructions (Copilot only)
```

## Which tool reads what

| File or folder                           | Copilot                                 | Codex                                | Claude Code                          |
| ---------------------------------------- | --------------------------------------- | ------------------------------------ | ------------------------------------ |
| `AGENTS.md`                              | Most surfaces (see below)               | Yes                                  | Via `CLAUDE.md`                      |
| `.agents/skills/`                        | Yes                                     | Yes                                  | Via the `.claude/skills` symlink     |
| `.github/instructions/*.instructions.md` | Yes, applied automatically by `applyTo` | Only when `AGENTS.md` points to them | Only when `AGENTS.md` points to them |

Copilot also reads `.claude/skills`. It lists each skill once, so the symlink doesn't duplicate them.

## Repo-wide instructions (`AGENTS.md`)

Use `AGENTS.md` for short guidance that applies to almost every task: architecture, conventions, testing and service-awareness. It is loaded into every session, so keep it concise and move detailed, task-specific procedures into skills.

Don't add a `.github/copilot-instructions.md` as well. Copilot tools that support both would load the same instructions twice.

> [!NOTE]
> Not every Copilot surface reads `AGENTS.md`. The Copilot cloud agent, Copilot CLI, Copilot Chat in Visual Studio Code and Copilot code review on GitHub.com do, but the following only read `.github/copilot-instructions.md`, so they don't get the repo-wide instructions:
>
> - Copilot Chat on GitHub.com and in Visual Studio, JetBrains IDEs, Eclipse and Xcode
> - Copilot code review in Visual Studio Code, Visual Studio and JetBrains IDEs
>
> See [Support for different types of custom instructions](https://docs.github.com/en/copilot/reference/custom-instructions-support) for the latest list.

`CLAUDE.md` contains only `@AGENTS.md`, which Claude Code expands into the full file. Newer versions of Claude Code can read `AGENTS.md` directly, but the import also covers older versions, and a personal `CLAUDE.local.md` won't stop `AGENTS.md` loading. Add instructions to `AGENTS.md`, not `CLAUDE.md`.

## Path-specific instructions (`.github/instructions/`)

Files named `NAME.instructions.md` with an `applyTo` glob in their frontmatter are applied automatically by Copilot when it works on matching files:

```md
---
applyTo: 'src/app/components/**'
---

Use React function components.
```

`applyTo` is optional. Without it, Copilot doesn't apply the file automatically, but you can still attach it to a chat request manually.

Other agents don't support `applyTo`, so list each file in the "When to reference instruction files" section of `AGENTS.md` with when to read it.

## Skills (`.agents/skills/`)

A skill is a folder with a `SKILL.md` file and optional supporting files (for example `references/` or `scripts/`). Agents read each skill's `name` and `description` up front and load the full file only when a task matches, so skills suit detailed, repeatable workflows that don't belong in every session.

```md
---
name: my-skill
description: What the skill does and when it should (and shouldn't) be used.
---

Step-by-step instructions.
```

- Add new skills under `.agents/skills/`. Don't add them to `.claude/skills` or `.github/skills` directly.
- Write the `description` carefully: agents decide whether to use a skill based on it.
- Stick to the [Agent Skills](https://agentskills.io) standard fields (`name`, `description`) where possible. Tool-specific frontmatter is ignored by other tools.

> [!NOTE]
> On Windows, Git only creates the `.claude/skills` symlink when symlinks are enabled (`git config core.symlinks true`, with Developer Mode on). Without it, Claude Code won't find the skills.

## Personal instructions and skills

You can also keep your own instructions and skills in your home directory. They apply across every repo you work in and aren't committed, so they're a good place for personal preferences such as commit message style, tone or how you like changes explained.

| Tool        | Personal instructions                                                                                                                                                       | Personal skills                             |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Copilot     | `~/.copilot/copilot-instructions.md`, or modular `~/.copilot/instructions/**/*.instructions.md`. Copilot Chat on GitHub.com also has its own personal instructions setting. | `~/.copilot/skills/` or `~/.agents/skills/` |
| Codex       | `~/.codex/AGENTS.md`                                                                                                                                                        | `~/.agents/skills/`                         |
| Claude Code | `~/.claude/CLAUDE.md`, or modular rules in `~/.claude/rules/`                                                                                                               | `~/.claude/skills/`                         |

Anything the whole team should follow belongs in `AGENTS.md` or a repo skill instead, so everyone gets it.

## How they combine

When an agent works on a task, it may use:

1. **Personal instructions** from your home directory, if you have any.
2. **Repo-wide instructions** (`AGENTS.md`) for broad repository guidance.
3. **Path-specific instructions** whose `applyTo` matches the file being worked on. These are used alongside the repo-wide instructions, not instead of them.
4. **Relevant skills**, repo or personal, chosen from the prompt and each skill's `description`.
5. **Your prompt**, the immediate request.

This is a mental model rather than a precedence order. The docs don't define a full precedence algorithm for every tool, so don't assume "more specific wins" beyond the documented `applyTo` matching. Avoid writing instructions that contradict each other across these layers.

## Official docs

- [AGENTS.md](https://agents.md)
- [Agent Skills standard](https://agentskills.io)
- [Copilot: support for different types of custom instructions](https://docs.github.com/en/copilot/reference/custom-instructions-support)
- [Copilot: agent skills](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)
- [Codex: build skills](https://developers.openai.com/codex/skills)
- [Claude Code: memory and CLAUDE.md](https://code.claude.com/docs/en/memory)
- [Claude Code: skills](https://code.claude.com/docs/en/skills)
