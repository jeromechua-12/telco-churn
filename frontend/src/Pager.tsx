type PagerProps = {
  page: number // starts at 0
  pageCount: number
  onChange: (page: number) => void
}

function Pager({ page, pageCount, onChange }: PagerProps) {
  if (pageCount <= 1) return null

  return (
    <nav className="pager" aria-label="Pages">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page + 1} of {pageCount}
      </span>
      <button
        type="button"
        disabled={page === pageCount - 1}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  )
}

export default Pager
