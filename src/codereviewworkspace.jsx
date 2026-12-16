import { useMemo, useState } from 'react'
import './CodeReviewWorkspace.css'

const reviewCategories = [
  {
    id: 'bugs',
    title: 'Bug detection',
    description: 'Potential logic errors, crashes and incorrect behaviour.',
  },
  {
    id: 'security',
    title: 'Security analysis',
    description: 'Common vulnerabilities and unsafe coding practices.',
  },
  {
    id: 'performance',
    title: 'Performance',
    description: 'Inefficient operations and performance bottlenecks.',
  },
  {
    id: 'quality',
    title: 'Code quality',
    description: 'Maintainability, readability and structural issues.',
  },
]

function getRepositoryId(repository) {
  return repository.url
}

export default function CodeReviewWorkspace({ repositories = [] }) {
  const [repositoryUrl, setRepositoryUrl] = useState('')
  const [branch, setBranch] = useState('main')
  const [scope, setScope] = useState('repository')
  const [filePaths, setFilePaths] = useState('')
  const [categories, setCategories] = useState({
    bugs: true,
    security: true,
    performance: true,
    quality: true,
  })
  const [validation, setValidation] = useState(null)

  const selectedRepository = useMemo(
    () => repositories.find((repo) => getRepositoryId(repo) === repositoryUrl),
    [repositories, repositoryUrl],
  )

  const selectedCategories = reviewCategories.filter(
    (category) => categories[category.id],
  )

  function toggleCategory(id) {
    setCategories((current) => ({
      ...current,
      [id]: !current[id],
    }))
    setValidation(null)
  }

  function validateConfiguration(event) {
    event.preventDefault()

    if (!repositoryUrl || !selectedRepository) {
      setValidation({
        type: 'error',
        message: 'Select a repository before configuring a review.',
      })
      return
    }

    if (!branch.trim()) {
      setValidation({
        type: 'error',
        message: 'Enter the branch you want to review.',
      })
      return
    }

    if (selectedCategories.length === 0) {
      setValidation({
        type: 'error',
        message: 'Select at least one analysis category.',
      })
      return
    }

    const files = filePaths
      .split('\n')
      .map((path) => path.trim())
      .filter(Boolean)

    if (scope === 'files' && files.length === 0) {
      setValidation({
        type: 'error',
        message: 'Enter at least one file path for a selected-files review.',
      })
      return
    }

    if (files.some((path) => path.startsWith('/') || path.includes('..'))) {
      setValidation({
        type: 'error',
        message: 'Use repository-relative file paths without parent-directory traversal.',
      })
      return
    }

    setValidation({
      type: 'success',
      message: 'Your review configuration is valid. It is ready for backend integration.',
      configuration: {
        repository: selectedRepository.name,
        repositoryUrl: selectedRepository.url,
        branch: branch.trim(),
        scope,
        files: scope === 'files' ? files : [],
        categories: selectedCategories.map((category) => category.id),
      },
    })
  }

  function resetConfiguration() {
    setRepositoryUrl('')
    setBranch('main')
    setScope('repository')
    setFilePaths('')
    setCategories({
      bugs: true,
      security: true,
      performance: true,
      quality: true,
    })
    setValidation(null)
  }

  return (
    <section className="cr-workspace">
      <header className="cr-heading">
        <div>
          <div className="cr-eyebrow">CODE INTELLIGENCE / WORKSPACE</div>
          <h1>Code Review Workspace</h1>
          <p>
            Configure a repository review and choose exactly what should be
            analysed.
          </p>
        </div>

        <div className="cr-status">
          <span className="cr-status-dot" />
          Review engine not connected
        </div>
      </header>

      <div className="cr-integration-banner">
        <div className="cr-banner-icon">i</div>
        <div>
          <strong>Review engine integration is pending</strong>
          <p>
            This workspace currently validates review configuration. Actual
            repository retrieval, code analysis and AI findings will be enabled
            when the backend and analysis engine are implemented. No scan is
            being performed yet.
          </p>
        </div>
      </div>

      {repositories.length === 0 ? (
        <div className="cr-empty">
          <div className="cr-empty-icon">⌘</div>
          <h2>No repositories available</h2>
          <p>
            Add a GitHub or GitLab repository in Repository Management before
            configuring a code review.
          </p>
        </div>
      ) : (
        <form className="cr-form" onSubmit={validateConfiguration}>
          <section className="cr-panel">
            <div className="cr-panel-heading">
              <div className="cr-step">01</div>
              <div>
                <h2>Repository configuration</h2>
                <p>Select the repository and branch to review.</p>
              </div>
            </div>

            <div className="cr-field">
              <label htmlFor="cr-repository">Repository</label>
              <select
                id="cr-repository"
                value={repositoryUrl}
                onChange={(event) => {
                  setRepositoryUrl(event.target.value)
                  setValidation(null)
                }}
              >
                <option value="">Select a repository</option>
                {repositories.map((repository) => (
                  <option
                    key={repository.url}
                    value={repository.url}
                  >
                    {repository.name}
                  </option>
                ))}
              </select>
              <span className="cr-field-help">
                Choose a repository already added to your workspace.
              </span>
            </div>

            {selectedRepository && (
              <div className="cr-repository-preview">
                <div className="cr-repository-avatar">
                  {selectedRepository.name?.charAt(0)?.toUpperCase() || 'R'}
                </div>
                <div className="cr-repository-info">
                  <strong>{selectedRepository.name}</strong>
                  <span>{selectedRepository.url}</span>
                </div>
                <span className="cr-connected-label">Added locally</span>
              </div>
            )}

            <div className="cr-field">
              <label htmlFor="cr-branch">Target branch</label>
              <input
                id="cr-branch"
                type="text"
                value={branch}
                onChange={(event) => {
                  setBranch(event.target.value)
                  setValidation(null)
                }}
                placeholder="main"
                maxLength={200}
              />
              <span className="cr-field-help">
                Enter the branch name. Remote branch verification requires
                repository integration.
              </span>
            </div>
          </section>

          <section className="cr-panel">
            <div className="cr-panel-heading">
              <div className="cr-step">02</div>
              <div>
                <h2>Review scope</h2>
                <p>Choose which part of the repository to review.</p>
              </div>
            </div>

            <div className="cr-scope-options">
              <label
                className={`cr-scope-option ${scope === 'repository' ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="review-scope"
                  value="repository"
                  checked={scope === 'repository'}
                  onChange={() => {
                    setScope('repository')
                    setValidation(null)
                  }}
                />
                <span className="cr-radio-mark" />
                <span>
                  <strong>Full repository</strong>
                  <small>Review the repository's codebase.</small>
                </span>
              </label>

              <label
                className={`cr-scope-option ${scope === 'files' ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="review-scope"
                  value="files"
                  checked={scope === 'files'}
                  onChange={() => {
                    setScope('files')
                    setValidation(null)
                  }}
                />
                <span className="cr-radio-mark" />
                <span>
                  <strong>Selected files</strong>
                  <small>Specify repository-relative file paths.</small>
                </span>
              </label>
            </div>

            {scope === 'files' && (
              <div className="cr-field cr-file-paths">
                <label htmlFor="cr-file-paths">File paths</label>
                <textarea
                  id="cr-file-paths"
                  value={filePaths}
                  onChange={(event) => {
                    setFilePaths(event.target.value)
                    setValidation(null)
                  }}
                  placeholder={'src/App.jsx\nsrc/services/auth.js\nserver/routes/users.js'}
                  rows={5}
                />
                <span className="cr-field-help">
                  Enter one file path per line. Paths will be validated locally;
                  file existence will be checked by the future backend.
                </span>
              </div>
            )}
          </section>

          <section className="cr-panel">
            <div className="cr-panel-heading">
              <div className="cr-step">03</div>
              <div>
                <h2>Analysis categories</h2>
                <p>Choose the areas that the review should cover.</p>
              </div>
            </div>

            <div className="cr-category-grid">
              {reviewCategories.map((category) => (
                <label
                  key={category.id}
                  className={`cr-category ${categories[category.id] ? 'selected' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={categories[category.id]}
                    onChange={() => toggleCategory(category.id)}
                  />
                  <span className="cr-checkbox-mark">
                    {categories[category.id] ? '✓' : ''}
                  </span>
                  <span className="cr-category-copy">
                    <strong>{category.title}</strong>
                    <small>{category.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="cr-panel cr-summary-panel">
            <div className="cr-panel-heading">
              <div className="cr-step">04</div>
              <div>
                <h2>Configuration summary</h2>
                <p>Check your selections before proceeding.</p>
              </div>
            </div>

            <div className="cr-summary">
              <div>
                <span>Repository</span>
                <strong>{selectedRepository?.name || 'Not selected'}</strong>
              </div>
              <div>
                <span>Branch</span>
                <strong>{branch.trim() || 'Not specified'}</strong>
              </div>
              <div>
                <span>Review scope</span>
                <strong>
                  {scope === 'repository' ? 'Full repository' : 'Selected files'}
                </strong>
              </div>
              <div>
                <span>Analysis categories</span>
                <strong>{selectedCategories.length} selected</strong>
              </div>
            </div>

            <div className="cr-actions">
              <button
                type="button"
                className="cr-button cr-button-secondary"
                onClick={resetConfiguration}
              >
                Reset configuration
              </button>
              <button type="submit" className="cr-button cr-button-primary">
                Validate configuration
                <span aria-hidden="true">→</span>
              </button>
            </div>

            {validation && (
              <div
                className={`cr-validation ${validation.type}`}
                role="status"
                aria-live="polite"
              >
                <strong>
                  {validation.type === 'success'
                    ? 'Configuration validated'
                    : 'Configuration needs attention'}
                </strong>
                <p>{validation.message}</p>
              </div>
            )}

            {validation?.configuration && (
              <div className="cr-ready-panel">
                <div className="cr-ready-heading">
                  <span className="cr-ready-check">✓</span>
                  <div>
                    <strong>Review setup is ready</strong>
                    <p>
                      The configuration passed frontend validation. No source
                      code has been fetched or analysed.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="cr-button cr-button-disabled"
                  disabled
                  title="The backend review engine has not been implemented yet."
                >
                  Review execution unavailable
                </button>
                <span className="cr-disabled-help">
                  Actual review execution will be enabled after backend and
                  analysis-engine integration.
                </span>
              </div>
            )}
          </section>
        </form>
      )}
    </section>
  )
}