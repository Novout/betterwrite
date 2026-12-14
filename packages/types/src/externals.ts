export interface ExternalsSearchOptions {
  caseSensitive: boolean
  wholeWord: boolean
}

/** match selected in Find / Replace (highlighted differently in the render) */
export interface ExternalsSearchCurrent {
  /** chapter id */
  chapter: string
  /** entity index in the chapter */
  entity: number
  /** n-th match inside the entity */
  occurrence: number
}

export interface ExternalsFinder {
  value: string
  entity: number
  close: boolean
  options: ExternalsSearchOptions
  current: ExternalsSearchCurrent | null
  /** text the panel opens with (selection when opened by Ctrl+F / Ctrl+H) */
  seed: string
}

export interface ExternalsSwitcher {
  value: string
  replace: string
  entity: number
  close: boolean
  options: ExternalsSearchOptions
  current: ExternalsSearchCurrent | null
  /** text the panel opens with (selection when opened by Ctrl+F / Ctrl+H) */
  seed: string
}

export interface ExternalsState {
  finder: ExternalsFinder
  switcher: ExternalsSwitcher
}
