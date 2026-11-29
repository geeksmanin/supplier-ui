/**
 * Focuses a contenteditable editor and reliably places the caret at the end of the text.
 */
export function focusEditorAndPlaceCaretAtEnd(editor: HTMLElement | null) {
  if (!editor) return;
  editor.focus();
  try {
    const sel = window.getSelection();
    if (!sel) return;
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  } catch (e) {
    editor.focus();
  }
}
