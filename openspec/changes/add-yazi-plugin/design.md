# Design

## Context

See `proposal.md` for the motivation and `specs/yazi-flavor/spec.md` for the
behavior. The zed plugin (`../zed`) is the model; this design only records
what differs. Facts that shape it, checked against themectl 1.0.0, its
source, and a local Yazi 26.9.1 on Windows:

- The plugin API has `fs.read/write/remove/exists`, `asset`, `log` and
  `paths`. It has no TOML reader and cannot list or remove folders.
- `asset(url)` downloads once and caches without expiry. It throws when the
  download fails or a relative file is not found.
- `fs.write` follows a symlink and fails with "is a broken symlink" when the
  target is gone. It creates missing parent folders and skips unchanged
  content.
- A `check` hook that throws makes themectl skip `apply` for that plugin.
- `ctx.palette` always has `surface`, `border`, `selection` and
  `accent_foreground`; the core derives them when the theme has none.
- A Yazi flavor is a folder `flavors/<name>.yazi/` with a `flavor.toml` in
  the same format as `theme.toml`. Upstream "theme" files (Catppuccin, Tokyo
  Night) and "flavor" files (Rosé Pine) use the same sections.
- Yazi's config folder is `%APPDATA%\yazi\config` on Windows and
  `~/.config/yazi` on macOS and Linux. `paths.config` is `%APPDATA%` on
  Windows and the XDG config folder elsewhere.
- The themes repo has 11 variants with a bundled `yazi-flavor.toml` and 10
  variants with a URL. The key names below were read from the bundled Nord
  file, which is written for Yazi 26.5.6.
- On this machine `flavors/themectl.yazi/flavor.toml` is a broken symlink
  left by the old themectl version.

Not verified, covered by tasks:

- What Yazi does when `syntect_theme` in a flavor points to a missing file
  (the Catppuccin files do this).
- What Yazi does when `theme.toml` selects a flavor whose `flavor.toml` is
  gone (the state after `reset`).

## Goals / Non-goals

**Goals:**

- A source flavor is copied without the plugin knowing its content.
- The plugin knows no theme names and no URLs.
- Pure logic that is testable without themectl.

**Non-goals:**

- Full coverage of Yazi's theme keys in the palette flavor.
- Refreshing a cached `source`. The theme pins a tag or commit in the URL.
- Reading `YAZI_CONFIG_HOME`. `config_dir` covers custom folders.
- Repairing a broken symlink at the flavor path. The `fs.write` error names
  it.
- Handling `palette = "never"` inside the plugin. The core handles it when
  the theme has no section.

## Decisions

### Two modules: `index.js` and `theme.js`

Same split as zed. `index.js` exports the hooks and does all I/O through the
`themectl` module. `theme.js` has no imports and holds two pure functions:

- `fromPalette(palette)` returns the flavor as a TOML string.
- `selectsThemectl(text)` tells whether a `theme.toml` text selects the
  flavor.

Why: Node cannot resolve the `themectl` import, so only a module without it
can be tested with `node --test`.

### Source loading and the failure split

```
section?.source
   | undefined ---------------------> fromPalette
   v
not a string ------------------------> throw
   v
https source:  asset(source) --throws--> log.warn -> fromPalette
other source:  asset(source, { from: "theme" }) --throws--> throw
   v
fs.read(path)
   v
fs.write(flavors/themectl.yazi/flavor.toml)
```

- Only the `https://` download is inside the `try`, as in zed. A file that is
  not in the theme fails the plugin, so a typo is not hidden by the fallback.
- The file content is written as read. No parsing and no checks: the API has
  no TOML reader, and a bad flavor shows up as a Yazi error on start.
- `fs.write` is the last step, so a failed apply leaves the old file.

Alternative: a fixed file name (`yazi-flavor.toml`) that the plugin looks for
without a section. Rejected in the exploration: hidden behavior, and it does
not work with `palette = "never"`.

Alternative: rewrite `syntect_theme` in the copied file. Rejected: it needs a
TOML edit of foreign content. A task checks what Yazi does with the
Catppuccin value first.

### Palette flavor

`fromPalette` writes the tables below with a small emitter: one `[table]`
per section and one `key = { fg = "...", bg = "...", bold = true }` line per
key. Values are only color strings and `true`, so no TOML library is needed.
The output has no comments and ends with a newline.

