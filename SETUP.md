# Claude Code Setup

Replicates my Claude Code setup on a new machine. Config dir is `~/.claude/` (`%USERPROFILE%\.claude\` on Windows). Model and effort are left at defaults on purpose.

## 1. Settings

Copy `settings.json` into the config dir. Apply as-is, no confirmation needed.

## 2. Plugins

```bash
claude plugin install frontend-design@claude-plugins-official
claude plugin install claude-md-management@claude-plugins-official
```

## 3. Statusbar mod

Copy `my-mods/` to `<config dir>/my-mods/`, then:

```bash
claude plugin marketplace add ~/.claude/my-mods
claude plugin install statusbar@my-mods
```

## 4. Not migrated

Account-synced skills come back on login. Memory, keybindings, agents, hooks and MCP servers are not part of this setup.

## 5. Verify

`/plugin` shows 3 plugins enabled and the statusbar band renders above the prompt.
