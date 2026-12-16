export interface TextAST {
  text: string
  bold: boolean
  italic: boolean
  underline: boolean
  link: boolean
}

export interface TextASTTag {
  bold: boolean
  italic: boolean
  underline: boolean
  link: boolean
}

export interface ASTNormalizeOptions {
  type: 'all' | 'inserts'
  whitespace?: boolean
  trim?: boolean
}
