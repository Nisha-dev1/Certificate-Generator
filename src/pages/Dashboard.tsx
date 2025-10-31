import React, { useRef } from 'react'
import { Template } from '../types'
import Button from '../components/Button'
import Card from '../components/Card'

type Props = {
  templates: Template[]
  onUpload: (t: Template) => void
  onDelete: (id: string) => void
  onSelect: (t: Template) => void
}

export default function Dashboard({ templates, onUpload, onDelete, onSelect }: Props) {
  const fileRef = useRef<HTMLInputElement | null>(null)

  const handleFile = async (file?: File) => {
    const f = file || fileRef.current?.files?.[0]
    if (!f) return
    const arr = new Uint8Array(await f.arrayBuffer())
    const b64 = arrayBufferToBase64(arr)
    const t: Template = {
      id: cryptoRandomId(),
      name: f.name,
      pdfBase64: b64,
      fields: undefined
    }
    onUpload(t)
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Templates</h2>
            <p className="text-sm text-gray-600">Upload certificate PDF templates and select one to generate.</p>
          </div>
          <div className="flex items-center gap-2">
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" id="file-input" onChange={(e) => handleFile(e.target.files?.[0] ?? undefined)} />
            <label htmlFor="file-input">
              <Button onClick={() => fileRef.current?.click()}>Upload PDF Template</Button>
            </label>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {templates.length === 0 && (
          <Card>
            <p>No templates yet. Upload a PDF template to start.</p>
          </Card>
        )}

        {templates.map((t) => (
          <Card key={t.id} className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{t.name}</div>
              <div className="text-sm text-gray-500">ID: {t.id}</div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => onSelect(t)}>
                Use
              </Button>
              <Button onClick={() => onDelete(t.id)} className="bg-red-600 hover:bg-red-700">
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function arrayBufferToBase64(buf: Uint8Array) {
  let binary = ''
  const len = buf.byteLength
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(buf[i])
  }
  return btoa(binary)
}

function cryptoRandomId() {
  return Math.random().toString(36).slice(2, 9)
}
