import { describe, expect, it } from 'vitest'
import {
  captureKey,
  eventKey,
  findInsert,
  isKeyUsed,
  normalizeKey,
} from '../tools/inserts'

const press = (
  key: string,
  code: string,
  mods: Partial<Record<'altKey' | 'ctrlKey' | 'metaKey', boolean>> = {},
) => ({ key, code, altKey: false, ctrlKey: false, metaKey: false, ...mods })

const inserts = [
  { key: 'D', value: '— ' },
  { key: 'q', value: '«' },
  { key: '1', value: '¹' },
  { key: 'E', value: '' },
]

describe('insertion shortcuts', () => {
  it('normalizes the stored key to one uppercase character', () => {
    expect(normalizeKey('d')).toBe('D')
    expect(normalizeKey(' ç ')).toBe('Ç')
    expect(normalizeKey('Shift')).toBe('')
    expect(normalizeKey('')).toBe('')
  })

  it('reads the physical key, ignoring what Alt does to e.key', () => {
    // macOS: Option + D types ∂
    expect(eventKey({ key: '∂', code: 'KeyD' })).toBe('D')
    expect(eventKey({ key: '¡', code: 'Digit1' })).toBe('1')
    expect(eventKey({ key: 'ç', code: 'Semicolon' })).toBe('Ç')
  })

  describe('findInsert', () => {
    it('matches Alt + key in any case', () => {
      expect(findInsert(inserts, press('d', 'KeyD', { altKey: true }))).toBe(
        inserts[0],
      )
      expect(findInsert(inserts, press('Q', 'KeyQ', { altKey: true }))).toBe(
        inserts[1],
      )
      expect(findInsert(inserts, press('∂', 'KeyD', { altKey: true }))).toBe(
        inserts[0],
      )
    })

    it('needs Alt and ignores AltGr (Ctrl + Alt) and Meta', () => {
      expect(findInsert(inserts, press('d', 'KeyD'))).toBeUndefined()
      expect(
        findInsert(
          inserts,
          press('q', 'KeyQ', { altKey: true, ctrlKey: true }),
        ),
      ).toBeUndefined()
      expect(
        findInsert(
          inserts,
          press('d', 'KeyD', { altKey: true, metaKey: true }),
        ),
      ).toBeUndefined()
    })

    it('ignores shortcuts without a value and unknown keys', () => {
      expect(
        findInsert(inserts, press('e', 'KeyE', { altKey: true })),
      ).toBeUndefined()
      expect(
        findInsert(inserts, press('x', 'KeyX', { altKey: true })),
      ).toBeUndefined()
      expect(
        findInsert(inserts, press('Alt', 'AltLeft', { altKey: true })),
      ).toBeUndefined()
    })
  })

  describe('captureKey', () => {
    it('keeps a single key', () => {
      expect(captureKey(press('d', 'KeyD'))).toEqual({
        action: 'set',
        key: 'D',
      })
      expect(captureKey(press('5', 'Digit5'))).toEqual({
        action: 'set',
        key: '5',
      })
    })

    it('clears with Backspace/Delete', () => {
      expect(captureKey(press('Backspace', 'Backspace'))).toEqual({
        action: 'clear',
      })
      expect(captureKey(press('Delete', 'Delete'))).toEqual({ action: 'clear' })
    })

    it('lets Tab, Enter, Escape and Ctrl shortcuts through', () => {
      for (const key of ['Tab', 'Enter', 'Escape'])
        expect(captureKey(press(key, key))).toEqual({ action: 'pass' })
      expect(captureKey(press('v', 'KeyV', { ctrlKey: true }))).toEqual({
        action: 'pass',
      })
    })

    it('ignores modifiers and space', () => {
      expect(captureKey(press('Shift', 'ShiftLeft'))).toEqual({
        action: 'ignore',
      })
      expect(captureKey(press(' ', 'Space'))).toEqual({ action: 'ignore' })
    })
  })

  it('detects keys already used by another shortcut', () => {
    expect(isKeyUsed(inserts, 'd')).toBe(true)
    expect(isKeyUsed(inserts, 'D', inserts[0])).toBe(false)
    expect(isKeyUsed(inserts, 'Z')).toBe(false)
  })
})
