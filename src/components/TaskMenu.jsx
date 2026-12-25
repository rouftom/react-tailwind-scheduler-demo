import { useEffect, useRef } from 'react'

/** Menu actions, in display order. Labels come from `t`. */
const actions = [
  { key: 'details', icon: 'M4 5h12M4 10h12M4 15h8' },
  { key: 'edit', icon: 'M4 15l9-9 3 3-9 9H4v-3z' },
  { key: 'duplicate', icon: 'M7 7V4h9v9h-3M4 7h9v9H4z' },
  { key: 'delete', icon: 'M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10', danger: true }
]

/**
 * Context menu for an event, positioned at the pointer.
 *
 * It renders outside the scheduler (`position: fixed`) so the `overflow-hidden`
 * view containers cannot clip it. Escape, an outside click and a window resize
 * close it.
 */
export default function TaskMenu({ task, x, y, t, onAction, onClose }) {
  const menuRef = useRef(null)

  useEffect(() => {
    const onPointerDown = event => {
      if (!menuRef.current?.contains(event.target)) onClose()
    }
    const onKeyDown = event => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onClose)

    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onClose)
    }
  }, [onClose])

  if (!task) return null

  const left = Math.min(x, window.innerWidth - 208)
  const top = Math.min(y, window.innerHeight - 172)

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${t('actions')}: ${task.title}`}
      className="fixed z-50 w-52 rounded-[var(--rt-radius-md,0.5rem)] border border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] p-1 text-xs text-[var(--rt-color-foreground,#0f172a)]"
      style={{ left, top }}
    >
      <div className="flex items-center gap-2 px-2 py-1.5">
        <span
          aria-hidden="true"
          className="size-2 rounded-full"
          style={{
            backgroundColor: task.color ?? 'var(--rt-color-primary,#2563eb)'
          }}
        />
        <span className="truncate font-semibold">{task.title}</span>
      </div>

      <div className="my-1 h-px bg-[var(--rt-color-border,#e2e8f0)]" />

      {actions.map(action => (
        <button
          key={action.key}
          type="button"
          role="menuitem"
          onClick={() => onAction(action.key, task)}
          className={`flex w-full items-center gap-2 rounded-[var(--rt-radius-sm,0.25rem)] px-2 py-1.5 text-left hover:bg-[var(--rt-color-surface-muted,#f8fafc)] ${
            action.danger ? 'text-[var(--rt-color-danger,#dc2626)]' : ''
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={action.icon} />
          </svg>
          {t(action.key)}
        </button>
      ))}
    </div>
  )
}
