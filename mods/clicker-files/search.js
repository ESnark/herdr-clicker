// Finding files by name for the Files panel's filter: what to ask git, and the rows its answer
// makes. No Herdr calls here, so it runs under node too.

// How many files a search shows, and how many it keeps. The rest are kept to be narrowed (see
// narrow), so a longer text needs no new search.
export const FOUND = 500, KEEP = 5000;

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
export function parsePaths(out, limit = KEEP) {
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

// git's `icase` folds ASCII letters only, so this does too.
const lower = (s) => s.replace(/[A-Z]/g, c => c.toLowerCase());

// The answer for `query` out of `answers` ({ query, paths, more }) that git gave for other texts,
// or null when only git knows. A name that holds the new text holds every part of it, so a
// complete answer for a part has all the files. Plain text only: a `*` or a folder's name
// (`user/index`) doesn't match that way.
export function narrow(answers, query) {
  const same = answers.find(a => a.query === query);
  if (same) return same;
  if (/[*/]/.test(query)) return null;
  const text = lower(query);
  let from = null;
  for (const a of answers) {
    if (a.more || /[*/]/.test(a.query) || !text.includes(lower(a.query))) continue;
    if (!from || a.paths.length < from.paths.length) from = a;
  }
  if (!from) return null;
  return { query, more: false, paths: from.paths.filter(p => lower(p.slice(p.lastIndexOf("/") + 1)).includes(text)) };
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
