import type { FormValues } from './fields'

export type FieldErrors = Record<string, string>

// One customer's features plus "churn"; CSV rows also have "row" and "customerID"
export type ResultRow = Record<string, string | number | null>

export type Prediction = {
  summary: { churn: number; no_churn: number }
  results: ResultRow[]
}

type FormResponse = { churn: 'Yes' | 'No' } | { errors: FieldErrors }

export async function predictForm(values: FormValues): Promise<FormResponse> {
  const res = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })
  // 422 is a validation error, which the caller shows next to the fields
  if (!res.ok && res.status !== 422) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}
