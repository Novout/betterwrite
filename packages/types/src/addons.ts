export interface AddonsState {
  corrector: AddonsCorrector
}

export interface AddonsCorrector {
  options: Array<AddonsCorrectorOption>
}

export interface AddonsCorrectorOption {
  /** rule applied by the corrector (see app/src/use/tools/corrector.ts) */
  rule: string
  title: string
  description: string
  option: boolean
  html: {
    before: string
    after: string
  }
}
