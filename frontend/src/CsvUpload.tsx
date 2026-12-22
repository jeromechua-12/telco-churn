import { useState } from 'react'
import type { RowError } from './api'
import Pager from './Pager'

const PAGE_SIZE = 50

function RowErrors({ rowErrors }: { rowErrors: RowError[] }) {
  const [page, setPage] = useState(0)
  const start = page * PAGE_SIZE

  return (
    <section className="row-errors">
      <p className="error" role="alert">
        Rows with errors: {rowErrors.length}. Fix them, then attach the file again.
      </p>
      <ul>
        {rowErrors.slice(start, start + PAGE_SIZE).map(({ row, errors }) => (
          <li key={row}>
            <strong>Row {row}</strong>
            <ul>
              {Object.entries(errors).map(([column, error]) => (
                <li key={column}>
                  {/* "row" means the whole row is invalid, not one column */}
                  {column === 'row' ? error : `${column}: ${error}`}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <Pager
        page={page}
        pageCount={Math.ceil(rowErrors.length / PAGE_SIZE)}
        onChange={setPage}
      />
    </section>
  )
}

type CsvUploadProps = {
  file: File | null
  rowErrors: RowError[]
  onChange: (file: File) => void
  onSubmit: () => void
}

function CsvUpload({ file, rowErrors, onChange, onSubmit }: CsvUploadProps) {
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <div className="attach">
          <label className="attach-button">
            {file ? 'Change file' : 'Choose CSV file'}
            <input
              type="file"
              accept=".csv"
              onChange={(e) => {
                const picked = e.target.files?.[0]
                if (picked) onChange(picked)
                // lets the user attach the same file again after editing it
                e.target.value = ''
              }}
            />
          </label>
          <span>{file ? file.name : 'No file attached'}</span>
        </div>
        <button type="submit" className="primary" disabled={!file}>
          Predict
        </button>
      </form>
      {rowErrors.length > 0 && <RowErrors rowErrors={rowErrors} />}
    </>
  )
}

export default CsvUpload
