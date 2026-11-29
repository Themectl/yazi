# themectl plugin: Yazi

Applies the current [themectl](https://github.com/Nico-Mayer/themectl) theme
to [Yazi](https://yazi-rs.github.io).

## Install

```sh
themectl install https://github.com/themectl/yazi
```

Then select the flavor once in Yazi's `theme.toml`:

```toml
[flavor]
dark = "themectl"
light = "themectl"
```

The plugin never edits `theme.toml`. It writes one file,
`flavors/themectl.yazi/flavor.toml`, in Yazi's config folder. `themectl doctor`
tells you when the lines above are missing.

A new theme shows on the next Yazi start. A running Yazi keeps its colors.

## Theme section

A theme gives the plugin a Yazi flavor file:

```toml
[variants.mocha]
yazi = { source = "https://raw.githubusercontent.com/catppuccin/yazi/<commit>/themes/mocha/catppuccin-mocha-blue.toml" }
```

`source` is an `https://` URL or a file shipped in the theme:

```toml
[variants.dark]
yazi = { source = "yazi-flavor.toml" }
```

- The file is copied as it is. Any Yazi `theme.toml` or `flavor.toml` works.
- A URL is downloaded once and cached. Pin a tag or commit in the URL.
- Without `source`, the plugin builds a small flavor from the palette: tabs,
  mode, status bar, markers and borders. The rest stays on Yazi's defaults.
- If the download fails, the plugin uses the palette and warns.
- A file that is not in the theme fails the plugin.

## Settings

In `themectl.toml`:

```toml
[yazi]
config_dir = "~/dotfiles/yazi"
```

`config_dir` is Yazi's config folder. The default is `%APPDATA%\yazi\config`
on Windows and `~/.config/yazi` on macOS and Linux. The plugin does not read
`YAZI_CONFIG_HOME`; if you use it, set `config_dir = "$YAZI_CONFIG_HOME"`.

## Development

```sh
mise install
themectl install ./
themectl plugin check .
mise run test
```
