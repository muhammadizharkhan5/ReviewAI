import { useMemo, useState } from 'react'
import './App.css'
import CodeReviewWorkspace from './codereviewworkspace.jsx'
import FindingsDashboard from './FindingsDashboard.jsx'
import ReviewHistory from './ReviewHistory.jsx'
import ReportsDashboard from './ReportsDashboard.jsx'
import SettingsDashboard from './SettingsDashboard.jsx'

const navigation = [
  {
    section: 'WORKSPACE',
    items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'repositories', label: 'Repositories', icon: 'folder' },
      { id: 'reviews', label: 'Code reviews', icon: 'scan' },
      { id: 'findings', label: 'Findings', icon: 'shield' },
    ],
  },
  {
    section: 'INSIGHTS',
    items: [
      { id: 'history', label: 'Review history', icon: 'clock' },
      { id: 'reports', label: 'Reports', icon: 'file' },
    ],
  },
]

const iconPaths = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
  folder: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" /><path d="M3 10h18" /></>,
  scan: <><path d="M7 3H5a2 2 0 0 0-2 2v2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M3 17v2a2 2 0 0 0 2 2h2" /><path d="m8 12 2.5 2.5L16 9" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11" /><path d="m9 12 2 2 4-4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4L5.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1L9 7.3h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></>,
  git: <><circle cx="7" cy="7" r="2" /><circle cx="17" cy="17" r="2" /><path d="M7 9v3a5 5 0 0 0 5 5h3M12 7h3a2 2 0 0 1 2 2v6" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  external: <><path d="M14 3h7v7M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></>,
}

