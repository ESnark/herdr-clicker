// Finding files by name for the Files panel's filter: what to ask git, and the rows its answer
// makes. No Herdr calls here, so it runs under node too.

// How many files a search shows.
export const FOUND = 500;

// The arguments that make git list the files whose name matches. git does the matching, so a big
// repo's full list never reaches this slow JS. Tracked files and new ones; nothing .gitignore
// leaves out. No shell: the same call works on Windows.
// Plain text matches anywhere in the name; with a `*` the pattern is the whole name (*.test.ts).
export function searchArgs(query) {
  // Special characters go in brackets: on Windows git takes a backslash for a slash.
  const literal = query.replace(/[\\?\[]/g, c => c === "\\" ? "[\\\\]" : `[${c}]`);
  const name = query.includes("*") ? literal : `*${literal}*`;
  return ["--no-optional-locks", "-c", "core.fsmonitor=false", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", `:(icase,glob)**/${name}`];
}

// The same match for a name, for folders git doesn't know.
export function nameTest(query) {
  const body = query.split("*").map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*");
  const re = new RegExp(query.includes("*") ? `^${body}$` : body, "i");
  return (name) => re.test(name);
}

// The first `limit` different paths of git's answer (NUL after each), and whether there are more.
// A conflicted file is listed several times; a path ending in / is another repo, not a file.
export function parsePaths(out, limit = FOUND) {
  const paths = new Set();
  for (let at = 0; at < out.length;) {
    let end = out.indexOf("\0", at);
    if (end < 0) end = out.length;
    const path = out.slice(at, end);
    at = end + 1;
    if (!path || path.endsWith("/") || paths.has(path)) continue;
    if (paths.size >= limit) return { paths: [...paths], more: true };
    paths.add(path);
  }
  return { paths: [...paths], more: false };
}

// The rows that show `paths` as an open tree, folders first. A folder whose only content is one
// folder shares that folder's row (src/main/kotlin), which a narrow panel needs. A folder in
// `folded` keeps its row and hides what is in it.
export function treeRows(paths, folded) {
  const root = { dirs: new Map(), files: [] };
  for (const path of paths) {
    const parts = path.split("/"), name = parts.pop();
    let node = root;
    for (const part of parts) {
      if (!node.dirs.has(part)) node.dirs.set(part, { dirs: new Map(), files: [] });
      node = node.dirs.get(part);
    }
    node.files.push({ name, path });
  }
  const out = [];
  const add = (node, prefix, depth) => {
    for (let [name, dir] of [...node.dirs].sort(([a], [b]) => a.localeCompare(b))) {
      while (!dir.files.length && dir.dirs.size === 1) {
        const [[next, inner]] = dir.dirs;
        name += `/${next}`;
        dir = inner;
      }
      const path = prefix ? `${prefix}/${name}` : name, open = !folded.has(path);
      out.push({ name, path, dir: true, open, depth });
      if (open) add(dir, path, depth + 1);
    }
    for (const f of node.files.sort((a, b) => a.name.localeCompare(b.name))) out.push({ name: f.name, path: f.path, dir: false, open: false, depth });
  };
  add(root, "", 0);
  return out;
}
