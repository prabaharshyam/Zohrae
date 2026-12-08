# Design skills installed in this project

Claude Code loads every skill in this folder for anyone working on the repository. Each was reviewed before installing (instructions read in full; scripts checked for downloads, installs and deletions). Installed 26 Nov 2026 at the owner's request.

| Skill                           | Source (pinned commit)                                                                                                                                     | Licence                                                     | What it's for                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `frontend-design`               | [anthropics/skills](https://github.com/anthropics/skills) `skills/frontend-design` @ `e4bb5d9`                                                             | Apache 2.0 (LICENSE.txt)                                    | Art direction for new or reshaped UI                                                |
| `ui-ux-pro-max`                 | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) `.claude/skills/ui-ux-pro-max` @ `b244c04` (tests removed) | MIT                                                         | Local design database + search: palettes, font pairings, 141 UX rules, GSAP presets |
| `impeccable`                    | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) `.claude/skills/impeccable` @ `2fc5e14`                                                        | Apache 2.0 (LICENSE, NOTICE.md)                             | Audit, critique, polish, bolder, delight, animate, typeset…                         |
| `web-design-guidelines`         | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `skills/web-design-guidelines` @ `5a37a63`                                         | Vercel (no licence file in repo)                            | Review UI against Vercel's interface guidelines (bundled, no network)               |
| `vercel-react-view-transitions` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `skills/react-view-transitions` @ `5a37a63`                                        | MIT                                                         | Native view transitions in Next.js                                                  |
| `unslop`                        | [heydamir/unslop](https://github.com/heydamir/unslop) `skills/unslop` @ `620163e`                                                                          | CC BY 4.0 (LICENSE): created by Damir Sokolovsky, @heydamir | Remove AI-generated "slop" from UI; give it character                               |

## Notes

- **Zohraé's brand wins over every skill.** The ivory, espresso and ochre palette, Bodoni Moda + Jost, the italic flourishes, the light switch, and the owner's requested 3D, motion and delight are pinned by the brief (BRIEF.md) and the owner. Several skills treat cream + serif + warm accent, italics or rich motion as "AI tells"; their own rules say a pinned brand overrides them. Apply their craft (spacing, contrast, copy, consistency, performance), not their taste defaults.
- **ui-ux-pro-max:** run the search from the repo root: `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>` (its SKILL.md assumes a plugin root variable that isn't set here).
- **impeccable:** its `scripts/impeccable` launcher downloads a small engine binary from the project's GitHub releases on first use and verifies it against `scripts/engine-checksums.txt` before running it. If the download is blocked, the skill falls back to reading the project directly.
- **unslop:** `scripts/snapshot.mjs` and `scripts/story.mjs` need Playwright (already a dev dependency) and, for the story video, ffmpeg.
- **Not installed:** Taste skill (Leonxlnx/taste-skill): it adds a Stop hook that runs its own checker after every reply, its house rules ban tilt and limit the effects the owner asked for, and it is 40 MB.
- **Updating:** re-clone the source at a newer commit, read the diff, copy the skill folder over, and update this table.

## ECC (everything-claude-code)

Installed 8 Dec 2026 at the owner's request from [affaan-m/ECC](https://github.com/affaan-m/ECC) (formerly `everything-claude-code`) @ `4adeee6`, release 2.2.3, MIT. Installed with ECC's own installer, `install.sh --target claude-project --profile minimal` (the profile with no hook runtime), then trimmed for this repo.

What's here:

- **35 agents** in `.claude/agents/` (planner, architect, code-reviewer, typescript-reviewer, react-reviewer, security-reviewer, build-error-resolver, e2e-runner, performance-optimizer, seo-specialist, a11y-architect and more).
- **69 slash commands** in `.claude/commands/` (for example `/plan`, `/build-fix`, `/react-review`, `/feature-dev`, `/quality-gate`, `/security-scan`, `/update-docs`).
- **48 workflow skills** in `.claude/skills/` alongside the design skills (tdd-workflow, verification-loop, e2e-testing, browser-qa, production-audit, click-path-audit, codebase-onboarding, git-workflow and more).
- **Rules** in `.claude/rules/ecc/`: `common/` always loads; `typescript/`, `react/` and `web/` load only when matching files are touched.
- `.claude/scripts/`: helper scripts some commands call (skill health, harness audit, package-manager detection). They run only when such a command is used.

Left out on purpose:

- **Hooks** (the automatic scripts ECC can run on every tool call and session end), its `settings.json` (which would have turned off co-author lines on commits), MCP server templates, Codex/OpenAI copies (`.agents/`), plugin manifests, and the install-state file (it held this machine's paths).
- **Continuous learning v1 and v2**: they need the hooks, and v2 starts a background Claude process that analyses sessions.
- **skill-comply, council-multi-model, deepseek-harness-setup, windows-desktop-e2e**: they spawn extra Claude or Codex runs, or target other tools.
- Agents, commands and rules for languages this repo doesn't use (Python, Go, Rust, Java, Kotlin, Swift, C/C++, C#, PHP, Ruby, Dart/Flutter, Vue and others), the instinct commands, `/jira`, `/pm2`, `/auto-update` (needs the full ECC checkout), and ECC's `/code-review` command (it would shadow Claude Code's built-in `/code-review`).

Some ECC skills still run local scripts when invoked (`ck` saves session notes under `~/.claude`, `skill-stocktake` and `rules-distill` scan skill folders, `agent-self-evaluation` and `delivery-gate` are Python). None of them download code, send data anywhere or read credentials; checked by reading them.

**Updating ECC:** clone `affaan-m/ECC` at a newer tag, run the same installer into a scratch copy, read the diff, and copy over only the folders listed above.
