import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { createTranslator, ThemeProvider } from '@rouftomb/core'
import {
  AvatarStack,
  EventEditorDialog,
  Scheduler,
  normalizeEvents
} from '@rouftomb/scheduler'

import Select from './components/Select'
import Switch from './components/Switch'
import TaskDialog from './components/TaskDialog'
import TaskMenu from './components/TaskMenu'
import { events } from './events'
import { createThemeTokens, themes } from './theme'

const locales = [
  { value: 'fr-FR', label: 'Français (fr-FR)' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'ja', label: '日本語' },
  { value: 'ar', label: 'العربية (RTL)' }
]

const weekStarts = [
  { value: 1, label: 'Monday' },
  { value: 0, label: 'Sunday' }
]

const themeOptions = Object.entries(themes).map(([value, theme]) => ({
  value,
  label: theme.label
}))

const timeOf = (date, locale) =>
  date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })

const dayOf = (date, locale) =>
  date.toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })

const shortDay = (date, locale) =>
  date.toLocaleDateString(locale, { day: 'numeric', month: 'short' })

const newId = () => globalThis.crypto?.randomUUID?.() ?? `event-${Date.now()}`

function IconButton({ label, active, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-[var(--rt-radius-sm,0.25rem)] border text-[var(--rt-color-foreground,#0f172a)] transition-colors hover:bg-[var(--rt-color-surface-muted,#f8fafc)] ${
        active
          ? 'border-[var(--rt-color-primary,#2563eb)] text-[var(--rt-color-primary,#2563eb)]'
          : 'border-[var(--rt-color-border,#e2e8f0)]'
      }`}
    >
      {children}
    </button>
  )
}

const PanelIcon = ({ side = 'start' }) => (
  <svg
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
  >
    <rect x="2.5" y="3.5" width="15" height="13" rx="2" />
    <path d="M7.5 3.5v13" />
    {side === 'end' ? <path d="M12.5 3.5v13" /> : null}
  </svg>
)

const SunIcon = () => (
  <svg
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <circle cx="10" cy="10" r="3.2" />
    <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" />
  </svg>
)

const MoonIcon = () => (
  <svg
    viewBox="0 0 20 20"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <path d="M16 12.4A6.6 6.6 0 017.6 4a6.6 6.6 0 108.4 8.4z" />
  </svg>
)

export default function App() {
  const [locale, setLocale] = useState('en')
  const [weekStartsOn, setWeekStartsOn] = useState(1)
  const [theme, setTheme] = useState('blue')
  const [mode, setMode] = useState('light')
  const [animations, setAnimations] = useState(true)
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)

  const [items, setItems] = useState(events)
  const [log, setLog] = useState([
    'Ready. Click an event to open its details.'
  ])
  const [menu, setMenu] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [dialogEvent, setDialogEvent] = useState(null)
  // `null` = editor closed; `{ event }` = edit; `{ range }` = create.
  const [editor, setEditor] = useState(null)
  const pointer = useRef({ x: 0, y: 0 })

  // One provider for the whole page: the Tailwind components read the
  // `--rt-*` variables and follow the selected theme immediately.
  const tokens = useMemo(() => createThemeTokens(theme, mode), [theme, mode])

  // Menu wording comes from the core: changing the demo language also
  // translates the actions and the detail labels.
  const t = useMemo(() => createTranslator(locale), [locale])

  const normalized = useMemo(() => normalizeEvents(items).events, [items])
  const selected = useMemo(
    () => normalized.find(event => event.id === selectedId) ?? null,
    [normalized, selectedId]
  )

  const groups = useMemo(
    () => [
      ...new Set(
        normalized.map(
          event => event.groupLabel ?? event.user ?? t('ungrouped')
        )
      )
    ],
    [normalized, t]
  )

  const upcoming = useMemo(() => {
    const now = new Date()

    return normalized
      .filter(event => event.end.getTime() >= now.getTime())
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .slice(0, 4)
  }, [normalized])

  const people = useMemo(() => {
    const map = new Map()

    for (const event of normalized) {
      for (const attendee of event.attendees) {
        if (!map.has(attendee.name)) map.set(attendee.name, attendee)
      }
    }

    return [...map.values()]
  }, [normalized])

  const pushLog = message =>
    setLog(current => [message, ...current].slice(0, 8))

  const openMenu = (task, point = pointer.current) => {
    setSelectedId(task.id)
    setMenu({ task, x: point.x, y: point.y })
  }

  const closeMenu = () => setMenu(null)

  const updateEvent = (id, patch) =>
    setItems(current =>
      current.map(item => (item.id === id ? { ...item, ...patch } : item))
    )

  const deleteEvent = task => {
    setItems(current => current.filter(item => item.id !== task.id))
    setSelectedId(current => (current === task.id ? null : current))
    setMenu(null)
    setDialogEvent(null)
    pushLog(`Deleted "${task.title}"`)
  }

  const duplicateEvent = task => {
    const day = 24 * 60 * 60 * 1000
    const copy = {
      ...task.source,
      id: newId(),
      title: `${task.title} (copy)`,
      start: new Date(task.start.getTime() + day),
      end: new Date(task.end.getTime() + day)
    }

    setItems(current => [...current, copy])
    setSelectedId(copy.id)
    setMenu(null)
    setDialogEvent(null)
    pushLog(`Duplicated "${task.title}"`)
  }

  const handleMenuAction = (action, task) => {
    switch (action) {
      case 'details':
        setMenu(null)
        setDialogEvent(task)
        break
      case 'edit':
        setMenu(null)
        setEditor({ event: task })
        break
      case 'duplicate':
        duplicateEvent(task)
        break
      case 'delete':
        deleteEvent(task)
        break
      default:
        break
    }
  }

  const submitDraft = draft => {
    if (editor?.event) {
      updateEvent(editor.event.id, draft)
      pushLog(`Updated "${draft.title}"`)
    } else {
      setItems(current => [
        ...current,
        {
          ...draft,
          id: newId(),
          attendees: [],
          meta: { description: 'Created from the demo.' }
        }
      ])
      pushLog(`Created "${draft.title}"`)
    }

    setEditor(null)
  }

  const panelTransition = { duration: animations ? 0.22 : 0, ease: 'easeInOut' }

  return (
    <ThemeProvider theme={tokens} global colorScheme={mode}>
      <div className="flex h-dvh w-screen flex-col overflow-hidden bg-[var(--rt-color-background,#ffffff)] text-[var(--rt-color-foreground,#0f172a)]">
        <header className="flex shrink-0 items-center gap-3 border-b border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] px-3 py-2">
          <IconButton
            label={leftOpen ? 'Hide options' : 'Show options'}
            active={leftOpen}
            onClick={() => setLeftOpen(open => !open)}
          >
            <PanelIcon />
          </IconButton>

          <div className="flex min-w-0 items-baseline gap-2">
            <h1 className="truncate text-sm font-semibold">
              @rouftomb/scheduler
            </h1>
            <span className="hidden text-[11px] text-[var(--rt-color-foreground-muted,#64748b)] sm:inline">
              Tailwind demo · 5 views · RTL
            </span>
          </div>

          <div className="ms-auto flex items-start gap-2">
            <div className="hidden w-36 md:block">
              <Select
                ariaLabel="Language"
                value={locale}
                options={locales}
                onChange={setLocale}
              />
            </div>

            <div className="hidden w-28 lg:block">
              <Select
                ariaLabel="Color"
                value={theme}
                options={themeOptions}
                onChange={setTheme}
              />
            </div>

            <IconButton
              label={mode === 'dark' ? 'Switch to light' : 'Switch to dark'}
              active={mode === 'dark'}
              onClick={() =>
                setMode(current => (current === 'dark' ? 'light' : 'dark'))
              }
            >
              {mode === 'dark' ? <MoonIcon /> : <SunIcon />}
            </IconButton>

            <IconButton
              label={rightOpen ? 'Hide details' : 'Show details'}
              active={rightOpen}
              onClick={() => setRightOpen(open => !open)}
            >
              <PanelIcon side="end" />
            </IconButton>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false}>
            {leftOpen ? (
              <motion.aside
                key="left"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 256, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={panelTransition}
                className="shrink-0 overflow-hidden border-e border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)]"
              >
                <div className="flex h-full w-64 flex-col gap-4 overflow-y-auto p-3">
                  <section className="flex flex-col gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                      Display
                    </h2>
                    <Select
                      label="Language"
                      value={locale}
                      options={locales}
                      onChange={setLocale}
                    />
                    <Select
                      label="Week starts on"
                      value={weekStartsOn}
                      options={weekStarts}
                      onChange={setWeekStartsOn}
                    />
                    <Select
                      label="Color"
                      value={theme}
                      options={themeOptions}
                      onChange={setTheme}
                    />
                  </section>

                  <section className="flex flex-col gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                      Comfort
                    </h2>
                    <Switch
                      label="Dark theme"
                      checked={mode === 'dark'}
                      onChange={checked => setMode(checked ? 'dark' : 'light')}
                    />
                    <Switch
                      label="Animations (framer-motion)"
                      checked={animations}
                      onChange={setAnimations}
                    />
                  </section>

                  <section className="flex flex-col gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                      Team
                    </h2>
                    <ul className="flex flex-col gap-1 text-xs">
                      {people.map(person => (
                        <li
                          key={person.name}
                          className="flex items-center gap-2"
                        >
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full"
                            style={{ backgroundColor: person.color }}
                          />
                          <span className="truncate">{person.name}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="mt-auto grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] p-2">
                      <p className="text-base font-semibold tabular-nums">
                        {normalized.length}
                      </p>
                      <p className="text-[var(--rt-color-foreground-muted,#64748b)]">
                        events
                      </p>
                    </div>
                    <div className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] p-2">
                      <p className="text-base font-semibold tabular-nums">
                        {groups.length}
                      </p>
                      <p className="text-[var(--rt-color-foreground-muted,#64748b)]">
                        groups
                      </p>
                    </div>
                  </section>
                </div>
              </motion.aside>
            ) : null}
          </AnimatePresence>

          <main
            className="min-w-0 flex-1 overflow-auto p-3"
            onPointerDown={event => {
              pointer.current = { x: event.clientX, y: event.clientY }
            }}
            onContextMenu={event => {
              const task = normalized.find(
                item =>
                  (event.target.closest('[data-event]')?.dataset.event ??
                    '') === String(item.id)
              )

              if (!task) return

              event.preventDefault()
              openMenu(task, { x: event.clientX, y: event.clientY })
            }}
          >
            <Scheduler
              events={items}
              locale={locale}
              weekStartsOn={weekStartsOn}
              maxEventsPerDay={3}
              searchable
              className="rounded-[var(--rt-radius-md,0.5rem)] border border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] p-3"
              onEventClick={event => openMenu(event)}
              onEventDoubleClick={event => {
                setMenu(null)
                setEditor({ event })
              }}
              onDayClick={date =>
                pushLog(`Selected day: ${dayOf(date, locale)}`)
              }
              onEventMove={(event, range) => {
                updateEvent(event.id, range)
                pushLog(`Moved "${event.title}"`)
              }}
              onEventDelete={deleteEvent}
              onEventResize={(event, range) => {
                updateEvent(event.id, range)
                pushLog(`Resized "${event.title}"`)
              }}
              onSlotClick={(start, end) => setEditor({ range: { start, end } })}
              onRangeSelect={(start, end) =>
                setEditor({ range: { start, end } })
              }
              onShowMore={(date, dayEvents) =>
                pushLog(
                  `${dayEvents.length} event(s) on ${dayOf(date, locale)}`
                )
              }
            />
          </main>

          <AnimatePresence initial={false}>
            {rightOpen ? (
              <motion.aside
                key="right"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 320, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={panelTransition}
                className="shrink-0 overflow-hidden border-s border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)]"
              >
                <div className="flex h-full w-80 flex-col gap-4 overflow-y-auto p-3">
                  <section className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                        Selected event
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          selected && setEditor({ event: selected })
                        }
                        disabled={!selected}
                        className="text-[11px] font-medium text-[var(--rt-color-primary,#2563eb)] disabled:opacity-40"
                      >
                        Edit
                      </button>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      {selected ? (
                        <motion.div
                          key={String(selected.id)}
                          initial={{ opacity: 0, y: animations ? 6 : 0 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: animations ? -6 : 0 }}
                          transition={{ duration: animations ? 0.18 : 0 }}
                          className="flex flex-col gap-2 rounded-[var(--rt-radius-md,0.5rem)] border border-[var(--rt-color-border,#e2e8f0)] p-3 text-xs"
                        >
                          <div className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1 size-2.5 shrink-0 rounded-full"
                              style={{
                                backgroundColor:
                                  selected.color ??
                                  'var(--rt-color-primary,#2563eb)'
                              }}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">
                                {selected.title}
                              </p>
                              <p className="mt-0.5 text-[var(--rt-color-foreground-muted,#64748b)]">
                                {selected.allDay
                                  ? dayOf(selected.start, locale)
                                  : `${dayOf(selected.start, locale)} · ${timeOf(selected.start, locale)} - ${timeOf(selected.end, locale)}`}
                              </p>
                            </div>
                          </div>

                          {selected.meta?.description ? (
                            <p className="text-[var(--rt-color-foreground-muted,#64748b)]">
                              {selected.meta.description}
                            </p>
                          ) : null}

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[var(--rt-color-foreground-muted,#64748b)]">
                              {t('group')}
                            </span>
                            <span className="truncate font-medium">
                              {selected.groupLabel ??
                                selected.user ??
                                t('ungrouped')}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[var(--rt-color-foreground-muted,#64748b)]">
                              {t('attendees')}
                            </span>
                            <AvatarStack
                              attendees={selected.attendees}
                              max={4}
                            />
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setDialogEvent(selected)}
                              className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] px-2 py-1 font-medium hover:bg-[var(--rt-color-surface-muted,#f8fafc)]"
                            >
                              {t('details')}
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateEvent(selected)}
                              className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] px-2 py-1 font-medium hover:bg-[var(--rt-color-surface-muted,#f8fafc)]"
                            >
                              {t('duplicate')}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEvent(selected)}
                              className="rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] px-2 py-1 font-medium text-[var(--rt-color-danger,#dc2626)] hover:bg-[var(--rt-color-surface-muted,#f8fafc)]"
                            >
                              {t('delete')}
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.p
                          key="empty"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="rounded-[var(--rt-radius-md,0.5rem)] border border-dashed border-[var(--rt-color-border,#e2e8f0)] p-3 text-xs text-[var(--rt-color-foreground-muted,#64748b)]"
                        >
                          Click an event to see its details, or right-click
                          for the actions menu.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </section>

                  <section className="flex flex-col gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                      Upcoming
                    </h2>
                    <ul className="flex flex-col gap-1">
                      {upcoming.map(event => (
                        <li key={String(event.id)}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(event.id)}
                            className={`flex w-full items-center gap-2 rounded-[var(--rt-radius-sm,0.25rem)] border px-2 py-1.5 text-left text-xs transition-colors hover:bg-[var(--rt-color-surface-muted,#f8fafc)] ${
                              selectedId === event.id
                                ? 'border-[var(--rt-color-primary,#2563eb)]'
                                : 'border-[var(--rt-color-border,#e2e8f0)]'
                            }`}
                          >
                            <span className="w-14 shrink-0 whitespace-nowrap tabular-nums text-[var(--rt-color-foreground-muted,#64748b)]">
                              {shortDay(event.start, locale)}
                            </span>
                            <span className="min-w-0 flex-1 truncate font-medium">
                              {event.title}
                            </span>
                            <AvatarStack attendees={event.attendees} max={1} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="flex min-h-0 flex-col gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
                      Log
                    </h2>
                    <ul
                      aria-live="polite"
                      className="flex flex-col gap-1 text-xs"
                    >
                      <AnimatePresence initial={false}>
                        {log.map((entry, index) => (
                          <motion.li
                            key={`${entry}-${index}`}
                            initial={{ opacity: 0, x: animations ? 8 : 0 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: animations ? 0.16 : 0 }}
                            className="rounded-[var(--rt-radius-sm,0.25rem)] bg-[var(--rt-color-surface-muted,#f8fafc)] px-2 py-1.5"
                          >
                            {entry}
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </section>
                </div>
              </motion.aside>
            ) : null}
          </AnimatePresence>
        </div>

        {menu ? (
          <TaskMenu
            task={menu.task}
            x={menu.x}
            y={menu.y}
            t={t}
            onAction={handleMenuAction}
            onClose={closeMenu}
          />
        ) : null}

        <TaskDialog
          task={dialogEvent}
          locale={locale}
          t={t}
          motion={animations}
          onClose={() => setDialogEvent(null)}
          onEdit={task => {
            setDialogEvent(null)
            setEditor({ event: task })
          }}
          onDuplicate={duplicateEvent}
          onDelete={deleteEvent}
        />

        <EventEditorDialog
          open={editor !== null}
          event={editor?.event ?? null}
          defaultRange={editor?.range ?? null}
          locale={locale}
          onCancel={() => setEditor(null)}
          onSubmit={submitDraft}
        />
      </div>
    </ThemeProvider>
  )
}
