/**
 * Insertion shortcuts (`Alt + key` inserts a value at the caret).
 *
 * Keys are stored as a single uppercase character. The pressed key is read
 * from the physical key (`KeyD`, `Digit1`) when possible: on macOS `Option + D`
 * reports `e.key === '∂'`, and other layouts change `e.key` with Alt too.
 */
import type { ProjectStateShortcutsInserts } from 'better-write-types'

type KeyEventLike = Pick<
  KeyboardEvent,
  'key' | 'code' | 'altKey' | 'ctrlKey' | 'metaKey'
>

/** stored form of a key ('' when it can not be a shortcut) */
export const normalizeKey = (key: string) => {
  const chars = Array.from(key.trim())

  return chars.length === 1 ? chars[0].toUpperCase() : ''
}

/** key of the event, independent of the modifiers pressed with it */
export const eventKey = (e: Pick<KeyboardEvent, 'key' | 'code'>) => {
  const physical = /^(?:Key([A-Z])|Digit(\d)|Numpad(\d))$/.exec(e.code ?? '')
  if (physical) return physical[1] ?? physical[2] ?? physical[3]

  return normalizeKey(e.key ?? '')
}

/**
 * Insert of an `Alt + key` press. Ctrl/Meta + Alt is ignored: on Windows it is
 * AltGr, used to type characters such as `@` or `€`.
 */
export const findInsert = (
  inserts: ProjectStateShortcutsInserts[],
  e: KeyEventLike,
) => {
  if (!e.altKey || e.ctrlKey || e.metaKey) return undefined

  const key = eventKey(e)
  if (!key) return undefined

  return inserts.find(
    (insert) => normalizeKey(insert.key) === key && insert.value,
  )
}

export type KeyCapture =
  | { action: 'set'; key: string }
  | { action: 'clear' }
  | { action: 'ignore' }
  /** let the browser handle it (Tab, Enter, Escape…) */
  | { action: 'pass' }

/** key typed in the shortcut field (it holds a single key, not text) */
export const captureKey = (
  e: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey'>,
): KeyCapture => {
  if (e.key === 'Backspace' || e.key === 'Delete') return { action: 'clear' }

  if (['Tab', 'Enter', 'Escape'].includes(e.key) || e.ctrlKey || e.metaKey)
    return { action: 'pass' }

  const key = eventKey(e)

  return key && key !== ' ' ? { action: 'set', key } : { action: 'ignore' }
}

/** whether `key` is already used by another insert */
export const isKeyUsed = (
  inserts: ProjectStateShortcutsInserts[],
  key: string,
  except?: ProjectStateShortcutsInserts,
) =>
  inserts.some(
    (insert) =>
      insert !== except && normalizeKey(insert.key) === normalizeKey(key),
  )
