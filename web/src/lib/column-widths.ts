import {
  useCallback,
  useEffect,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'

/** Percent of the table width kept free for a column while dragging. */
const MIN_PERCENT = 4
const KEY_PREFIX = 'beancount-columns'

type Drag = { index: number; startX: number; widths: number[]; tableWidth: number }

function storageKey(name: string) {
  return `${KEY_PREFIX}:${name}`
}

function read(name: string, defaults: number[]): number[] {
  try {
    const raw = localStorage.getItem(storageKey(name))
    if (!raw) return defaults
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length !== defaults.length) return defaults
    if (!parsed.every((value) => typeof value === 'number' && Number.isFinite(value))) return defaults
    return parsed as number[]
  } catch {
    return defaults
  }
}

function write(name: string, widths: number[]) {
  try {
    localStorage.setItem(storageKey(name), JSON.stringify(widths))
  } catch {
    // Private mode or a full quota: the table still works with the defaults.
  }
}

/** Keeps neighbouring columns inside the table while one of them is dragged. */
export function resizeColumns(widths: number[], index: number, delta: number): number[] {
  if (index < 0 || index >= widths.length - 1) return widths
  const left = widths[index]
  const right = widths[index + 1]
  const bounded = Math.max(MIN_PERCENT - left, Math.min(right - MIN_PERCENT, delta))
  const next = [...widths]
  next[index] = left + bounded
  next[index + 1] = right - bounded
  return next
}

/**
 * Column widths for a `table-fixed` table, kept as percentages so the table
 * still fills its container. Drag a header edge to resize, double-click it to
 * restore that column.
 */
export function useColumnWidths(name: string, defaults: number[]) {
  const [widths, setWidths] = useState<number[]>(() => read(name, defaults))

  useEffect(() => {
    write(name, widths)
  }, [name, widths])

  const onPointerDown = useCallback(
    (index: number) => (event: ReactPointerEvent<HTMLElement>) => {
      const table = event.currentTarget.closest('table')
      if (!table) return
      event.preventDefault()
      const drag: Drag = {
        index,
        startX: event.clientX,
        widths,
        tableWidth: table.getBoundingClientRect().width,
      }
      if (drag.tableWidth <= 0) return
      const move = (moveEvent: PointerEvent) => {
        const delta = ((moveEvent.clientX - drag.startX) / drag.tableWidth) * 100
        setWidths(resizeColumns(drag.widths, drag.index, delta))
      }
      const stop = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', stop)
        window.removeEventListener('pointercancel', stop)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', stop)
      window.addEventListener('pointercancel', stop)
    },
    [widths],
  )

  const onKeyDown = useCallback(
    (index: number) => (event: ReactKeyboardEvent<HTMLElement>) => {
      const step = event.shiftKey ? 8 : 2
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const delta = event.key === 'ArrowLeft' ? -step : step
      setWidths((current) => resizeColumns(current, index, delta))
    },
    [],
  )

  const reset = useCallback(
    (index: number) => setWidths((current) => defaults.map((value, i) => (i === index ? value : current[i]))),
    [defaults],
  )

  return { widths, onPointerDown, onKeyDown, reset }
}
