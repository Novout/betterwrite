import { EntityExternal, EntityType } from './context'

export type ImporterFormat = 'bw' | 'docx' | 'txt'

export interface ImporterEntity {
  type: EntityType
  raw: string
  external?: EntityExternal
}

export interface ImporterData {
  entities: ImporterEntity[]
  /** images in a format that browsers can't show */
  brokenImages: number
}

export interface ImporterParams {
  fileName: string
  /** the file, or its content (DOCX: as a data URL) */
  data: string | Blob
}
