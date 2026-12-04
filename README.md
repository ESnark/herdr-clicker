# herdr-clicker

Clicker is a layout for the [Herdr](https://github.com/herdrdev/herdr-app) desktop app. It
is Herdr's own `main` layout, with the look that Herdr 0.1.19 brought: spaces and agents on
the left, your panes in the middle, a hidden Files and Changes panel on the right. Herdr's
choices under Settings › Look (pane gaps, the sidebar button, space marks, helpers) work in
Clicker too. Clicker changes three parts of the layout:

- **Agents list.** By default it shows only the agents of the space you are in. (Herdr calls
  a workspace a "space".) The sort menu still offers Herdr's own views.
- **Spaces list.** Each space row ends with up to 5 marks, one for each agent there that has
  news: a red `!` for an agent that waits on you, a blue dot for one that finished while you
  weren't looking, and a spinner for one that is working. Rest the pointer on a space to see a
  card of its agents. Click an agent in the card to go to it.
- **Files panel.**
  - Worktrees: by default the panel shows the git worktree of the pane you are in. A menu lets
    you pick another worktree of the same repository.
  - Search: a search button at the bottom of the panel shows or hides a field. Type part of a
    file name there and the panel shows only the files that match, from the whole worktree,
    closed folders too. With a `*` the text is the whole name, as in `*.test.ts`.
  - Filter: a button beside it opens a menu of checkboxes. Dependencies (`node_modules`, …) and
    Build caches (`__pycache__`, …) are unchecked at first, so those folders show without what
    is in them. Other checkboxes show only the files with the extensions you pick.
  - Previews: Markdown files show rendered, with their Mermaid diagrams drawn and their images
    shown. Mermaid files show as the diagram. Image files show as the picture.
  - Larger view: a button opens the shown file in a large dialog. This works for every file
    that has text or a picture to show, code files too.
  - References: select lines in a file, and a button puts a reference to those lines into the
    input of the agent in the focused pane.
  - HTML files: a button opens the file in your web browser.

Clicker also brings text that is copied on another machine to this computer's clipboard.
Herdr can show panes that run on another computer through SSH. A program in such a pane
copies to the clipboard of that computer, so you can't paste the text here. Clicker reads the
clipboard of the computer that the focused pane runs on, every second, and copies new text
here. It does this while the Herdr window is in front, and for 15 seconds after you switch to
another app. Text over 1 MiB stays on the other computer. A Windows computer needs Git for
Windows for this. This also works while the sidebar is hidden.

See [RECIPE.md](RECIPE.md) for what it looks like, how it behaves and how it is built.

## Herdr version

The layout is a copy of Herdr's `main` layout. Two mods are copies of Herdr's shipped mods,
with the changes above: `clicker-side` of `sheet-side` (the sidebar), and `clicker-files` of
`files`. They match Herdr 0.1.20. The `cloned_from` field in the layout and in each
`mod.json` gives the version. When a new Herdr version changes its `main` layout or these
mods, make the same changes to the copies by hand. The third mod, `clicker-clipboard`, is
Clicker's own.

## Install

Copy the layout and its mods into Herdr's folder, then switch to the layout:

```sh
cp layouts/clicker.json ~/.config/herdr-app/layouts/
cp -R mods/clicker-side mods/clicker-files mods/clicker-clipboard ~/.config/herdr-app/mods/
herdr-app do layout.switch '{"name":"clicker"}'
```

To update, pull this repository and run the same `cp` commands. Herdr reloads a mod as soon
as its files change. The Clicker panels then start again from the beginning: for example, the
Files panel closes the file it showed.

Clicker for Herdr 0.1.18 and older used `clicker-spaces` and `clicker-agents`. The layout no
longer uses them, so you can delete those two folders in `~/.config/herdr-app/mods/`.

Herdr's `ctrl-shift-l` key moves to your next layout, so it also takes you away from Clicker.

To remove Clicker, delete the files that the `cp` commands copied. Also delete
`~/.config/herdr-app/mods/clicker-files-cache/`. The Files panel keeps its drawn diagrams and
copied images there.

## Programs the mods run

- `git`: to list the worktrees of a repository, to find files by name (`git ls-files`), to see
  which folders are ignored (`git check-ignore`) and to read its changed files (`git status`).
  The Files panel and Herdr's Changes panel use the same `git status` result. Neither panel
  runs `git status` while the Herdr window is in the background.
- `sh`: to list the files in a folder.
- `find`: to delete cache files that were not used for 30 days.
- `base64`: to copy images from another machine. An image there comes over as base64 text.
- `pbpaste` (macOS), `wl-paste` or `xclip` (Linux), `cksum`: on another machine, to read its
  clipboard. The text comes over only when its checksum changed. Windows has no `sh`, so on a
  Windows machine the `sh` of Git for Windows reads its `/dev/clipboard` (`git --exec-path`
  tells where Git is).

Opening a Markdown file never uses the network. An image on the web shows as a link that
opens in your browser.

## License

Apache-2.0 (see [LICENSE](LICENSE) and [NOTICE](NOTICE)). The mods are modified from
Herdr's shipped mods; the bundled diagram renderer has its own licenses in
`mods/clicker-files/vendor/LICENSES.md`.
