import React, { useEffect, useRef, useState } from 'react'
import { getDocument } from 'pdfjs-dist'

type Pos = { x: number; y: number; size?: number }

function base64ToUint8Array(base64: string) {
  const binaryString = atob(base64)
  const len = binaryString.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i)
  return bytes
}

export default function PdfPreview({
  pdfBase64,
  positions,
  onPositionsChange
}: {
  pdfBase64: string
  positions: Record<string, Pos>
  onPositionsChange: (p: Record<string, Pos>) => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [scale, setScale] = useState<number>(1)
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 })
  const [dragging, setDragging] = useState<{ key: string; offsetX: number; offsetY: number } | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const data = base64ToUint8Array(pdfBase64)
      const loadingTask = getDocument({ data, disableWorker: true })
      const pdf = await loadingTask.promise
      if (cancelled) return
      const page = await pdf.getPage(1)

      // page.view gives [xMin, yMin, xMax, yMax] in PDF points
      const pageWidthPoints = page.view[2] - page.view[0]
      const pageHeightPoints = page.view[3] - page.view[1]

      const container = containerRef.current
      if (!container) return
      const containerWidth = Math.max(300, container.clientWidth)
      const newScale = containerWidth / pageWidthPoints
      const viewport = page.getViewport({ scale: newScale })

      const canvas = canvasRef.current!
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      setCanvasSize({ w: canvas.width, h: canvas.height })
      setScale(newScale)

      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      await page.render({ canvasContext: ctx, viewport }).promise
    })()

    return () => {
      cancelled = true
    }
  }, [pdfBase64])

  // Helpers to convert between PDF points and canvas pixels
  // Convert a position in PDF points to canvas pixel coords.
  // We subtract a small baseline offset so the marker represents the drawing baseline
  // (pdf-lib draws text from a baseline measured from the bottom).
  const pointsToCanvas = (p: Pos) => {
    const baselineShift = (p.size ?? 18) * 0.35 * scale
    return {
      x: p.x * scale,
      y: canvasSize.h - p.y * scale - baselineShift
    }
  }

  // Convert canvas pixel coords back to PDF points. Accept an optional key to account
  // for baseline offset when converting marker positions.
  const canvasToPoints = (cx: number, cy: number, key?: string) => {
    const size = key ? positions[key]?.size ?? 18 : 18
    const baselineShift = size * 0.35 * scale
    return {
      x: cx / scale,
      y: (canvasSize.h - cy - baselineShift) / scale
    }
  }

  // Mouse/touch handlers for dragging markers
  const onPointerDown = (e: React.PointerEvent, key: string) => {
    const target = e.currentTarget as HTMLElement
    const rect = target.getBoundingClientRect()
    setDragging({ key, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top })
    (e.target as Element).setPointerCapture(e.pointerId)
  }

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const container = containerRef.current
      const canvas = canvasRef.current
      if (!container || !canvas) return
      const contRect = container.getBoundingClientRect()
      const cx = e.clientX - contRect.left - dragging.offsetX + 8 // center-ish
      const cy = e.clientY - contRect.top - dragging.offsetY + 8
  const pts = canvasToPoints(cx, cy, dragging.key)
      onPositionsChange({ ...positions, [dragging.key]: { ...(positions[dragging.key] ?? { size: 18 }), x: pts.x, y: pts.y } })
    }

    const onPointerUp = (_e: PointerEvent) => setDragging(null)

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [dragging, canvasSize, scale, positions, onPositionsChange])

  return (
    <div ref={containerRef} className="relative bg-white border rounded-md" style={{ width: '100%', overflow: 'auto' }}>
      <canvas ref={canvasRef} className="block w-full h-auto" />

      {/* overlay markers */}
      {Object.entries(positions).map(([k, pos]) => {
        const c = pointsToCanvas(pos)
        const left = Math.round(c.x) - 8
        const top = Math.round(c.y) - 8
        return (
          <div
            key={k}
            onPointerDown={(e) => onPointerDown(e, k)}
            style={{ left, top }}
            className="absolute w-16 h-6 pointer-events-auto flex items-center justify-center text-xs font-medium text-white bg-blue-600 rounded -translate-x-1/2 -translate-y-1/2 cursor-grab"
            title={`Drag to position '${k}'`}
          >
            {k}
          </div>
        )
      })}
    </div>
  )
}
