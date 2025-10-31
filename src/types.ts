export type Template = {
  id: string
  name: string
  pdfBase64: string // base64 encoded PDF
  // fields: map of field name -> placement. align is optional and can be 'left' | 'center' | 'right'
  fields?: Record<string, { x: number; y: number; size?: number; align?: 'left' | 'center' | 'right' }>
}

export type FieldValues = Record<string, string>
