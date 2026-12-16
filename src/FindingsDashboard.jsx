import { useMemo, useState } from 'react'
import './FindingsDashboard.css'

const SEVERITIES = ['All', 'Critical', 'High', 'Medium', 'Low', 'Info']
const CATEGORIES = ['All', 'Bug', 'Security', 'Performance', 'Code Quality']
const EMPTY_ARRAY = []

function normalize(value = '') {
  return String(value).trim().toLowerCase()
}

function severityClass(value = '') {
  const severity = normalize(value)
  return ['critical', 'high', 'medium', 'low', 'info'].includes(severity)
    ? severity
    : 'info'
}

function categoryLabel(value = '') {
  const labels = {
    bug: 'Bug',
    bugs: 'Bug',
    security: 'Security',
    performance: 'Performance',
    'code quality': 'Code Quality',
    quality: 'Code Quality',
  }

  return labels[normalize(value)] || value || 'Uncategorized'
}

export default function FindingsDashboard({ findings = EMPTY_ARRAY }) {
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('All')
  const [category, setCategory] = useState('All')
  const [selectedFinding, setSelectedFinding] = useState(null)

  const safeFindings = Array.isArray(findings) ? findings : EMPTY_ARRAY

  const counts = useMemo(() => {
    const count = (level) =>
      safeFindings.filter(
        (finding) => normalize(finding.severity) === normalize(level),
      ).length

    return {
      total: safeFindings.length,
      critical: count('Critical'),
      high: count('High'),
      medium: count('Medium'),
      low: count('Low'),
    }
  }, [safeFindings])

  const filteredFindings = useMemo(() => {
    const query = normalize(search)

    return safeFindings.filter((finding) => {
      const matchesSeverity =
        severity === 'All' ||
        normalize(finding.severity) === normalize(severity)

      const matchesCategory =
        category === 'All' ||
        normalize(categoryLabel(finding.category)) === normalize(category)

      const searchableText = [
        finding.title,
        finding.description,
        finding.filePath,
        finding.file,
        finding.category,
        finding.severity,
        finding.ruleId,
      ]
        .filter(Boolean)
        .join(' ')

      return (
        matchesSeverity &&
        matchesCategory &&
        normalize(searchableText).includes(query)
      )
    })
  }, [safeFindings, search, severity, category])

  function clearFilters() {
    setSearch('')
    setSeverity('All')
    setCategory('All')
  }

  return (
    <section className="findings-dashboard">
      <div className="findings-heading">
        <div>
          <span className="findings-eyebrow">CODE QUALITY</span>
          <h1>Findings</h1>
          <p>
            Review bugs, security vulnerabilities, performance issues and
            code-quality problems identified by completed reviews.
          </p>
        </div>

        <div className="findings-total">
          <span>Total findings</span>
          <strong>{counts.total}</strong>
        </div>
      </div>

      <div className="findings-stats">
        <div className="finding-stat">
          <span>Total</span>
          <strong>{counts.total}</strong>
        </div>
        <div className="finding-stat critical">
          <span>Critical</span>
          <strong>{counts.critical}</strong>
        </div>
        <div className="finding-stat high">
          <span>High</span>
          <strong>{counts.high}</strong>
        </div>
        <div className="finding-stat medium">
          <span>Medium</span>
          <strong>{counts.medium}</strong>
        </div>
        <div className="finding-stat low">
          <span>Low</span>
          <strong>{counts.low}</strong>
        </div>
      </div>

      <div className="findings-toolbar">
        <div className="findings-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search findings, files or descriptions..."
            aria-label="Search findings"
          />
        </div>

        <select
          value={severity}
          onChange={(event) => setSeverity(event.target.value)}
          aria-label="Filter by severity"
        >
          {SEVERITIES.map((item) => (
            <option key={item} value={item}>
              {item === 'All' ? 'All severities' : item}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item === 'All' ? 'All categories' : item}
            </option>
          ))}
        </select>

        <button type="button" className="findings-clear" onClick={clearFilters}>
          Clear filters
        </button>
      </div>

      <div className="findings-results-heading">
        <div>
          <h2>Detected issues</h2>
          <span>
            {filteredFindings.length} of {safeFindings.length} findings
          </span>
        </div>
      </div>

      {filteredFindings.length === 0 ? (
        <div className="findings-empty">
          <div className="findings-empty-icon" aria-hidden="true">
            <span>⌕</span>
          </div>

          <h2>
            {safeFindings.length === 0
              ? 'No findings available'
              : 'No matching findings'}
          </h2>

          <p>
            {safeFindings.length === 0
              ? 'Findings will appear here after a real code review has completed. No sample or fabricated scan results are displayed.'
              : 'Try changing your search terms or filters to find what you are looking for.'}
          </p>

          {(search || severity !== 'All' || category !== 'All') && (
            <button
              type="button"
              className="findings-primary-button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="findings-list">
          {filteredFindings.map((finding, index) => (
            <article
              className="finding-card"
              key={finding.id || `${finding.title}-${index}`}
            >
              <div className="finding-card-main">
                <div className="finding-card-top">
                  <span
                    className={`finding-severity ${severityClass(finding.severity)}`}
                  >
                    {finding.severity || 'Info'}
                  </span>
                  <span className="finding-category">
                    {categoryLabel(finding.category)}
                  </span>
                  {finding.ruleId && (
                    <span className="finding-rule">{finding.ruleId}</span>
                  )}
                </div>

                <h3>{finding.title || 'Untitled finding'}</h3>

                <p>
                  {finding.description || 'No description was provided.'}
                </p>

                <div className="finding-file">
                  <span aria-hidden="true">⌘</span>
                  {finding.filePath || finding.file || 'File not specified'}
                  {finding.line != null && (
                    <span className="finding-line">Line {finding.line}</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="finding-details-button"
                onClick={() => setSelectedFinding(finding)}
              >
                View details <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedFinding && (
        <div
          className="finding-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedFinding(null)
            }
          }}
        >
          <section
            className="finding-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="finding-modal-title"
          >
            <div className="finding-modal-header">
              <div>
                <span
                  className={`finding-severity ${severityClass(selectedFinding.severity)}`}
                >
                  {selectedFinding.severity || 'Info'}
                </span>
                <h2 id="finding-modal-title">
                  {selectedFinding.title || 'Finding details'}
                </h2>
              </div>

              <button
                type="button"
                className="finding-modal-close"
                onClick={() => setSelectedFinding(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="finding-modal-content">
              <div>
                <span className="finding-detail-label">Category</span>
                <p>{categoryLabel(selectedFinding.category)}</p>
              </div>

              <div>
                <span className="finding-detail-label">File</span>
                <p>
                  {selectedFinding.filePath ||
                    selectedFinding.file ||
                    'Not specified'}
                </p>
              </div>

              <div>
                <span className="finding-detail-label">Line</span>
                <p>{selectedFinding.line ?? 'Not specified'}</p>
              </div>

              <div>
                <span className="finding-detail-label">Description</span>
                <p>
                  {selectedFinding.description || 'No description provided.'}
                </p>
              </div>

              {selectedFinding.evidence && (
                <div>
                  <span className="finding-detail-label">Evidence</span>
                  <pre>{selectedFinding.evidence}</pre>
                </div>
              )}

              {selectedFinding.suggestion && (
                <div>
                  <span className="finding-detail-label">
                    Suggested correction
                  </span>
                  <pre>{selectedFinding.suggestion}</pre>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  )
}