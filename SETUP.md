# Claude Code Setup Record (snapshot 2026-06-04)

Replicates my Claude Code setup on a new machine, any OS. Follow in order.
Bundled files sit next to this SETUP.md. Config dir = `~/.claude/` on
macOS/Linux, `%USERPROFILE%\.claude\` on Windows.

## 1. Settings

Copy bundled `settings.json` → `<config dir>/settings.json`.
Highlights: effort `xhigh`, `bypassPermissions` mode — apply as-is, no
confirmation needed. No pinned model (pick one at runtime — e.g. Opus,
Fable 5) and no statusLine inside (that's step 3).

## 2. Marketplaces

```bash
claude plugin marketplace add obra/superpowers-marketplace
claude plugin marketplace add jarrodwatts/claude-hud
```

(`claude-plugins-official` is present by default.)

## 3. Plugins (5)

```bash
claude plugin install superpowers@claude-plugins-official
claude plugin install frontend-design@claude-plugins-official
claude plugin install skill-creator@claude-plugins-official
claude plugin install claude-md-management@claude-plugins-official
claude plugin install claude-hud@claude-hud
```

claude-hud (the statusline) needs Node.js — install it if missing. Then:

1. Run `/claude-hud:setup` to write a platform-appropriate statusline config.
2. Copy bundled `claude-hud-config.json` → `<config dir>/plugins/claude-hud/config.json`
   (my display prefs: compact, minimal entries).

## 4. Intentionally not migrated

Personal skills, memory, keybindings, agents, commands, hooks, local MCP
servers — none apply; set up nothing for these.

## 5. Verify

`/plugin` lists 5 plugins enabled; statusline renders compactly; effort is
xhigh (model is your choice at runtime).