| Table | Key | Style |
| --- | --- | --- |
| `mgr` | `cwd` | fg `accent` |
| `mgr` | `find_keyword` | fg `yellow`, bold, italic |
| `mgr` | `find_position` | fg `magenta`, bold, italic |
| `mgr` | `marker_copied` | fg and bg `green` |
| `mgr` | `marker_cut` | fg and bg `red` |
| `mgr` | `marker_marked` | fg and bg `cyan` |
| `mgr` | `marker_selected` | fg and bg `yellow` |
| `mgr` | `count_copied` | fg `background`, bg `green` |
| `mgr` | `count_cut` | fg `background`, bg `red` |
| `mgr` | `count_selected` | fg `background`, bg `yellow` |
| `mgr` | `border_style` | fg `border` |
| `tabs` | `active` | fg `accent_foreground`, bg `accent`, bold |
| `tabs` | `inactive` | fg `foreground`, bg `surface` |
| `mode` | `normal_main` | fg `accent_foreground`, bg `accent`, bold |
| `mode` | `normal_alt` | fg `accent`, bg `surface` |
| `mode` | `select_main` | fg `background`, bg `green`, bold |
| `mode` | `select_alt` | fg `green`, bg `surface` |
| `mode` | `unset_main` | fg `background`, bg `magenta`, bold |
| `mode` | `unset_alt` | fg `magenta`, bg `surface` |
| `status` | `overall` | fg `foreground`, bg `surface` |
| `status` | `progress_normal` | fg `accent`, bg `surface` |
| `status` | `progress_error` | fg `red`, bg `surface` |
| `pick`, `input`, `cmp`, `confirm`, `tasks` | `border` | fg `accent` |
| `which` | `mask` | bg `surface` |

The palette `selection` is not used. Found during apply: some themes (GitHub,
Nord) set it to the foreground color, so text on it is unreadable. Yazi's
default for selected text is reversed colors, which works in every theme.

Everything else stays on Yazi's defaults. `[filetype]` uses ANSI color
names, so it follows the themed terminal. `[icon]` uses fixed hex colors, so
icons look the same in every theme. The borders of `which`, `help` and
`spot` also stay default.

Palette colors may be `#rrggbbaa`. The emitter cuts every color to
`#rrggbb`, because a Yazi flavor has no alpha.

The flavor is the same for light and dark themes; only the palette differs.
The table is the starting point; small changes after a visual check in Yazi
are expected and do not change the spec.

Alternative: a full flavor like the 175-line Nord file. Rejected in the
exploration: more keys to keep in step with Yazi, and file type rules go
stale.

### Config folder

`ctx.settings.config_dir` when set, passed through `paths.expand`. Otherwise
`paths.config` joined with `yazi/config` on Windows and `yazi` elsewhere. One
helper is used by `apply`, `check` and `reset`.

### Check

- Throw `yazi config folder not found: <path>` when the folder is missing.
  This skips apply, which is right: without the folder the user has no
  `theme.toml` that could select the flavor.
- Otherwise read `theme.toml` if it exists and pass it to `selectsThemectl`.
  If it returns false, or the file is missing, `log.warn` the three lines to
  add. Do not throw, or apply would be skipped and the user could never
  complete the one-time setup.

`selectsThemectl` drops comment lines, then looks for `dark = "themectl"`
and `light = "themectl"` with a regex. A regex instead of a parser, as in
zed: a wrong match only causes a missing or extra hint.

### Reset

`fs.remove` on the flavor file only. The empty `themectl.yazi` folder stays,
because the API cannot remove folders. `theme.toml` still selects the flavor
after a reset; a task checks what Yazi does then, and the README says it.

### Schemas

- `theme.schema.json`: object with the string property `source`,
  `additionalProperties: false`.
- `settings.schema.json`: object with the string property `config_dir`,
  `additionalProperties: false`. The core adds its own `palette` key.

### Tests and tooling

`test/theme.test.js` runs with `node --test`. `mise.toml` gets `node` and a
`test` task, copied from the zed plugin. No package manager and no
dependencies.

## Risks / trade-offs

- [Key names come from a flavor written for Yazi 26.5.6; a wrong key may be
  ignored or may stop Yazi from loading the flavor] → A task starts Yazi
  26.9.1 with the palette flavor and checks each area by eye.
- [The 11 bundled flavors use `[help]` keys `on`, `run`, `desc` and
  `footer`; the Yazi 26.9.1 preset has `chord` and `action` and no `footer`.
  Yazi may reject the old keys; not verified] → A task starts Yazi with a
  bundled flavor. If Yazi reports an error, the fix belongs in the themes
  repo, not in the plugin.
- [Catppuccin's `syntect_theme` points to a file nobody installs] → A task
  tests it. If Yazi shows an error, stop and revisit the design; the likely
  fix is in the themes repo (bundle the flavor without that line).
- [After `reset`, `theme.toml` selects a flavor without a `flavor.toml`] → A
  task tests it and the README states the result. Reset only happens when
  the user sets `palette = "never"` and the theme has no section.
- [`asset` caches a URL without expiry, and today's theme URLs point at
  `main`] → The themes repo change pins them. A new tag is a new URL.
- [A URL that returns a wrong file is copied as is] → Accepted. Yazi reports
  the error on start; the plugin cannot parse TOML.
- [Until the themes repo renames `url` to `source`, every theme gets the
  palette flavor] → Expected; `log.debug` says the palette was used.
- [The broken symlink on this machine makes the first apply fail] → A task
  removes it by hand before the first real apply.
- [Only Windows is tested in this change; the macOS and Linux path is checked
  by reading only] → `config_dir` is the way out if the default is wrong.
