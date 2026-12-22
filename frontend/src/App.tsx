import { useState } from 'react'
import {
  predictCsv,
  predictForm,
  type FieldErrors,
  type Prediction,
  type RowError,
} from './api'
import CsvUpload from './CsvUpload'
import CustomerForm from './CustomerForm'
import { emptyValues } from './fields'
import Results from './Results'

const modes = [
  { value: 'form', label: 'Fill in form' },
  { value: 'csv', label: 'Upload CSV' },
]

function App() {
  const [mode, setMode] = useState('form')
  const [values, setValues] = useState(emptyValues)
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [rowErrors, setRowErrors] = useState<RowError[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [prediction, setPrediction] = useState<Prediction | null>(null)

  function clearErrors() {
    setErrors({})
    setRowErrors([])
    setMessage('')
  }

  function changeMode(value: string) {
    setMode(value)
    clearErrors()
  }

  function changeValue(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  function changeFile(picked: File) {
    setFile(picked)
    clearErrors()
  }

  async function submitForm() {
    const res = await predictForm(values)
    if ('errors' in res) {
      setErrors(res.errors)
      setMessage('Please fix the fields marked in red.')
    } else {
      const churn = res.churn === 'Yes' ? 1 : 0
      setPrediction({
        summary: { churn, no_churn: 1 - churn },
        results: [{ ...values, churn: res.churn }],
      })
    }
  }

  async function submitCsv() {
    if (!file) return
    const res = await predictCsv(file)
    if ('row_errors' in res) setRowErrors(res.row_errors)
    else if ('errors' in res) setMessage(res.errors.file)
    else setPrediction(res)
  }

  async function submit(send: () => Promise<void>, failMessage: string) {
    setLoading(true)
    clearErrors()
    try {
      await send()
    } catch {
      setMessage(failMessage)
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setValues(emptyValues)
    setFile(null)
    setPrediction(null)
  }

  return (
    <>
      <header className="banner">
        <h1>Telco Customer Churn</h1>
      </header>
      <main className="container">
        {prediction ? (
          <Results prediction={prediction} onReset={reset} />
        ) : (
          // a disabled fieldset disables every control inside it
          <fieldset className="inputs" disabled={loading}>
            <div className="mode-switch" role="radiogroup" aria-label="Input type">
              {modes.map(({ value, label }) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="mode"
                    checked={mode === value}
                    onChange={() => changeMode(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
            {mode === 'form' ? (
              <CustomerForm
                values={values}
                errors={errors}
                onChange={changeValue}
                onSubmit={() =>
                  submit(submitForm, 'Could not get a prediction. Please try again.')
                }
              />
            ) : (
              <CsvUpload
                file={file}
                rowErrors={rowErrors}
                onChange={changeFile}
                onSubmit={() =>
                  // the browser refuses to send a file that was edited after it was attached
                  submit(
                    submitCsv,
                    'Could not get predictions. If you edited the file, attach it again.',
                  )
                }
              />
            )}
            {loading && (
              <p className="loader" role="status">
                Predicting…
              </p>
            )}
            {message && (
              <p className="error" role="alert">
                {message}
              </p>
            )}
          </fieldset>
        )}
      </main>
    </>
  )
}

export default App
