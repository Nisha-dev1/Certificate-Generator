import React, { useState } from 'react'
import { Template, FieldValues } from '../types'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'
import PdfPreview from '../components/PdfPreview'
import { generateFromTemplate } from '../utils/pdf'

type Props = {
  template: Template
  onBack: () => void
  onUpdateTemplate: (t: Template) => void
}

export default function Generator({ template, onBack, onUpdateTemplate }: Props) {
  const initialFields = {
    name: '',
    course: '',
    date: ''
  }

  type FieldPos = { x: number; y: number; size?: number; align?: 'left' | 'center' | 'right' }

  const [values, setValues] = useState<FieldValues>(initialFields)
  const [positions, setPositions] = useState<Record<string, FieldPos>>(
    (template.fields as Record<string, FieldPos> | undefined) ?? {
      name: { x: 0, y: 350, size: 28, align: 'center' },
      course: { x: 200, y: 320, size: 20 },
      date: { x: 200, y: 290, size: 16 }
    }
  )

  const onChange = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }))

  const download = async () => {
    const blob = await generateFromTemplate(template.pdfBase64, values, positions)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${values.name || 'certificate'}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const savePositions = () => {
    const updated: Template = { ...template, fields: positions }
    onUpdateTemplate(updated)
    alert('Positions saved for this template.')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Generate: {template.name}</h2>
          <div className="text-sm text-gray-500">Fill fields and download the personalized certificate.</div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Recipient name</label>
            <Input value={values.name} onChange={(e) => onChange('name', e.target.value)} placeholder="Full name" />

            <label className="block text-sm font-medium mt-3 mb-1">Course</label>
            <Input value={values.course} onChange={(e) => onChange('course', e.target.value)} placeholder="Course name" />

            <label className="block text-sm font-medium mt-3 mb-1">Date</label>
            <Input value={values.date} onChange={(e) => onChange('date', e.target.value)} placeholder="Date" />

            <div className="mt-4 flex gap-2">
              <Button onClick={download}>Download PDF</Button>
              <Button variant="ghost" onClick={savePositions}>Save Field Positions</Button>
            </div>
          </div>

          <div>
            <div className="text-sm text-gray-600 mb-2">Visual preview — drag the blue markers to position each field. Coordinates are saved in PDF points.</div>
            <div className="mb-3">
              <PdfPreview
                pdfBase64={template.pdfBase64}
                positions={positions}
                onPositionsChange={(p) => setPositions(p)}
              />
            </div>
            <div className="text-xs text-gray-500 mt-2">Tip: drag markers to the right place then click "Save Field Positions".</div>
            <div className="mt-3">
              <div className="text-sm font-medium mb-2">Numeric positions (optional adjustments)</div>
              {Object.entries(positions).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 mb-2">
                  <div className="w-20 font-medium">{k}</div>
                  <Input value={String(v.x)} onChange={(e) => setPositions((s) => ({ ...s, [k]: { ...s[k], x: Number(e.target.value) } }))} className="w-20" />
                  <Input value={String(v.y)} onChange={(e) => setPositions((s) => ({ ...s, [k]: { ...s[k], y: Number(e.target.value) } }))} className="w-20" />
                  <Input value={String(v.size ?? 18)} onChange={(e) => setPositions((s) => ({ ...s, [k]: { ...s[k], size: Number(e.target.value) } }))} className="w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
