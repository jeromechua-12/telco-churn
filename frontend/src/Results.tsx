import { useState } from 'react'
import type { Prediction } from './api'
import DetailsTable from './DetailsTable'

type ResultsProps = {
  prediction: Prediction
  onReset: () => void
}

function Results({ prediction, onReset }: ResultsProps) {
  const [showDetails, setShowDetails] = useState(false)
  const { summary, results } = prediction

  return (
    <section>
      <h2>Results</h2>
      <dl className="summary">
        <div>
          <dt>Churn</dt>
          <dd>{summary.churn}</dd>
        </div>
        <div>
          <dt>No churn</dt>
          <dd>{summary.no_churn}</dd>
        </div>
      </dl>
      <div className="actions">
        <button type="button" className="primary" onClick={onReset}>
          Predict again
        </button>
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails(!showDetails)}
        >
          {showDetails ? 'Hide details' : 'Show details'}
        </button>
      </div>
      {showDetails && <DetailsTable rows={results} />}
    </section>
  )
}

export default Results
