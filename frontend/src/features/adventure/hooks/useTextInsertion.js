import { useLayoutEffect, useRef } from "react";

// Restore the caret after React commits the controlled textarea's new value.
export default function useTextInsertion(text, setText, maxLength) {
  const inputRef = useRef(null);
  const nextCaret = useRef(null);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && nextCaret.current !== null) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(nextCaret.current, nextCaret.current);
    }
    nextCaret.current = null;
  }, [text]);
  const insert = (letter) => {
    const input = inputRef.current;
    if (!input || input.disabled) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const value = text.slice(0, start) + letter + text.slice(end);
    if (value.length > maxLength) return;
    const caret = start + letter.length;
    if (value === text) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(caret, caret);
      return;
    }
    nextCaret.current = caret;
    setText(value);
  };
  return { inputRef, insert };
}
