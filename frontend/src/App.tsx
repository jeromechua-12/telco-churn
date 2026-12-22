import { useState } from 'react'
import { predictForm, type FieldErrors, type Prediction } from './api'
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
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [prediction, setPrediction] = useState<Prediction | null>(null)

  function changeValue(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  async function submitForm() {
    setLoading(true)
    setErrors({})
    setMessage('')
    try {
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
    } catch {
      setMessage('Could not get a prediction. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setValues(emptyValues)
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
                    onChange={() => setMode(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
            {mode === 'form' ? (
              <>
                <CustomerForm
                  values={values}
                  errors={errors}
                  onChange={changeValue}
                  onSubmit={submitForm}
                />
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
              </>
            ) : (
              <p>CSV upload is coming soon.</p>
            )}
          </fieldset>
        )}
      </main>
    </>
  )
}

export default App
