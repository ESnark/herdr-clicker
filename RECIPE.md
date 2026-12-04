# Clicker

Herdr's default window (the look of Herdr 0.1.19), tuned for working one workspace at a time. The Agents list shows
only the selected space's agents by default. Resting the pointer on a space shows a card of
that space's agents beside it, so another space's agent is one click away. The Files panel
follows the focused pane into whatever git worktree it is in, lets you pick any worktree of
that repo, and previews Markdown and Mermaid files, diagrams and images included, and image
files.

## What you see

Left to right, then top to bottom, as in Herdr's `main` layout:

- **Sidebar**, 268 px (44–480, drag its edge), theme `chrome` background. Below 160 px
  its parts draw a compact rail. Its button folds it to a rail (44 px, 76 on macOS) or hides
  it, as Settings › Look › Sidebar button says:
  - Top, 46 px, drags the window: a "Search or run" field (the command palette; on macOS it
    sits in the Spaces part, under the window buttons) and the sidebar button.
  - **Spaces** and **Agents** (`clicker-side`), sharing the rest equally (weight 1 each, at
    least 90 px). The Spaces heading has a New space button.
  - Footer, 32 px: the machine menu (go to a machine's space, add or manage machines) and
    Settings, with a dot when an update is ready.
- **Work column**, the rest of the width:
  - Tab bar, 46 px, drags the window (shipped `sheet-tabs`). A tab takes the color of the
    program in it. Its Files and Changes buttons, for the panels turned on in Herdr's
    welcome, open the right panel, and each space remembers which one was open.
  - The sheet: the shown tab's panes, 1 px apart, each with a 32 px header (shipped
    `sheet-pane`: the program, its folder and git branch). Panes you are not in are veiled
    15%. On the right, a hidden panel, 368 px (280–900): a stack of **Files**
    (`clicker-files`) and **Changes** (shipped `changes`), both `bare`.
  - 8 px margins at the right and the bottom. The bottom strip holds `clicker-clipboard`,
    which draws nothing.

There is no status bar: the Agents heading counts the agents. Settings › Look has the
layout's options, saved in `settings.json` under `layouts.clicker`: Pane gaps (off, 4, 8,
12), Sidebar button (fold to a rail or hide), Space marks (color dots or letters), Helpers
(shown or folded at first). No look of its own: theme, fonts and colors come from the
person's settings.

## How it behaves

Agent statuses look as in Herdr everywhere: `working` a spinner, `blocked` a red
"Needs you" pill, `done` a dot, `idle` a ring.

**Agents list.** The sort button at the right of its heading opens a menu of this mod's
own: **Selected workspace** (the default), Priority, Grouped by space. The pick is kept in
shared `clicker-agents.sort`, so Herdr's layout keeps its own. Selected workspace lists only
the shown space's agents, as Grouped by space draws them, under one header with the space's
name; when only other spaces have agents it says "No agents in <space>.". Switching spaces
switches the list. The heading counts all agents and, unless the sort is Priority, says how
many in all spaces need you. Everything else is Herdr's list: pins, helpers (folds kept for
each agent), times since the last change, and the order for `agent.next`, `agent.prev` and
`agent.select` (the shown agents first).

**Spaces list.** Resting the pointer 300 ms on a space that has agents opens a card to
the right of its row (in the folded rail, clear of the rail). It lists that space's
agents: program icon, a label (the tab's name if someone named it, else the agent's own
title, else the program), and the status mark. Clicking one focuses its pane (switching
space and tab). The card closes 250 ms after the pointer leaves both row and card, so the
pointer can cross the gap. Spaces without agents get no card. Past 320 px the list scrolls.
Each row also ends with one mark per agent that needs attention, at most 5: a red `!` for
one waiting on you, a blue dot for one that finished while you weren't looking, a spinner for
one working. Agents you have already looked at get none. The most urgent come first, so past
5 the spinners drop first. The folded rail keeps its single dot; there a space with agents
names itself in its card, not in a tooltip.

