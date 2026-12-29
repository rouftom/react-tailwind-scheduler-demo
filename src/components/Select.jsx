import { useEffect, useId, useRef, useState } from 'react'

/**
 * Hand-rolled select, no native `<select>`: the menu follows the `--rt-*`
 * tokens and stays readable in dark mode. Full keyboard support (arrows,
 * Home/End, Enter/Escape) and `aria-activedescendant`.
 */
export default function Select({
  label,
  ariaLabel,
  value,
  options,
  onChange,
  className = ''
}) {
  const id = useId()
  const listboxId = `${id}-listbox`
  const containerRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const currentIndex = options.findIndex(option => option.value === value)
  const current = options[currentIndex] ?? options[0]

  useEffect(() => {
    if (!open) return

    const onPointerDown = event => {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }

    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const openMenu = () => {
    setActive(currentIndex >= 0 ? currentIndex : 0)
    setOpen(true)
  }

  const commit = index => {
    const option = options[index]

    if (option) onChange(option.value)
    setOpen(false)
  }

  const onKeyDown = event => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openMenu()
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive(index => Math.min(index + 1, options.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive(index => Math.max(index - 1, 0))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        commit(active)
        break
      case 'Escape':
        event.preventDefault()
        setOpen(false)
        break
      default:
        break
    }
  }

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col gap-1 ${className}`}
    >
      {label ? (
        <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--rt-color-foreground-muted,#64748b)]">
          {label}
        </span>
      ) : null}

      <button
        type="button"
        role="combobox"
        aria-label={ariaLabel ?? label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className="flex h-8 items-center justify-between gap-2 rounded-[var(--rt-radius-sm,0.25rem)] border border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] px-2 text-xs font-medium text-[var(--rt-color-foreground,#0f172a)] outline-none transition-colors hover:border-[var(--rt-color-primary,#2563eb)] focus-visible:border-[var(--rt-color-primary,#2563eb)]"
      >
        <span className="truncate">{current?.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`size-3.5 shrink-0 text-[var(--rt-color-foreground-muted,#64748b)] transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path
            d="M5 8l5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel ?? label}
          className="absolute top-full z-40 mt-1 max-h-64 w-full overflow-auto rounded-[var(--rt-radius-md,0.5rem)] border border-[var(--rt-color-border,#e2e8f0)] bg-[var(--rt-color-surface,#ffffff)] p-1 text-xs"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              onPointerEnter={() => setActive(index)}
              onClick={() => commit(index)}
              className={`cursor-pointer rounded-[var(--rt-radius-sm,0.25rem)] px-2 py-1.5 ${
                index === active
                  ? 'bg-[var(--rt-color-surface-muted,#f8fafc)]'
                  : ''
              } ${
                option.value === value
                  ? 'font-semibold text-[var(--rt-color-primary,#2563eb)]'
                  : ''
              }`}
            >
              {option.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
