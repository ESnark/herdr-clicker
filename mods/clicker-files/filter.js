// What the Files panel's filter menu hides: folders by kind and files by extension. No Herdr
// calls here, so it runs under node too.

// The two kinds of folder. `names` are always of that kind; `ignored` only when git ignores the
// folder, as their names are also used for source people keep (build/, vendor/).
export const KINDS = {
  deps: {
    label: "Dependencies",
    names: ["node_modules", "bower_components", "jspm_packages", ".pnpm-store", ".venv", "venv", "site-packages", "__pypackages__", "Pods"],
    ignored: ["vendor"],
  },
  caches: {
    label: "Build caches",
    names: ["__pycache__", ".pytest_cache", ".mypy_cache", ".ruff_cache", ".tox", ".nox", ".gradle", ".kotlin", ".turbo", ".parcel-cache", ".next", ".nuxt", ".svelte-kit", ".angular", "DerivedData"],
    ignored: ["dist", "build", "target", "out", "coverage", ".build", ".cache"],
  },
};

const kindOf = new Map(), kindIfIgnored = new Map();
for (const [kind, { names, ignored }] of Object.entries(KINDS)) {
  for (const n of names) kindOf.set(n, kind);
  for (const n of ignored) kindIfIgnored.set(n, kind);
}

// Whether git has to say if a folder of this name is ignored.
export const needsIgnoreCheck = (name) => kindIfIgnored.has(name);

// The outermost folder on `path` (the last part included) that is hidden, or null. `shown` says
// which kinds show; `ignored(folder)` whether git ignores it.
export function hiddenFolder(path, shown, ignored) {
  if (shown.deps && shown.caches) return null;
  for (let at = 0; at <= path.length;) {
    let end = path.indexOf("/", at);
    if (end < 0) end = path.length;
    const name = path.slice(at, end), folder = path.slice(0, end);
    const kind = kindOf.get(name) ?? (kindIfIgnored.has(name) && ignored(folder) ? kindIfIgnored.get(name) : null);
    if (kind && !shown[kind]) return folder;
    at = end + 1;
  }
  return null;
}

// The folder names a search leaves out. (Ignored folders are not searched in the first place.)
export const hiddenNames = (shown) => Object.entries(KINDS).flatMap(([kind, k]) => shown[kind] ? [] : k.names);

// A file's extension: ".ts", lower case; "" for none (Makefile, .gitignore).
export function extOf(path) {
  const name = path.slice(path.lastIndexOf("/") + 1), dot = name.lastIndexOf(".");
  return dot > 0 && dot < name.length - 1 ? name.slice(dot).toLowerCase() : "";
}
