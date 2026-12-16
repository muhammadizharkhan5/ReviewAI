import { useMemo, useState } from 'react'
import './ReviewHistory.css'

const STATUS_OPTIONS = ['All', 'Completed', 'Failed', 'In Progress']
const EMPTY_ARRAY = []

function normalize(value = '') {
  return String(value).trim().toLowerCase()
}

function formatDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Invalid date'

  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function statusClass(status = '') {
  const value = normalize(status).replace(/\s+/g, '-')

  return ['completed', 'failed', 'in-progress'].includes(value)
    ? value
    : 'unknown'
}

export default function ReviewHistory({ reviews = EMPTY_ARRAY }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [selectedReview, setSelectedReview] = useState(null)

  const safeReviews = Array.isArray(reviews) ? reviews : EMPTY_ARRAY

  const counts = useMemo(() => ({
    total: safeReviews.length,
    completed: safeReviews.filter(
      (review) => normalize(review.status) === 'completed',
    ).length,
    failed: safeReviews.filter(
      (review) => normalize(review.status) === 'failed',
    ).length,
    inProgress: safeReviews.filter(
      (review) => normalize(review.status) === 'in progress',
    ).length,
  }), [safeReviews])

  const filteredReviews = useMemo(() => {
    const query = normalize(search)

    return safeReviews.filter((review) => {
      const matchesStatus =
        status === 'All' ||
        normalize(review.status) === normalize(status)

      const searchableText = [
        review.repositoryName,
        review.repositoryUrl,
        review.branch,
        review.status,
        review.reviewId,
      ]
        .filter(Boolean)
        .join(' ')

      return matchesStatus && normalize(searchableText).includes(query)
    })
  }, [safeReviews, search, status])

  function clearFilters() {
    setSearch('')
    setStatus('All')
  }

  return (
    <section className="review-history">
      <header className="history-heading">
        <div>
          <span className="history-eyebrow">ACTIVITY CENTER</span>
          <h1>Review History</h1>
          <p>
            Track previous code reviews, review statuses and findings
            across your repositories.
          </p>
        </div>

        <div className="history-total">
          <span>Total reviews</span>
          <strong>{counts.total}</strong>
        </div>
      </header>

      <div className="history-stats">
        <article className="history-stat">
          <span>Total reviews</span>
          <strong>{counts.total}</strong>
        </article>

        <article className="history-stat completed">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </article>

        <article className="history-stat in-progress">
          <span>In progress</span>
          <strong>{counts.inProgress}</strong>
        </article>

        <article className="history-stat failed">
          <span>Failed</span>
          <strong>{counts.failed}</strong>
        </article>
      </div>

      <div className="history-toolbar">
        <div className="history-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search repository or branch..."
            aria-label="Search review history"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter reviews by status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === 'All' ? 'All statuses' : option}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="history-clear"
          onClick={clearFilters}
        >
          Clear filters
        </button>
      </div>

      <div className="history-list-heading">
        <div>
          <h2>Previous reviews</h2>
          <span>
            Showing {filteredReviews.length} of {safeReviews.length} reviews
          </span>
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <div className="history-empty">
          <div className="history-empty-icon" aria-hidden="true">
            ↺
          </div>

          <h2>
            {safeReviews.length === 0
              ? 'No review history yet'
              : 'No matching reviews'}
          </h2>

          <p>
            {safeReviews.length === 0
              ? 'Once a real code review has been completed or attempted, its record will appear here. No example or fabricated review records are displayed.'
              : 'Try changing your search or status filter.'}
          </p>

          {(search || status !== 'All') && (
            <button
              type="button"
              className="history-clear-empty"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="history-records">
          {filteredReviews.map((review, index) => (
            <article
              className="history-record"
              key={review.id || review.reviewId || index}
            >
              <div className="history-record-main">
                <div className="history-record-top">
                  <span className={`history-status ${statusClass(review.status)}`}>
                    {review.status || 'Unknown'}
                  </span>

                  {review.reviewId && (
                    <span className="history-id">
                      ID: {review.reviewId}
                    </span>
                  )}
                </div>

                <h3>
                  {review.repositoryName ||
                    review.repositoryUrl ||
                    'Repository not specified'}
                </h3>

                <div className="history-metadata">
                  <span>
                    <strong>Branch:</strong> {review.branch || 'Not specified'}
                  </span>
                  <span>
                    <strong>Date:</strong> {formatDate(review.createdAt)}
                  </span>
                </div>

                <div className="history-findings">
                  <span>
                    {Number.isFinite(review.findingsCount)
                      ? review.findingsCount
                      : 0}{' '}
                    findings
                  </span>
                  <span>Critical: {review.criticalCount ?? 0}</span>
                  <span>High: {review.highCount ?? 0}</span>
                  <span>Medium: {review.mediumCount ?? 0}</span>
                  <span>Low: {review.lowCount ?? 0}</span>
                </div>
              </div>

              <button
                type="button"
                className="history-details-button"
                onClick={() => setSelectedReview(review)}
              >
                View details <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedReview && (
        <div
          className="history-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedReview(null)
            }
          }}
        >
          <section
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
          >
            <header className="history-modal-header">
              <div>
                <span className={`history-status ${statusClass(selectedReview.status)}`}>
                  {selectedReview.status || 'Unknown'}
                </span>
                <h2 id="history-modal-title">Review details</h2>
              </div>

              <button
                type="button"
                className="history-modal-close"
                onClick={() => setSelectedReview(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </header>

            <div className="history-modal-content">
              <div>
                <label>Repository</label>
                <p>
                  {selectedReview.repositoryName ||
                    selectedReview.repositoryUrl ||
                    'Not specified'}
                </p>
              </div>

              <div>
                <label>Branch</label>
                <p>{selectedReview.branch || 'Not specified'}</p>
              </div>

              <div>
                <label>Review date</label>
                <p>{formatDate(selectedReview.createdAt)}</p>
              </div>

              <div>
                <label>Review ID</label>
                <p>{selectedReview.reviewId || selectedReview.id || 'Not available'}</p>
              </div>

              <div>
                <label>Summary</label>
                <p>{selectedReview.summary || 'No review summary available.'}</p>
              </div>

              <div>
                <label>Findings breakdown</label>
                <p>
                  Total: {selectedReview.findingsCount ?? 0} ·
                  Critical: {selectedReview.criticalCount ?? 0} ·
                  High: {selectedReview.highCount ?? 0} ·
                  Medium: {selectedReview.mediumCount ?? 0} ·
                  Low: {selectedReview.lowCount ?? 0}
                </p>
              </div>

              {selectedReview.errorMessage && (
                <div>
                  <label>Error details</label>
                  <p>{selectedReview.errorMessage}</p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  )
}