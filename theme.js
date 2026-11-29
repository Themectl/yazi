const BORDER = { border: { fg: "accent" } };

const FLAVOR = {
  mgr: {
    cwd: { fg: "accent" },
    find_keyword: { fg: "yellow", bold: true, italic: true },
    find_position: { fg: "magenta", bold: true, italic: true },
    marker_copied: { fg: "green", bg: "green" },
    marker_cut: { fg: "red", bg: "red" },
    marker_marked: { fg: "cyan", bg: "cyan" },
    marker_selected: { fg: "yellow", bg: "yellow" },
    count_copied: { fg: "background", bg: "green" },
    count_cut: { fg: "background", bg: "red" },
    count_selected: { fg: "background", bg: "yellow" },
    border_style: { fg: "border" },
  },
  tabs: {
    active: { fg: "accent_foreground", bg: "accent", bold: true },
    inactive: { fg: "foreground", bg: "surface" },
  },
  mode: {
    normal_main: { fg: "accent_foreground", bg: "accent", bold: true },
    normal_alt: { fg: "accent", bg: "surface" },
    select_main: { fg: "background", bg: "green", bold: true },
    select_alt: { fg: "green", bg: "surface" },
    unset_main: { fg: "background", bg: "magenta", bold: true },
    unset_alt: { fg: "magenta", bg: "surface" },
  },
  status: {
    overall: { fg: "foreground", bg: "surface" },
    progress_normal: { fg: "accent", bg: "surface" },
    progress_error: { fg: "red", bg: "surface" },
  },
  pick: BORDER,
  input: BORDER,
  cmp: BORDER,
  confirm: BORDER,
  tasks: BORDER,
  which: { mask: { bg: "surface" } },
};

function style(palette, { fg, bg, ...flags }) {
  // Yazi colors have no alpha; the palette may be #rrggbbaa.
  const color = (name) => `"${palette[name].slice(0, 7)}"`;
  const parts = [];
  if (fg) parts.push(`fg = ${color(fg)}`);
  if (bg) parts.push(`bg = ${color(bg)}`);
  for (const flag of Object.keys(flags)) parts.push(`${flag} = true`);
  return `{ ${parts.join(", ")} }`;
}

export function fromPalette(palette) {
  return Object.entries(FLAVOR)
    .map(([table, keys]) => {
      const lines = Object.entries(keys).map(([key, s]) => `${key} = ${style(palette, s)}\n`);
      return `[${table}]\n${lines.join("")}`;
    })
    .join("\n");
}

export function selectsThemectl(themeToml) {
  const active = themeToml.replace(/^\s*#.*$/gm, "");
  return ["dark", "light"].every((key) =>
    new RegExp(`\\b${key}\\s*=\\s*["']themectl["']`).test(active),
  );
}
