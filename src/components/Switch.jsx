/**
 * Accessible switch (`role="switch"`) using the theme colors.
 */
export default function Switch({ label, checked, onChange, className = '' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2 text-xs font-medium text-[var(--rt-color-foreground,#0f172a)] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked
            ? 'bg-[var(--rt-color-primary,#2563eb)]'
            : 'bg-[var(--rt-color-border,#e2e8f0)]'
        }`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-[var(--rt-color-surface,#ffffff)] transition-all ${
            checked ? 'start-[18px]' : 'start-[2px]'
          }`}
        />
      </span>
      {label}
    </button>
  )
}
