import { useState } from 'react'
import CustomerForm from './CustomerForm'
import { emptyValues } from './fields'

const modes = [
  { value: 'form', label: 'Fill in form' },
  { value: 'csv', label: 'Upload CSV' },
]

function App() {
  const [mode, setMode] = useState('form')
  const [values, setValues] = useState(emptyValues)

  return (
    <>
      <header className="banner">
        <h1>Telco Customer Churn</h1>
      </header>
      <main className="container">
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
          <CustomerForm
            values={values}
            onChange={(name, value) => setValues((prev) => ({ ...prev, [name]: value }))}
          />
        ) : (
          <p>CSV upload is coming soon.</p>
        )}
      </main>
    </>
  )
}

export default App
