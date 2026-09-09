/**
 * Command console — the Core's terminal, not a chat box.
 *
 * Zero radius, no send button, no bubble. A cyan prompt glyph and a blinking 1px
 * caret that hands over to the real caret on focus. It shares the Core's colour
 * because it *is* the Core's input surface.
 *
 * Deliberately does NOT invoke an agent: the right-hand readout says so plainly.
 * ⌘K focus behaviour is preserved exactly from the previous implementation.
 */

import { useEffect, useRef, useState } from "react";

export function CommandConsole() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form
      className="console"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Command console"
    >
      <span className="consoleGlyph" aria-hidden="true">
        ⌁
      </span>

      <span className="consoleField">
        {value.length === 0 ? <span className="caret" aria-hidden="true" /> : null}
        <input
          ref={inputRef}
          className="consoleInput"
          type="text"
          dir="auto"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="ask elfekky os"
          aria-label="Command input. The local agent is not connected yet."
          aria-describedby="consoleNote"
          autoComplete="off"
          spellCheck={false}
        />
      </span>

      <span className="consoleNote" id="consoleNote">
        <span>agent not connected</span>
        <span aria-hidden="true">⌘K</span>
      </span>
    </form>
  );
}
