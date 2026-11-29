# Proposal

## Why

themectl supports no apps itself; every app needs a plugin. This repo holds
only tooling so far, so Yazi does not follow `themectl set`. The themectl
core (API 1) is finished and the zed plugin shows the pattern, so the plugin
can be built now.

## What changes

- Add the plugin files: `plugin.toml`, `index.js`, `theme.js`,
  `theme.schema.json`, `settings.schema.json`.
- `apply` writes one file, `flavors/themectl.yazi/flavor.toml`, in Yazi's
  config folder.
- The theme section is `yazi = { source = "<url or file>" }`. `source` is an
  `https://` URL or a file shipped in the theme. The plugin copies that file
  unchanged.
- Without `source`, the plugin builds a small flavor from the palette (about
  30 keys). Everything else stays on Yazi's defaults.
- If the download of `source` fails, the plugin falls back to the palette and
  warns. If a `source` file is not in the theme, the plugin fails.
- `check` skips the plugin when Yazi's config folder is missing. It warns
  with the exact lines when `theme.toml` does not select the `themectl`
  flavor.
- `reset` removes `flavors/themectl.yazi/flavor.toml`.
- A `[yazi]` setting `config_dir` overrides the config folder.
- Update `AGENTS.md`: the section key is `source`, not `url`.

Not in this change:

- Editing `theme.toml`. The user sets the `[flavor]` lines once.
- A `tmtheme.xml` for code preview colors.
- Changing or checking the content of a `source` file.
- Reloading a running Yazi. The flavor applies on the next start.
- The edits in the themes repo: rename `url` to `source`, add
  `source = "yazi-flavor.toml"` to the variants that bundle a flavor, pin the
  URLs. That is a separate change there.

## Capabilities

### New capabilities

- `yazi-flavor`: how the plugin turns the current themectl theme into Yazi's
  `themectl` flavor file, including the theme section, the palette fallback,
  the health check and the reset.

### Modified capabilities

None.

## Impact

- New files at the repo root: `plugin.toml`, `index.js`, `theme.js`,
  `theme.schema.json`, `settings.schema.json`, `README.md`, a test file.
- `mise.toml` gets Node for the tests. The plugin itself has no dependencies.
- `AGENTS.md` decisions are updated.
- On the user's machine: one file in Yazi's config folder. Network is used
  once per `source` URL; themectl caches the download.
- Themes in the themes repo use `url` today. Until their own change lands,
  every theme gets the palette flavor.