**Clipboard from another machine.** A program in a pane on another machine copies to that
machine's clipboard: Herdr's terminals there have no `SSH_CONNECTION`, so it doesn't know it
is far away. Herdr passes OSC 52 from those terminals to this clipboard, but only some
programs send it. So `clicker-clipboard` reads the clipboard of the focused pane's machine
every second and copies new text here (`mods/clicker-clipboard/clipboard.js`). Its block is
the strip under the panes, which always shows: a mod starts the first time its block shows,
and the sidebar can start hidden.
- Only changes it sees are copied. The first read, and the first read after focus moves to
  another machine or after a pause, only note what is there.
- It reads while the window is in front, and for 15 s after it goes to the back, so you can
  copy there and paste in another app.
- One way only: nothing goes from here to the other machine. Text over 1 MiB stays there.
- The other machine sends only a checksum (`cksum`) unless the text changed.
- On a machine with a desktop, text copied at that desktop comes over too, while a pane on
  that machine has the focus.
- Windows has no `sh`. When `sh` is not found there, the mod asks `git --exec-path` where Git
  for Windows is and runs its `usr\bin\sh.exe`, which reads the Windows clipboard from
  `/dev/clipboard`. CRLF line ends come over as LF. A Windows machine without Git is asked
  again after a minute.

**Files panel.**
- *Frame.* With `bare`, as the layout sets it, the panel has no frame of its own: the sheet
  shows through, and its header is 32 px without a line under it, as in Herdr's Files panel.
- *Worktrees.* In a git repo the header shows a select with the shown worktree's branch.
  It lists "Follow focused pane" and every worktree of the focused pane's repo
  (`git worktree list`, on that pane's machine): branch, path, "main checkout", and how
  many agents work in it. Following, the root is the top of the worktree the focused
  pane's live folder is in (the deepest one: a worktree can sit inside the main checkout).
  A picked worktree shows a pin and holds until focus moves to another pane or that pane
  moves to another worktree. The shown worktree is published as shared
  `clicker-files.worktree` (`{ space, on, root, picked }`).
- *Search.* A bar at the bottom of the panel has a search button at its left. It shows a field
  in the bar, and hides it again; the field takes the keyboard when it shows. Esc in it hides it
  too. Hiding it ends the search and the tree is back as it was. The text matches anywhere in the file's name (not in its
  folders), upper and lower case alike; with a `*` it is the whole name (`*.test.ts`). git finds
  the files in the whole shown worktree on its machine: tracked and new ones, not those
  `.gitignore` leaves out. The first key after a pause searches at once, the next ones 80 ms after
  the last key. A text that holds an earlier one (`userc` after `user`) is picked out of the
  earlier answer without git, if that answer was complete (up to 5,000 files are kept), and a
  text searched before shows its answer again. The files found show in their folders, all open (a click
  closes one); a folder that holds only one folder shares its row (`src/main/kotlin`). At most
  500 files show. The search runs again after the panel refreshes, less often when it is slow.
  The search stays while a file is open and when the panel moves to another worktree of the
  space. Each space has a search of its own, until Herdr restarts. Outside a git repo only the
  open folders are searched.
- *Filter.* The bar's filter button, at its right, opens a menu of checkboxes above it. The
  button is blue while the filter isn't at its defaults.
  - **Show**: **Dependencies** (`node_modules`, `.venv`, `Pods`, …) and **Build caches**
    (`__pycache__`, `.gradle`, `.turbo`, `.next`, …), both unchecked at first; the choice is
    the same in every space and kept across restarts. `filter.js` has the names. `vendor` (Dependencies) and `dist`,
    `build`, `target`, `out`, `coverage`, `.build`, `.cache` (Build caches) count only when git
    ignores the folder (`git check-ignore`, remembered for a minute): people also keep source
    under those names. A hidden folder keeps its row; open, it says "Hidden by filter".
  - **Only these extensions**: the extensions of the files listed or found so far. None checked
    shows every file; folders always show. Kept for each space, for all its worktrees, until
    Herdr restarts.
  - Hidden folders are not listed and not searched, and the search takes only the checked
    extensions. A change that is only inside hidden folders doesn't refresh the panel (the poll
    every 10 s still does). `git status` runs unfiltered: the Changes panel shares it.
