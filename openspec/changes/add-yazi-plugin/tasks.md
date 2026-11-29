# Tasks

## 1. Scaffold

- [x] 1.1 Add `plugin.toml` (`name = "yazi"`, `api = 1`, `description`, `version = "0.1.0"`, `palette = true`) and an `index.js` with an empty `apply`; verify `themectl plugin check .` passes
- [x] 1.2 Add `node` to `mise.toml` and a `test` task that runs `node --test`, as in `../zed/mise.toml`; verify `mise run test` runs and reports zero tests
- [x] 1.3 Add `theme.schema.json` (only `source`, strict) and `settings.schema.json` (only `config_dir`, strict); verify `themectl plugin check .` still passes

## 2. Flavor logic (`theme.js`)

- [x] 2.1 Implement `fromPalette(palette)` with the table from `design.md`, returning a TOML string. Add tests in `test/theme.test.js`: the output has the tables `[mgr]`, `[tabs]`, `[mode]` and `[status]`, `tabs.active` and `mode.normal_main` use the palette accent as `bg`, no `undefined` appears in the output, a `#rrggbbaa` palette color is written as `#rrggbb`, the output ends with one newline; verify `mise run test` passes
- [x] 2.2 Implement `selectsThemectl(text)`. Add tests: a `[flavor]` table with both lines is true, only `dark` is false, another flavor name is false, both lines commented out is false, an empty string is false; verify `mise run test` passes

## 3. Hooks (`index.js`)

- [x] 3.1 Add the config folder helper (`config_dir` setting, else `paths.config` plus `yazi/config` on Windows or `yazi` elsewhere); verify with a temporary `config_dir` in `themectl.toml` that `themectl refresh -v` writes into that folder
- [x] 3.2 Implement `apply` as in the design flow: palette when there is no `source`, fail when `source` is not a string, palette plus warning when the `https://` `asset` call throws, fail when a relative `source` is not in the theme, write `flavors/themectl.yazi/flavor.toml` last. Verify by `themectl install ./` and `themectl set` against the temporary `config_dir` for five cases: a theme without a yazi section (palette flavor), a local theme with a URL `source` (file equals the download), a local theme with `source = "yazi-flavor.toml"` (file equals the bundled one), a `source` that returns 404 (warning and palette flavor), and a relative `source` that is not in the theme (plugin fails, file unchanged)
- [x] 3.3 Implement `check`: throw when the config folder is missing, warn with the `[flavor]` lines when `theme.toml` does not select `themectl`. Verify with `themectl doctor` for three cases: missing folder (skipped with message), `theme.toml` with another flavor (warning, file still written on `set`), `theme.toml` with both lines (no warning)
- [x] 3.4 Implement `reset`: remove the flavor file. Verify by setting `palette = "never"` in `[yazi]` and applying a theme without a yazi section, then checking that the file is gone and a second run does not fail
- [x] 3.5 Add a `README.md`: install command, the one-time `[flavor]` lines for `theme.toml`, the `yazi = { source }` section with one URL example and one file example, the `config_dir` setting with the hint `config_dir = "$YAZI_CONFIG_HOME"` for users of that variable, the note that the flavor applies on the next Yazi start; verify each command in it runs as written

## 4. Verify in Yazi

- [x] 4.1 Remove the broken symlink `%APPDATA%\yazi\config\flavors\themectl.yazi\flavor.toml` (it points to the missing `~/.config/themectl/current/yazi-flavor.toml`); verify `themectl set` with the real config folder writes a regular file there
- [ ] 4.2 Apply a palette theme, one dark and one light, and start Yazi 26.9.1; verify it starts without a theme error and that tabs, mode, status bar, markers, borders, the hovered row, the input box and the which and help popups are readable. Fix mapping entries that are wrong and verify `mise run test` still passes
- [ ] 4.3 Apply a local theme whose `source` is the Catppuccin Mocha URL and start Yazi; verify it starts without an error and a code file previews with colors. If Yazi reports the missing `syntect_theme` file, stop and report before going on
- [ ] 4.4 Apply a local theme whose `source` is the bundled Nord `yazi-flavor.toml` (from `../../themes/nord/dark`) and start Yazi, then open the help popup; verify there is no theme error. The file uses `[help]` keys that Yazi 26.9.1 no longer has. If Yazi reports an error, stop and report: the fix belongs in the themes repo
- [ ] 4.5 Run the reset from 3.4 against the real config folder and start Yazi; note what Yazi does when the selected flavor has no `flavor.toml`, add one sentence about it to `README.md`, then apply a theme again and verify Yazi is themed
- [x] 4.6 Update the "Decided" list in `AGENTS.md`: the section is `yazi = { source = "<url or file>" }`, a failed download falls back to the palette; verify no line there contradicts `specs/yazi-flavor/spec.md`

## Workflow follow-up

- Themes repo, separate change: rename `url` to `source` in the `yazi` sections, add `source = "yazi-flavor.toml"` to the 11 variants that bundle a flavor, pin the URLs to a tag or commit.
- Archive this change after the code review.
