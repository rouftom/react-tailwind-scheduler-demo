import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { AvatarStack } from '@rouftomb/scheduler'

const formatRange = (task, locale, t) => {
  if (task.allDay) return t('allDay')

  const date = task.start.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
  const time = `${task.start.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit'
  })} - ${task.end.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit'
  })}`

  return `${date} · ${time}`
}

/**
 * Event details: the full record first, then the actions.
 *
 * The dialog is a hand-rolled `role="dialog"` (scrim + panel) to keep control
 * of the framer-motion animation, which the demo can turn off. Escape and a
 * click on the scrim close it; focus moves into the panel on open.
 */
export default function TaskDialog({
  task,
  locale,
  t,
  motion: animations,
  onClose,
  onEdit,
  onDuplicate,
  onDelete
}) {
  const panelRef = useRef(null)
  const open = Boolean(task)

  useEffect(() => {
    if (!open) return

    panelRef.current?.focus()

    const onKeyDown = event => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const transition = { duration: animations ? 0.2 : 0, ease: 'easeOut' }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-dialog-title"
            tabIndex={-1}
            onClick={event => event.stopPropagation()}
            initial={{
              opacity: 0,
              scale: animations ? 0.96 : 1,
              y: animations ? 8 : 0
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: animations ? 0.97 : 1 }}
            transition={transition}
            className="w-full max-w-sm overflow-hidden rounded-[var(--rt-radius-lg,0.75rem)] border border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] text-[var(--rt-color-foreground,#0f172a)] outline-none"
          >
            <div className="flex items-start gap-3 border-b border-[var(--rt-color-border,#e2e8f0)] p-4">
              <span
                aria-hidden="true"
                className="mt-1 size-3 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    task.color ?? 'var(--rt-color-primary,#2563eb)'
                }}
              />
              <div className="min-w-0 flex-1">
                <h2
                  id="task-dialog-title"
                  className="truncate text-sm font-semibold"
                >
                  {task.title}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--rt-color-foreground-muted,#64748b)]">
                  {formatRange(task, locale, t)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('close')}
                className="rounded-[var(--rt-radius-sm,0.25rem)] p-1 text-[var(--rt-color-foreground-muted,#64748b)] hover:bg-[var(--rt-color-surface-muted,#f8fafc)]"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>

            <div className="flex flex-col gap-3 p-4 text-xs">
              {task.meta?.description ? (
                <p className="leading-relaxed text-[var(--rt-color-foreground-muted,#64748b)]">
                  {task.meta.description}
                </p>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--rt-color-foreground-muted,#64748b)]">
                  {t('group')}
                </span>
                <span className="font-medium">
                  {task.groupLabel ?? task.user ?? t('ungrouped')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[var(--rt-color-foreground-muted,#64748b)]">
                  {t('attendees')}
                </span>
                {task.attendees.length > 0 ? (
                  <span className="flex items-center gap-2">
                    <AvatarStack attendees={task.attendees} size="sm" max={4} />
                    <span className="font-medium">{task.attendees.length}</span>
                  </span>
                ) : (
                  <span className="text-[var(--rt-color-foreground-muted,#64748b)]">
                    {t('none')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--rt-color-border,#e2e8f0)] p-3">
              <button
                type="button"
                onClick={() => onDelete(task)}
                className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] px-2.5 py-1.5 text-xs font-medium text-[var(--rt-color-danger,#dc2626)] hover:bg-[var(--rt-color-surface-muted,#f8fafc)]"
              >
                {t('delete')}
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(task)}
                className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--rt-color-surface-muted,#f8fafc)]"
              >
                {t('duplicate')}
              </button>
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="rounded-[var(--rt-radius-sm,0.25rem)] bg-[var(--rt-color-primary,#2563eb)] px-2.5 py-1.5 text-xs font-medium text-[var(--rt-color-primary-foreground,#ffffff)] hover:opacity-90"
              >
                {t('edit')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
