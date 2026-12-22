import { useState } from 'react'
import type { ResultRow } from './api'
import { fieldGroups, type Field } from './fields'
import Pager from './Pager'

const PAGE_SIZE = 50
const fields = fieldGroups.flatMap((group) => group.fields)

// shows the label the form uses, e.g. "Yes" instead of 1 for SeniorCitizen
function displayValue({ name, options }: Field, row: ResultRow) {
  const value = row[name]
  return options?.find((option) => option.value === String(value))?.label ?? value
}

function DetailsTable({ rows }: { rows: ResultRow[] }) {
  const [page, setPage] = useState(0)
  const start = page * PAGE_SIZE
  const isFromCsv = 'row' in rows[0] // row numbers and customer IDs only exist for a CSV

  return (
    <>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {isFromCsv && (
                <>
                  <th>Row</th>
                  <th>Customer ID</th>
                </>
              )}
              <th>Prediction</th>
              {fields.map(({ name, label }) => (
                <th key={name}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(start, start + PAGE_SIZE).map((row, i) => (
              <tr key={start + i}>
                {isFromCsv && (
                  <>
                    <td>{row.row}</td>
                    <td>{row.customerID}</td>
                  </>
                )}
                <td className={row.churn === 'Yes' ? 'churn' : undefined}>
                  {row.churn === 'Yes' ? 'Churn' : 'No churn'}
                </td>
                {fields.map((field) => (
                  <td key={field.name}>{displayValue(field, row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager
        page={page}
        pageCount={Math.ceil(rows.length / PAGE_SIZE)}
        onChange={setPage}
      />
    </>
  )
}

export default DetailsTable
