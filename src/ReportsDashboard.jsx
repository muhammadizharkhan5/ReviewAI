import { useMemo, useState } from 'react'
import './ReportsDashboard.css'

const TYPE_OPTIONS = ['All', 'Full Review', 'Security', 'Performance', 'Code Quality']
const STATUS_OPTIONS = ['All', 'Ready', 'Processing', 'Failed']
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
  const value = normalize(status)

  if (value === 'ready') return 'ready'
  if (value === 'processing') return 'processing'
  if (value === 'failed') return 'failed'

  return 'unknown'
}

function downloadReport(report) {
  const content = JSON.stringify(report, null, 2)
  const blob = new Blob([content], {
    type: 'application/json;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  const filename = String(
    report.title || report.repositoryName || 'review-report',
  )
    .replace(/[^a-z0-9-_]/gi, '-')
    .toLowerCase()

  link.href = url
  link.download = `${filename}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

export default function ReportsDashboard({ reports = EMPTY_ARRAY }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [status, setStatus] = useState('All')
  const [selectedReport, setSelectedReport] = useState(null)

  const safeReports = Array.isArray(reports) ? reports : EMPTY_ARRAY

  const counts = useMemo(() => ({
    total: safeReports.length,
    ready: safeReports.filter(
      (report) => normalize(report.status) === 'ready',
    ).length,
    processing: safeReports.filter(
      (report) => normalize(report.status) === 'processing',
    ).length,
    failed: safeReports.filter(
      (report) => normalize(report.status) === 'failed',
    ).length,
  }), [safeReports])

  const filteredReports = useMemo(() => {
    const query = normalize(search)

    return safeReports.filter((report) => {
      const matchesType =
        type === 'All' ||
        normalize(report.type) === normalize(type)

      const matchesStatus =
        status === 'All' ||
        normalize(report.status) === normalize(status)

      const searchableText = [
        report.title,
        report.repositoryName,
        report.repositoryUrl,
        report.branch,
        report.type,
        report.status,
        report.reportId,
      ]
        .filter(Boolean)
        .join(' ')

      return (
        matchesType &&
        matchesStatus &&
        normalize(searchableText).includes(query)
      )
    })
  }, [safeReports, search, type, status])

  function clearFilters() {
    setSearch('')
    setType('All')
    setStatus('All')
  }

  return (
    <section className="reports-dashboard">
      <header className="reports-heading">
        <div>
          <span className="reports-eyebrow">ANALYSIS CENTER</span>
          <h1>Reports</h1>
          <p>
            Access, review and export reports generated from your
            completed code reviews.
          </p>
        </div>

        <div className="reports-total">
          <span>Total reports</span>
          <strong>{counts.total}</strong>
        </div>
      </header>

      <div className="reports-stats">
        <article className="report-stat">
          <span>Total reports</span>
          <strong>{counts.total}</strong>
        </article>

        <article className="report-stat ready">
          <span>Ready</span>
          <strong>{counts.ready}</strong>
        </article>

        <article className="report-stat processing">
          <span>Processing</span>
          <strong>{counts.processing}</strong>
        </article>

        <article className="report-stat failed">
          <span>Failed</span>
          <strong>{counts.failed}</strong>
        </article>
      </div>

      <div className="reports-toolbar">
        <div className="reports-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reports or repositories..."
            aria-label="Search reports"
          />
        </div>

        <select
          value={type}
          onChange={(event) => setType(event.target.value)}
          aria-label="Filter by report type"
        >
          {TYPE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === 'All' ? 'All report types' : option}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by report status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === 'All' ? 'All statuses' : option}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="reports-clear"
          onClick={clearFilters}
        >
          Clear filters
        </button>
      </div>

      <div className="reports-list-heading">
        <div>
          <h2>Generated reports</h2>
          <span>
            Showing {filteredReports.length} of {safeReports.length} reports
          </span>
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="reports-empty">
          <div className="reports-empty-icon" aria-hidden="true">
            ▤
          </div>

          <h2>
            {safeReports.length === 0
              ? 'No reports available'
              : 'No matching reports'}
          </h2>

          <p>
            {safeReports.length === 0
              ? 'Reports will appear here when generated from real code reviews. No sample or fabricated reports are displayed.'
              : 'Try changing your search terms or filters.'}
          </p>

          {(search || type !== 'All' || status !== 'All') && (
            <button
              type="button"
              className="reports-clear-empty"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="reports-list">
          {filteredReports.map((report, index) => (
            <article
              className="report-card"
              key={report.id || report.reportId || index}
            >
              <div className="report-card-main">
                <div className="report-card-top">
                  <span className={`report-status ${statusClass(report.status)}`}>
                    {report.status || 'Unknown'}
                  </span>

                  <span className="report-type">
                    {report.type || 'Unspecified report'}
                  </span>
                </div>

                <h3>
                  {report.title ||
                    report.repositoryName ||
                    'Untitled report'}
                </h3>

                <div className="report-metadata">
                  <span>
                    Repository:{' '}
                    {report.repositoryName ||
                      report.repositoryUrl ||
                      'Not specified'}
                  </span>

                  <span>
                    Branch: {report.branch || 'Not specified'}
                  </span>

                  <span>
                    Generated: {formatDate(report.createdAt)}
                  </span>
                </div>

                <div className="report-findings">
                  <span>Total findings: {report.findingsCount ?? 0}</span>
                  <span>Critical: {report.criticalCount ?? 0}</span>
                  <span>High: {report.highCount ?? 0}</span>
                  <span>Medium: {report.mediumCount ?? 0}</span>
                  <span>Low: {report.lowCount ?? 0}</span>
                </div>
              </div>

              <div className="report-actions">
                <button
                  type="button"
                  className="report-view-button"
                  onClick={() => setSelectedReport(report)}
                >
                  View report
                </button>

                <button
                  type="button"
                  className="report-export-button"
                  disabled={normalize(report.status) !== 'ready'}
                  onClick={() => downloadReport(report)}
                  title={
                    normalize(report.status) !== 'ready'
                      ? 'Only ready reports can be exported'
                      : 'Export report as JSON'
                  }
                >
                  Export JSON
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedReport && (
        <div
          className="report-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedReport(null)
            }
          }}
        >
          <section
            className="report-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
          >
            <header className="report-modal-header">
              <div>
                <span className={`report-status ${statusClass(selectedReport.status)}`}>
                  {selectedReport.status || 'Unknown'}
                </span>

                <h2 id="report-modal-title">
                  {selectedReport.title || 'Report details'}
                </h2>
              </div>

              <button
                type="button"
                className="report-modal-close"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report"
              >
                ×
              </button>
            </header>

            <div className="report-modal-content">
              <div>
                <label>Repository</label>
                <p>
                  {selectedReport.repositoryName ||
                    selectedReport.repositoryUrl ||
                    'Not specified'}
                </p>
              </div>

              <div>
                <label>Branch</label>
                <p>{selectedReport.branch || 'Not specified'}</p>
              </div>

              <div>
                <label>Report type</label>
                <p>{selectedReport.type || 'Not specified'}</p>
              </div>

              <div>
                <label>Generated date</label>
                <p>{formatDate(selectedReport.createdAt)}</p>
              </div>

              <div>
                <label>Report ID</label>
                <p>
                  {selectedReport.reportId ||
                    selectedReport.id ||
                    'Not available'}
                </p>
              </div>

              <div>
                <label>Summary</label>
                <p>
                  {selectedReport.summary ||
                    'No report summary available.'}
                </p>
              </div>

              <div>
                <label>Findings breakdown</label>
                <p>
                  Total: {selectedReport.findingsCount ?? 0} ·
                  Critical: {selectedReport.criticalCount ?? 0} ·
                  High: {selectedReport.highCount ?? 0} ·
                  Medium: {selectedReport.mediumCount ?? 0} ·
                  Low: {selectedReport.lowCount ?? 0}
                </p>
              </div>

              {selectedReport.errorMessage && (
                <div>
                  <label>Error details</label>
                  <p>{selectedReport.errorMessage}</p>
                </div>
              )}
            </div>

            <footer className="report-modal-footer">
              <button
                type="button"
                className="report-modal-close-button"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="report-modal-export"
                disabled={normalize(selectedReport.status) !== 'ready'}
                onClick={() => downloadReport(selectedReport)}
              >
                Export JSON
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  )
}