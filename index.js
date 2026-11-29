import { asset, fs, log, paths } from "themectl";
import { fromPalette, selectsThemectl } from "./theme.js";

function configDir(ctx) {
  const dir = ctx.settings.config_dir;
  if (dir) return paths.expand(dir);
  return `${paths.config}/${ctx.platform === "windows" ? "yazi/config" : "yazi"}`;
}

function flavorFile(ctx) {
  return `${configDir(ctx)}/flavors/themectl.yazi/flavor.toml`;
}

function locate(source) {
  if (!source.startsWith("https://")) return asset(source, { from: "theme" });
  try {
    return asset(source);
  } catch (e) {
    log.warn(`used the palette, ${e.message}`);
    return null;
  }
}

function build(ctx) {
  const source = ctx.section?.source;

  if (source === undefined) {
    log.debug("no source in the theme, used the palette");
    return fromPalette(ctx.palette);
  }
  if (typeof source !== "string") {
    throw new Error('the yazi section needs "source" as a string');
  }

  const path = locate(source);
  return path === null ? fromPalette(ctx.palette) : fs.read(path);
}

export function check(ctx) {
  const dir = configDir(ctx);
  if (!fs.exists(dir)) throw new Error(`yazi config folder not found: ${dir}`);

  const theme = `${dir}/theme.toml`;
  if (!fs.exists(theme) || !selectsThemectl(fs.read(theme))) {
    log.warn(`add to ${theme}: [flavor] with dark = "themectl" and light = "themectl"`);
  }
}

export function apply(ctx) {
  fs.write(flavorFile(ctx), build(ctx));
}

export function reset(ctx) {
  fs.remove(flavorFile(ctx));
}
