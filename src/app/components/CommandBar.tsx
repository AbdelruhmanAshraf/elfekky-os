/**
 * Command bar — the future assistant entry point.
 *
 * It is a real grid row of the shell, not a fixed overlay. That is the whole
 * point: because it occupies layout space, content cannot scroll underneath it
 * (see docs/UI_UX_DIRECTION.md §7 and issue A).
 *
 * It deliberately does NOT invoke an agent yet. It looks interactive, takes
 * keyboard focus, reserves its space, and carries one subtle idle animation so
 * it can later become: text input -> local Gemma agent -> voice listening orb.
 */

import { useEffect, useRef, useState } from "react";

export function CommandBar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  /* ⌘K / Ctrl+K focuses the bar — the shortcut the future agent will use. */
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
      className="commandbar"
      /* Nothing is dispatched yet; the agent lands in Phase 3. */
      onSubmit={(event) => event.preventDefault()}
      aria-label="Assistant command bar"
    >
      <span className="orb" aria-hidden="true" />
      <input
        ref={inputRef}
        className="commandInput"
        type="text"
        dir="auto"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Ask the OS… (arrives with the local agent)"
        aria-label="Assistant command input. The agent is not connected yet."
        aria-describedby="commandNote"
        autoComplete="off"
        spellCheck={false}
      />
      <span className="commandNote" id="commandNote">
        {value.trim() ? "Agent not connected yet" : <span className="kbd">⌘K</span>}
      </span>
    </form>
  );
}
