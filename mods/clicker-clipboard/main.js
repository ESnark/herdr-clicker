// clicker-clipboard: brings text copied on another machine to this computer's clipboard
// (./clipboard.js). It draws nothing. The Clicker layout puts it in the strip under the
// panes, which always shows: a mod starts the first time its block shows, and the sidebar
// can start hidden.
import { View, div } from "gpui-kit";
import { startClipboardSync } from "./clipboard.js";

export default class ClipboardSync extends View {
  init(_props, cx) {
    startClipboardSync(cx);
  }

  render() {
    return div().size_full();
  }
}
