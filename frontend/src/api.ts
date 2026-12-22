import type { FormValues } from './fields'

export type FieldErrors = Record<string, string>
export type RowError = { row: number; errors: FieldErrors }

// One customer's features plus "churn"; CSV rows also have "row" and "customerID"
export type ResultRow = Record<string, string | number | null>

export type Prediction = {
  summary: { churn: number; no_churn: number }
  results: ResultRow[]
}

type FormResponse = { churn: 'Yes' | 'No' } | { errors: FieldErrors }
type CsvResponse = Prediction | { errors: { file: string } } | { row_errors: RowError[] }

async function post(url: string, init: RequestInit) {
  const res = await fetch(url, { method: 'POST', ...init })
  // 422 is a validation error, which the caller shows next to the input
  if (!res.ok && res.status !== 422) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}

export function predictForm(values: FormValues): Promise<FormResponse> {
  return post('/api/predict', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })
}

export function predictCsv(file: File): Promise<CsvResponse> {
  const body = new FormData()
  body.append('file', file)
  return post('/api/predict/csv', { body })
}
