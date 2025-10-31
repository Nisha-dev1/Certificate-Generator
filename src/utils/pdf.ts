import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'

export async function generateFromTemplate(
  pdfBase64: string,
  values: Record<string, string>,
  fields: Record<string, { x: number; y: number; size?: number }> | undefined
) {
  const bytes = base64ToUint8Array(pdfBase64)
  const doc = await PDFDocument.load(bytes)

  const pages = doc.getPages()
  const firstPage = pages[0]
  const font = await doc.embedFont(StandardFonts.Helvetica)

  // If no fields provided, place items in default coordinates
  const mapping = (fields ?? defaultFieldMapping()) as Record<
    string,
    { x: number; y: number; size?: number; align?: 'left' | 'center' | 'right' }
  >

  Object.entries(values).forEach(([key, text]) => {
    const pos = mapping[key]
    if (!pos) return
    const fontSize = pos.size ?? 18

    // Attempt to get a better text height using the font if available, otherwise
    // fall back to an approximate multiplier of the font size.
    const measuredHeight = typeof (font as any).heightAtSize === 'function' ? (font as any).heightAtSize(fontSize) : fontSize
    const yAdjusted = pos.y - measuredHeight * 0.3

    // Horizontal alignment: center or right adjust the X coordinate using text width
    let xAdjusted = pos.x
    if (pos.align === 'center') {
      const textWidth = font.widthOfTextAtSize(text, fontSize)
      const pageWidth = firstPage.getWidth()
      // center horizontally on the page if pos.x is 0 or use pos.x as center anchor
      const centerX = pos.x && pos.x > 0 ? pos.x : pageWidth / 2
      xAdjusted = centerX - textWidth / 2
    } else if (pos.align === 'right') {
      const textWidth = font.widthOfTextAtSize(text, fontSize)
      xAdjusted = pos.x - textWidth
    }

    firstPage.drawText(text, {
      x: xAdjusted,
      y: yAdjusted,
      size: fontSize,
      font,
      color: rgb(0, 0, 0)
    })
  })

  const out = await doc.save()
  // doc.save() returns a Uint8Array; create a Blob from its ArrayBuffer for broad compatibility
  // Cast to any to satisfy TypeScript's BlobPart union differences across environments
  return new Blob([out.buffer as any], { type: 'application/pdf' })
}

function base64ToUint8Array(base64: string) {
  const binaryString = atob(base64)
  const len = binaryString.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }
  return bytes
}

function defaultFieldMapping() {
  return {
    name: { x: 0, y: 350, size: 28, align: 'center' },
    course: { x: 200, y: 320, size: 20 },
    date: { x: 200, y: 290, size: 16 }
  }
}
