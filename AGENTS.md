# themectl plugin: Yazi

A [themectl](https://github.com/Nico-Mayer/themectl) plugin that applies the
current theme to Yazi. Built after the themectl core (Rust rewrite) is
finished; the plugin contract is in themectl's `docs/plugins.md` and
`themectl.d.ts`.

## Setup

`mise install` installs the tools, then runs `mise run setup`: it syncs
agent skills and installs the hk git hooks.

## Workflow

Changes go through OpenSpec: `/opsx:propose`, `/opsx:apply`,
`/opsx:archive`.

## Plugin contract (summary)

- Files: `plugin.toml` (`name = "yazi"`, `api = 1`, `description`,
  optional `version`, `platforms`, `palette = true`), `index.js` (exports
  `apply`, optional `check`, `supports`, `reset`), optional
  `theme.schema.json` and `settings.schema.json`.
- `ctx`: `theme` (family, variant, appearance), `section` (this plugin's
  merged theme section or null), `palette` (always full), `settings` (the
  `[yazi]` table in `themectl.toml`), `wallpaper`, `platform`.
- API from `import { ... } from 'themectl'`: `paths`, `fs`, `edit`,
  `exec`, `which`, `asset`, `color`, `log`.
- Use `ctx.section` when the theme has one; otherwise build the theme from
  `ctx.palette`.
- Check it with `themectl plugin check .`; develop with
  `themectl install ./` and `themectl refresh`.

## Decided

- Never edit the user's config: it lives in dotfiles. Write only files
  named `themectl`; the user points the config at them once. `check`
  warns with the exact line when it is missing.
- `reset` removes the `themectl` files.
- Platforms: all.
- Writes the flavor `flavors/themectl.yazi/flavor.toml` in yazi's config
  folder. The user sets once in `theme.toml`:
  `[flavor] dark = "themectl"` and `light = "themectl"`.
- Theme section: `yazi = { url = "<flavor.toml url>" }`, fetched with
  `asset(url)`. Without a section, build the flavor from the palette.
- Applies on the next yazi start; no reload.