- *Larger view.* When a file is open, an expand button at the header's right end opens it in
  a dialog (82% × 86% of the window; Esc or × closes it). Every file gets it, except one with
  no text to show (binary or unreadable). A code or text file shows its source there, with line
  numbers and colors. Markdown, Mermaid and image files show as below. The dialog keeps the
  worktree it was opened with, and reads the file again when it is saved.
- *Preview.* Markdown (`.md`, `.markdown`, `.mdown`, `.mkd`, `.mkdn`, `.mdx`) and Mermaid
  (`.mmd`, `.mermaid`) files always show rendered in the panel. In the larger view they have
  **Preview | Markdown** (Source for Mermaid) tabs; the pick is remembered. The
  preview renders the Markdown, draws every
  ```` ```mermaid ```` / `~~~mermaid` block (any indent, also inside lists) as a diagram,
  and shows lines holding only images (`![a](src)`, `[![a](src)](href)`, `<img>` in plain
  wrappers, with its `width`) as image rows. Web images are not fetched: a link chip
  opens them in the browser. Links to other files of the worktree open in the panel;
  `http(s)` and `mailto` links open outside. Diagram types it can't draw show why, then
  their source. If the renderer didn't load or a drawing couldn't be saved, the next read tries
  again. The panel remembers its last 500 drawings and images; older ones are made again. The open file re-reads when it is saved (and every 10 s while the window is in front).
- *Image files.* PNG, JPEG, GIF, WebP, BMP, ICO and TIFF show as the picture, and so does
  SVG; the expand button opens them in the larger view too, where an SVG also has
  **Preview | Source** tabs. The picture is centered and fitted to the panel (or the view),
  never enlarged; when it doesn't fit, a click shows it at its own size (scrolling) and
  another click fits it again. A bar below gives its size in pixels, format, file size and
  scale. A local image shows its new version a moment after it is saved; on another
  machine, open it again.
- *Reference to an agent.* Selecting lines in a source view (a code file in the panel or
  the larger view, or the larger view's Markdown or Source tab) and letting go of the mouse shows a floating button beside the pointer,
  such as **L10-20 → Claude Code**, when the focused pane runs an agent on the file's machine.
  A new press, a scroll, a tab switch or a reload of the file takes it away. Clicking it puts
  a reference to those lines into that agent's input without sending it. Claude Code gets
  `@path#L10-20`, which it reads as a file reference with a line range; other agents (Codex,
  pi, …) get `path:10-20` and read the file themselves. The path is relative to the agent's
  folder when the file is inside it. A path with a space is quoted: `@"my dir/a.md#L10-20"` for
  Claude Code, `"my dir/a.md":10-20` for the others. Herdr can't type into a terminal without Enter, so the
  button pastes: the reference goes on the clipboard, the agent's pane takes focus,
  `terminal.paste` puts it in, and after 400 ms the clipboard gets its text back (non-text
  contents are not kept). The larger view closes after it.
- *HTML.* `.html`, `.htm` and `.xhtml` files show their source, with a browser button at the
  header's right end, in the panel and in the larger view. A file on this computer opens where it is, so the CSS, scripts and
  images it links load too. A file on another machine is copied into
  `mods/clicker-files-cache/` and the copy opens: files it links by relative path are not
  copied, so a page that needs them shows without them.

## Built from

- Layout `layouts/clicker.json`: a copy of Herdr 0.1.20's `main` (`cloned_from`), with its
  options. Root `row` → `sidebar` column [`sidebar-top`, `sidebar-lists` column [`spaces`,
  `agents`], `sidebar-footer`], all `clicker-side` with `part` top, spaces, agents and foot
  + `work` column [`tabs`, `work-body` row [`sheet-left-margin` (shown while the sidebar is
  hidden), `sheet` row [`main` (`{ "tab": "active", "pane": … }`), `panel` column
  [`panel-body` stack [`files`, `changes`]]], `sheet-right-margin`], `work-bottom` row
  [`clipboard-sync`]]. Node ids are the `main` layout's, which the shipped and copied mods
  look up (`sidebar`, `sheet-left-margin`, `panel`, `panel-body`).
