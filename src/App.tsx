import React, { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import Generator from './pages/Generator'
import { Template } from './types'
import { loadTemplates, saveTemplates } from './utils/storage'

export default function App() {
  const [templates, setTemplates] = useState<Template[]>(() => loadTemplates())
  const [selected, setSelected] = useState<Template | null>(null)

  useEffect(() => {
    saveTemplates(templates)
  }, [templates])

  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Certificate Generator</h1>
      </header>

      <main>
        {!selected ? (
          <Dashboard
            templates={templates}
            onUpload={(t) => setTemplates((s) => [t, ...s])}
            onDelete={(id) => setTemplates((s) => s.filter((x) => x.id !== id))}
            onSelect={(t) => setSelected(t)}
          />
        ) : (
          <Generator
            template={selected}
            onBack={() => setSelected(null)}
            onUpdateTemplate={(t) => setTemplates((s) => s.map((x) => (x.id === t.id ? t : x)))}
          />
        )}
      </main>
    </div>
  )
}
