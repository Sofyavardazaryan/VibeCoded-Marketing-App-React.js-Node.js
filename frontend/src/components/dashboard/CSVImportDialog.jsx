import { useState } from 'react'
import { Upload, AlertCircle } from 'lucide-react'
import { Modal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from '../ui/Modal.jsx'
import { Button } from '../ui/Button.jsx'
import { useSubscribers } from '../../hooks/useSubscribers.js'
import { useToast } from '../../context/ToastContext.jsx'

function parseCSV(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/['"]/g, ''))
  return lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim().replace(/['"]/g, ''))
    const obj = {}
    headers.forEach((h, i) => { obj[h] = vals[i] || '' })
    return obj
  }).filter((row) => row.email)
}

export function CSVImportDialog({ open, onClose }) {
  const { importSubscribers } = useSubscribers()
  const { toast } = useToast()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setError('')
    const reader = new FileReader()
    reader.onload = (ev) => {
      const rows = parseCSV(ev.target.result)
      if (rows.length === 0) {
        setError('CSV must have headers (email, name) and at least one row.')
        setPreview([])
      } else {
        setPreview(rows.slice(0, 5))
      }
    }
    reader.readAsText(f)
  }

  const handleImport = async () => {
    if (!file) return
    setLoading(true)
    try {
      const text = await file.text()
      const rows = parseCSV(text)
      const result = await importSubscribers.mutateAsync(rows)
      toast.success(`Imported ${result.imported} subscribers`)
      onClose()
    } catch (err) {
      toast.error(err.message || 'Import failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <ModalHeader>
        <ModalTitle>Import Subscribers</ModalTitle>
        <ModalDescription>Upload a CSV file with email and name columns.</ModalDescription>
      </ModalHeader>
      <ModalBody>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: '0.75rem', padding: '2rem', border: '2px dashed var(--color-border)', borderRadius: 'var(--radius)',
            cursor: 'pointer', transition: 'border-color 0.15s',
          }}>
            <Upload size={24} style={{ color: 'var(--color-muted-foreground)' }} />
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontWeight: '500' }}>Click to upload CSV</p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-muted-foreground)' }}>Headers: email, name, status, tags</p>
            </div>
            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} />
          </label>

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-destructive)', fontSize: '0.875rem' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {preview.length > 0 && (
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>Preview ({preview.length} rows)</p>
              <div className="table-container" style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                <table>
                  <thead>
                    <tr>
                      {Object.keys(preview[0]).map((k) => <th key={k}>{k}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i}>
                        {Object.values(row).map((v, j) => <td key={j}>{v}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={handleImport} disabled={!file || loading || preview.length === 0}>
          {loading ? 'Importing...' : 'Import'}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