- `clicker-side`, `clicker-files`: copies of the shipped `sheet-side` and `files` mods of
  Herdr 0.1.20 with the changes above (each says so at its top). Everything else follows the
  shipped mods: when Herdr updates them, carry their changes over (`cloned_from` says which
  version they match). `clicker-clipboard` is Clicker's own. Shipped mods used as they are:
  `sheet-tabs`, `sheet-pane`, `changes`, `workspace-chrome` (icons), and from the sidebar's
  menus `worktree` and `machine-add`.
- `herdr`: `agents`, `spaces`, `machines`, `panes`, `focused`, `terminals`, `theme`,
  `settings`, `shared`/`setShared`, `setAgentOrder`, `layout`, `layoutOptions`, `window`,
  `run` (`pane.focus`, `layout.resize`, `terminal.pin`, …), `exec`, `hc`, `readTextFile`,
  `watchFolder`, `openOverlay`/`closeOverlay`, `appHome`, `home`, `checking`. `gpui-base`: `HoverCard`
  (the space card), `Popover` (the worktree select, the filter menu), `Input` (the file name search), `TextView` (Markdown), `Editor`
  (source). `fs/promises` for the cache.
- Programs: `git` (`rev-parse`, `worktree list --porcelain -z`, `ls-files` with an
  `:(icase,glob)` pathspec for the search (`search.js`), `check-ignore`, `status`: one scan per repo,
  shared with the Changes panel as in the shipped `files` mod; it waits longer after a slow
  scan and stops while the window isn't in front), `sh` (folder
  listing, as shipped), `find` (when the panel starts, removes cache files not written for
  30 days), `base64` (images on
  another machine, up to 512 KB), `open` / `xdg-open` (`mailto` links), `pbpaste` /
  `wl-paste` / `xclip` and `cksum` (the clipboard of another machine; with `xclip`, a missing
  `DISPLAY` is taken as `:0` and `XAUTHORITY` is looked for; on Windows, Git for Windows'
  `sh.exe` with `/dev/clipboard`, found through `git --exec-path`).
- Diagrams: `mods/clicker-files/vendor/beautiful-mermaid.js`, beautiful-mermaid 1.1.3 with
  elkjs and entities bundled into one ES module by bun and patched for the mod runtime
  (the patches are listed at its top). `mermaid.js` loads it on the first diagram (about a
  second), renders SVG with the theme's background and foreground, and turns its CSS
  variables and `color-mix()` into plain colors. Drawings and copied images go to
  `mods/clicker-files-cache/`, a folder of its own made on first use. A drawing is named by
  its source and colors; an image by its machine and path, so a new version is written over
  the old copy. `media.js` reads image sizes from their headers.

## Watch out

- The mod runtime is not a browser: built-in prototypes are frozen (assigning `toString`
  throws), `window` exists but is not a window, and `setTimeout` throws. Stock
  beautiful-mermaid/elkjs fail on all three; the bundle's header says how it works around
  them.
- Async work started while drawing (`cx.spawn` in `render`, then `fs`, `exec`, a sleep or
  an import) never came back here. Diagrams and images are made by the task that reads the
  open file; drawing only reads what it made and flags what is missing for the next read.
- `image()` keeps a picture it loaded by its path, for the whole app. Saving over that file
  makes the app read it again only under `mods/`, and not in a hidden folder there; saving
  into the showing mod's own folder reloads that mod (its state is lost). So the cache is a
  separate, non-hidden folder under `mods/`.
- The mod runtime's JS is slow (a loop over bytes took 0.45 s per MB), so images are not
  named by a hash of their bytes.
- `image()` loads only files under the app folder (so images are copied into the cache),
  loads them lazily on first draw, and doesn't redraw the panel when ready: the first time
  a path is drawn, a timer set up in `init` redraws for 2 s.
- The SVG renderer draws `<text>` (Korean included) but not `foreignObject`, which stock
  Mermaid uses for labels.
- `HoverCard` content draws over the rest of the window, outside the sidebar block.
- While the window is idle or covered it may draw no frames, so screenshots can show stale
  states.
- Limits: diagram types are flowchart, state, sequence, class, ER and xychart (no pie,
  gantt, …); an image inside a line of text is not shown; a diagram inside a list splits
  the list in two; the preview renders the first 200,000 characters; another machine's
  images over 512 KB are not shown, nor local ones over 50 MB; HEIC and AVIF are not drawn.
