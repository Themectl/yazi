# Spec delta

## Purpose

Applies the current themectl theme to the Yazi file manager by writing one
flavor file that Yazi loads, without touching the user's own Yazi config.

## ADDED Requirements

### Requirement: Flavor file output

On apply, the plugin SHALL write exactly one file,
`flavors/themectl.yazi/flavor.toml`, in Yazi's config folder. The plugin MUST
NOT create or change any other file.

#### Scenario: Theme is applied

- **WHEN** themectl applies a theme and Yazi's config folder exists
- **THEN** `flavors/themectl.yazi/flavor.toml` holds the flavor for that
  theme

#### Scenario: User config is untouched

- **WHEN** themectl applies a theme
- **THEN** `theme.toml`, `yazi.toml` and every other file in Yazi's config
  folder is unchanged

### Requirement: Flavor from a source

When the theme section has `source`, the plugin SHALL write the content of
that file unchanged as the flavor. `source` SHALL be an `https://` URL or a
relative path to a file shipped in the theme.

#### Scenario: Source is a URL

- **WHEN** the section is `{ source = "https://.../flavor.toml" }`
- **THEN** the flavor file has the same content as the downloaded file

#### Scenario: Source is a file in the theme

- **WHEN** `source` is `yazi-flavor.toml` and the theme ships that file in
  its variant or family folder
- **THEN** the flavor file has the same content as that file

### Requirement: Flavor from the palette

When the theme section is missing or has no `source`, the plugin SHALL build
the flavor from the palette. The built flavor SHALL set the colors of the
working directory, markers, counts, borders, tabs, mode and status bar from
the palette and SHALL leave file type and icon colors to Yazi's defaults.

#### Scenario: Theme has no yazi section

- **WHEN** the current theme has no `yazi` section
- **THEN** the flavor file sets the active tab and the normal mode to the
  palette accent as background

#### Scenario: Palette color has alpha

- **WHEN** a palette color is `#rrggbbaa`
- **THEN** the flavor uses its first seven characters, `#rrggbb`

#### Scenario: Section without source

- **WHEN** the section is an empty table
- **THEN** the flavor is built from the palette

#### Scenario: Yazi accepts the built flavor

- **WHEN** Yazi starts with the `themectl` flavor selected after a palette
  apply
- **THEN** Yazi starts without a theme error

### Requirement: Source failures

If the download of an `https://` source fails, the plugin SHALL build the
flavor from the palette and log a warning that names the reason. In every
other failure apply SHALL fail with a message that names the problem and
SHALL NOT change the flavor file: a source file that is not in the theme, or
a `source` that is not a string.

#### Scenario: Download fails

- **WHEN** `source` is a URL that was never downloaded and the download
  fails
- **THEN** the palette flavor is written and a warning is logged

#### Scenario: Source file is not in the theme

- **WHEN** `source` is `yazi-flavor.tml` and the theme ships no file with
  that name
- **THEN** apply fails, the message names `yazi-flavor.tml`, and the existing
  flavor file is unchanged

#### Scenario: Source is not a string

- **WHEN** the section is `{ source = 1 }`
- **THEN** apply fails with a message that asks for `source` as a string

### Requirement: Health check

The check SHALL skip the plugin with a message when Yazi's config folder does
not exist. When the folder exists but `theme.toml` does not select the flavor
`themectl` for both `dark` and `light`, the check SHALL warn with the exact
lines to add, and the plugin SHALL still apply.

#### Scenario: Yazi is not set up

- **WHEN** Yazi's config folder does not exist
- **THEN** the plugin is skipped with a message and no file is written

#### Scenario: Theme config does not select the flavor

- **WHEN** `theme.toml` is missing, or selects another flavor for `dark` or
  `light`
- **THEN** a warning shows `[flavor]`, `dark = "themectl"` and
  `light = "themectl"`, and the flavor file is still written

#### Scenario: Theme config selects the flavor

- **WHEN** `theme.toml` has a `[flavor]` table whose `dark` and `light` are
  both `"themectl"`
- **THEN** no warning is shown

### Requirement: Reset

On reset, the plugin SHALL remove `flavors/themectl.yazi/flavor.toml` and no
other file. A missing file SHALL NOT be an error.

#### Scenario: Plugin is no longer supported

- **WHEN** themectl resets the plugin and the flavor file exists
- **THEN** the file is removed and `theme.toml` is unchanged

#### Scenario: Nothing to remove

- **WHEN** themectl resets the plugin and the flavor file does not exist
- **THEN** reset succeeds

### Requirement: Config folder location

The plugin SHALL use Yazi's default config folder for the platform:
`%APPDATA%\yazi\config` on Windows and `yazi` in the user config folder on
macOS and Linux. When the `[yazi]` setting `config_dir` is set, the plugin
SHALL use that folder instead, for apply, check and reset.

#### Scenario: Default on Windows

- **WHEN** `config_dir` is not set on Windows
- **THEN** the flavor file is
  `%APPDATA%\yazi\config\flavors\themectl.yazi\flavor.toml`

#### Scenario: Default on macOS and Linux

- **WHEN** `config_dir` is not set on macOS or Linux and the user config
  folder is the default `~/.config`
- **THEN** the flavor file is
  `~/.config/yazi/flavors/themectl.yazi/flavor.toml`

#### Scenario: Custom folder

- **WHEN** `config_dir = "~/dotfiles/yazi"` is set
- **THEN** the flavor file is
  `~/dotfiles/yazi/flavors/themectl.yazi/flavor.toml`

### Requirement: Theme section schema

The plugin SHALL ship a schema for the `yazi` theme section that allows only
the string key `source`, so editors flag any other key.

#### Scenario: Old key in the section

- **WHEN** a theme file has `yazi = { url = "https://..." }` and the editor
  uses the generated themectl schema
- **THEN** the editor flags `url`
