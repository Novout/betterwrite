export interface TextAST {
  text: string
  bold: boolean
  italic: boolean
  underline: boolean
  link: boolean
  /** address of the link */
  href?: string
}

export interface TextASTTag {
  bold: boolean
  italic: boolean
  underline: boolean
  link: boolean
  /** address of the link */
  href?: string
}

export interface ASTNormalizeOptions {
  type: 'all' | 'inserts'
  whitespace?: boolean
  trim?: boolean
}
