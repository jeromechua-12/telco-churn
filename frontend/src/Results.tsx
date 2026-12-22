export type Summary = { churn: number; no_churn: number }

type ResultsProps = {
  summary: Summary
  onReset: () => void
}

function Results({ summary, onReset }: ResultsProps) {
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
      <button type="button" className="primary" onClick={onReset}>
        Predict again
      </button>
    </section>
  )
}

export default Results