function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name] || iconPaths.info}
    </svg>
  )
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><Icon name="code" size={21} /></div>
      <div className="brand-copy">
        <span className="brand-name">Review<span>AI</span></span>
        <span className="brand-caption">CODE INTELLIGENCE</span>
      </div>
    </div>
  )
}

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <Brand />
        <div className="workspace-switcher">
          <div className="workspace-avatar">P</div>
          <div className="workspace-copy">
            <span className="workspace-label">WORKSPACE</span>
            <strong>Personal workspace</strong>
          </div>
          <span className="workspace-chevron"><Icon name="chevron" size={15} /></span>
        </div>
      </div>

      <nav className="side-navigation" aria-label="Main navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.section}>
            <span className="nav-section-label">{group.section}</span>
            {group.items.map((item) => (
              <button
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                key={item.id}
                onClick={() => onNavigate(item.id)}
                aria-current={activePage === item.id ? 'page' : undefined}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
                {item.id === 'findings' && <span className="nav-count">0</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon"><Icon name="info" size={17} /></div>
          <div>
            <strong>Getting started</strong>
            <p>Connect a repository to prepare for your first review.</p>
            <button onClick={() => onNavigate('repositories')}>Set up workspace <Icon name="arrow" size={13} /></button>
          </div>
        </div>
        <button
          className={`nav-item settings-link ${activePage === 'settings' ? 'active' : ''}`}
          onClick={() => onNavigate('settings')}
        >
          <Icon name="settings" size={18} />
          <span>Settings</span>
        </button>
        <div className="profile-row">
          <div className="profile-avatar">U</div>
          <div className="profile-copy">
            <strong>Workspace user</strong>
            <span>Local frontend session</span>
          </div>
          <span className="profile-menu">•••</span>
        </div>
      </div>
    </aside>
  )
}

function Topbar({ activePage, search, onSearchChange }) {
  const titles = {
    overview: ['Overview', 'Your code quality workspace at a glance.'],
    repositories: ['Repositories', 'Manage the codebases you want to review.'],
    reviews: ['Code reviews', 'Review jobs and their analysis status.'],
    findings: ['Findings', 'Explore issues detected during code reviews.'],
    history: ['Review history', 'A timeline of your previous code reviews.'],
    reports: ['Reports', 'Review summaries and exportable reports.'],
    settings: ['Settings', 'Manage your workspace preferences.'],
  }

  const [title, subtitle] = titles[activePage] || titles.overview

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={13} /><strong>{title}</strong></div>
        <p>{subtitle}</p>
      </div>
      <div className="topbar-actions">
        <label className="global-search">
          <Icon name="search" size={17} />
          <input
            type="search"
            placeholder="Search workspace..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search workspace"
          />
          <kbd>⌘ K</kbd>
        </label>
        <div className="topbar-divider" />
        <span className="environment-pill"><span /> Frontend workspace</span>
        <button className="icon-button notification-button" aria-label="Notifications" title="Notifications">
          <Icon name="bell" size={18} />
          <i />
        </button>
      </div>
    </header>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  )
}

function StatCard({ label, value, detail, icon, tone }) {
  return (
    <article className="stat-card">
      <div className="stat-topline">
        <span>{label}</span>
        <div className={`stat-icon ${tone}`}><Icon name={icon} size={18} /></div>
      </div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </article>
  )
}

function EmptyState({ icon = 'code', title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-illustration">
        <div className="empty-illustration-inner"><Icon name={icon} size={28} /></div>
        <span className="empty-orbit orbit-one" />
        <span className="empty-orbit orbit-two" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

function IntegrationNotice() {
  return (
    <div className="integration-notice">
      <div className="notice-icon"><Icon name="info" size={17} /></div>
      <div>
        <strong>Integration not connected yet</strong>
        <p>Repository authentication, server-side code analysis and AI review will be implemented in the backend phases. This frontend does not run scans or access private repositories.</p>
      </div>
    </div>
  )
}

function OverviewPage({ repositories, onNavigate }) {
  return (
    <>
      <PageHeading
        eyebrow="YOUR WORKSPACE"
        title="Good to see you."
        description="Here's the current state of your code review workspace."
        action={<button className="button button-primary" onClick={() => onNavigate('repositories')}><Icon name="plus" size={17} /> Add repository</button>}
      />

      <div className="stat-grid">
        <StatCard label="Repositories" value={repositories.length} detail="Added in this session" icon="folder" tone="violet" />
        <StatCard label="Reviews completed" value="0" detail="No reviews run yet" icon="scan" tone="blue" />
        <StatCard label="Issues detected" value="0" detail="No analysis results yet" icon="shield" tone="amber" />
        <StatCard label="Open review jobs" value="0" detail="No active jobs" icon="activity" tone="green" />
      </div>

      <div className="overview-grid">
        <section className="panel activity-panel">
          <div className="panel-header">
            <div><h2>Recent activity</h2><p>Your latest repository and review activity.</p></div>
            <button className="text-button" onClick={() => onNavigate('history')}>View history <Icon name="arrow" size={14} /></button>
          </div>
          <EmptyState
            icon="activity"
            title="Nothing happening yet"
            description="Once you connect a repository and run a review, your activity will appear here."
            action={<button className="button button-secondary" onClick={() => onNavigate('repositories')}>Explore repositories <Icon name="arrow" size={15} /></button>}
          />
        </section>

        <section className="panel readiness-panel">
          <div className="panel-header">
            <div><h2>Workspace setup</h2><p>Prepare your review environment.</p></div>
            <span className="setup-progress">0 / 3</span>
          </div>
          <div className="setup-list">
            <div className="setup-item">
              <span className="setup-number">01</span>
              <div><strong>Add a repository</strong><p>Enter a Git repository URL.</p></div>
              <button className="setup-action" onClick={() => onNavigate('repositories')} aria-label="Go to repositories"><Icon name="chevron" size={17} /></button>
            </div>
            <div className="setup-item">
              <span className="setup-number">02</span>
              <div><strong>Connect Git provider</strong><p>Authentication will be added in Phase 2.</p></div>
              <span className="setup-status">Coming later</span>
            </div>
            <div className="setup-item">
              <span className="setup-number">03</span>
              <div><strong>Run your first review</strong><p>Requires the review backend.</p></div>
              <span className="setup-status">Coming later</span>
            </div>
          </div>
        </section>
      </div>

      <IntegrationNotice />
    </>
  )
}

function RepositoryPage({ repositories, onAddRepository, onRemoveRepository, search }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const filteredRepositories = useMemo(
    () => repositories.filter((repo) => `${repo.name} ${repo.url}`.toLowerCase().includes(search.toLowerCase())),
    [repositories, search],
  )

  function submitRepository(event) {
    event.preventDefault()
    setError('')

    let parsedUrl
    try {
      parsedUrl = new URL(url.trim())
    } catch {
      setError('Enter a valid repository URL, including https://.')
      return
    }

    const allowedHosts = ['github.com', 'www.github.com', 'gitlab.com', 'www.gitlab.com']
    if (!allowedHosts.includes(parsedUrl.hostname.toLowerCase())) {
      setError('For now, enter a GitHub or GitLab repository URL.')
      return
    }

    const segments = parsedUrl.pathname.split('/').filter(Boolean)
    if (segments.length < 2) {
      setError('Enter a repository URL in the format provider.com/owner/repository.')
      return
    }

    const name = segments[segments.length - 1].replace(/\.git$/i, '')
    const owner = segments[segments.length - 2]
    const normalizedUrl = `${parsedUrl.origin}/${owner}/${name}`

    if (repositories.some((repo) => repo.url.toLowerCase() === normalizedUrl.toLowerCase())) {
      setError('This repository is already in your workspace.')
      return
    }

    onAddRepository({
      name,
      owner,
      url: normalizedUrl,
      provider: parsedUrl.hostname.includes('gitlab') ? 'GitLab' : 'GitHub',
    })
    setUrl('')
    setShowForm(false)
  }

  return (
    <>
      <PageHeading
        eyebrow="CODE SOURCES"
        title="Repositories"
        description="Keep your project repositories organized in one workspace."
        action={<button className="button button-primary" onClick={() => setShowForm((current) => !current)}><Icon name="plus" size={17} /> Add repository</button>}
      />

      <IntegrationNotice />

      {showForm && (
        <section className="panel add-repository-panel">
          <div className="panel-header">
            <div><h2>Add a repository</h2><p>Enter a public GitHub or GitLab repository URL.</p></div>
            <button className="icon-button" onClick={() => { setShowForm(false); setError('') }} aria-label="Close form"><Icon name="close" size={18} /></button>
          </div>
          <form className="repository-form" onSubmit={submitRepository}>
            <label htmlFor="repository-url">Repository URL</label>
            <div className="input-with-icon">
              <Icon name="git" size={18} />
              <input
                id="repository-url"
                type="url"
                placeholder="https://github.com/owner/repository"
                value={url}
                onChange={(event) => { setUrl(event.target.value); setError('') }}
                required
              />
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-footer">
              <span><Icon name="info" size={14} /> Saved only in this browser session. No provider connection is made.</span>
              <button className="button button-primary" type="submit"><Icon name="plus" size={16} /> Add to workspace</button>
            </div>
          </form>
        </section>
      )}

      <section className="panel repositories-panel">
        <div className="panel-header repository-list-header">
          <div><h2>Your repositories</h2><p>{repositories.length} {repositories.length === 1 ? 'repository' : 'repositories'} in this session</p></div>
          <span className="neutral-pill">Local session</span>
        </div>

        {filteredRepositories.length > 0 ? (
          <div className="repository-list">
            {filteredRepositories.map((repo) => (
              <article className="repository-row" key={repo.url}>
                <div className="repository-symbol"><Icon name="folder" size={20} /></div>
                <div className="repository-main">
                  <strong>{repo.owner} / <span>{repo.name}</span></strong>
                  <a href={repo.url} target="_blank" rel="noreferrer">{repo.url} <Icon name="external" size={12} /></a>
                </div>
                <span className="provider-pill">{repo.provider}</span>
                <span className="connection-status"><i /> Not connected</span>
                <button className="icon-button remove-repository" onClick={() => onRemoveRepository(repo.url)} aria-label={`Remove ${repo.name}`} title="Remove from this session"><Icon name="trash" size={16} /></button>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="folder"
            title={search ? 'No matching repositories' : 'No repositories added'}
            description={search ? 'Try another search term.' : 'Add a GitHub or GitLab repository URL to start organizing your codebases here.'}
            action={!search && <button className="button button-secondary" onClick={() => setShowForm(true)}><Icon name="plus" size={16} /> Add your first repository</button>}
          />
        )}
      </section>
    </>
  )
}

function App() {
  const [activePage, setActivePage] = useState('overview')
  const [search, setSearch] = useState('')
  const [repositories, setRepositories] = useState([])
  const [toast, setToast] = useState('')

  function addRepository(repository) {
    setRepositories((current) => [...current, { ...repository, addedAt: new Date().toISOString() }])
    setToast(`${repository.name} added to this session`)
    window.setTimeout(() => setToast(''), 3000)
  }

  function removeRepository(url) {
    setRepositories((current) => current.filter((repo) => repo.url !== url))
    setToast('Repository removed from this session')
    window.setTimeout(() => setToast(''), 3000)
  }

  const pageContent = {
    overview: <OverviewPage repositories={repositories} onNavigate={setActivePage} />,
    repositories: <RepositoryPage repositories={repositories} onAddRepository={addRepository} onRemoveRepository={removeRepository} search={search} />,
    reviews: <CodeReviewWorkspace repositories={repositories} />,
    findings: <FindingsDashboard />,
    history: <ReviewHistory />,
    reports: <ReportsDashboard />,
    settings: <SettingsDashboard />,
  }

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-area">
        <Topbar activePage={activePage} search={search} onSearchChange={setSearch} />
        <div className="page-content" key={activePage}>
          {pageContent[activePage] || pageContent.overview}
          <footer className="app-footer">
            <span>ReviewAI <span className="footer-dot">•</span> Code intelligence workspace</span>
            <span>Frontend Phase 1 <span className="footer-dot">•</span> Backend integration pending</span>
          </footer>
        </div>
      </main>
      {toast && <div className="toast-message" role="status"><Icon name="check" size={16} /> {toast}</div>}
    </div>
  )
}

export default App