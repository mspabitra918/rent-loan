"use client";

/**
 * Moves to a section without adding a history entry. The application form uses
 * history for its own steps, so an ordinary #link would send people back to step 1.
 */
export function JumpLink({
  to,
  focus = to,
  className,
  children,
}: {
  to: string;
  /** Element that takes focus, if it is not the section itself. */
  focus?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        document.getElementById(to)?.scrollIntoView();
        document.getElementById(focus)?.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
