// Lớp dùng chung: đủ trạng thái default, hover, focus-visible (globals.css), active, disabled
const button =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-md px-4 font-semibold " +
  "transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

export const buttonPrimary = `${button} bg-primary text-primary-foreground hover:bg-(--accent-hover) active:bg-(--accent-hover)`;
export const buttonOutline = `${button} border border-input bg-background text-ink hover:bg-accent active:bg-secondary`;
export const buttonDanger = `${button} bg-destructive text-white hover:bg-(--danger-hover) active:bg-(--danger-hover)`;
export const card = "rounded-md border border-border bg-card p-4 text-card-foreground";
export const field =
  "h-14 min-w-0 rounded-md border border-input bg-background px-3 text-xl text-ink " +
  "hover:border-subtle aria-invalid:border-destructive";
