import { useState } from 'react'
import './SettingsDashboard.css'

const DEFAULT_SETTINGS = {
  defaultBranch: 'main',
  defaultReviewScope: 'full',
  includeBugs: true,
  includeSecurity: true,
  includePerformance: true,
  includeQuality: true,
  reviewNotifications: true,
  completionNotifications: true,
  failureNotifications: true,
  emailNotifications: false,
  compactLayout: false,
  showReviewSummaries: true,
  redactSensitiveData: true,
}

function SettingToggle({ title, description, checked, onChange }) {
  return (
    <label className="setting-toggle-row">
      <span className="setting-toggle-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />

      <span className="setting-switch" aria-hidden="true" />
    </label>
  )
}

export default function SettingsDashboard() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [message, setMessage] = useState('')

  function updateSetting(key, value) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }))
    setMessage('')
  }

  function resetSettings() {
    setSettings(DEFAULT_SETTINGS)
    setMessage('Default settings restored for this session.')
  }

  function applySettings() {
    setMessage('Your preferences have been applied for this session.')
  }

  return (
    <section className="settings-dashboard">
      <header className="settings-heading">
        <div>
          <span className="settings-eyebrow">PREFERENCES</span>
          <h1>Settings</h1>
          <p>
            Customize your ReviewAI workspace, review preferences and
            notification experience.
          </p>
        </div>
      </header>

      <div className="settings-layout">
        <div className="settings-main">
          <section className="settings-section">
            <div className="settings-section-heading">
              <div className="settings-section-icon">⚙</div>
              <div>
                <h2>General preferences</h2>
                <p>Configure your default review workspace behaviour.</p>
              </div>
            </div>

            <div className="settings-fields">
              <label className="settings-field">
                <span>Default branch</span>
                <small>
                  The branch preselected when configuring a code review.
                </small>
                <input
                  type="text"
                  value={settings.defaultBranch}
                  onChange={(event) =>
                    updateSetting('defaultBranch', event.target.value)
                  }
                  placeholder="main"
                />
              </label>

              <label className="settings-field">
                <span>Default review scope</span>
                <small>Choose the initial review scope.</small>
                <select
                  value={settings.defaultReviewScope}
                  onChange={(event) =>
                    updateSetting('defaultReviewScope', event.target.value)
                  }
                >
                  <option value="full">Full repository</option>
                  <option value="selected">Selected files</option>
                </select>
              </label>
            </div>

            <SettingToggle
              title="Compact layout"
              description="Use a more compact layout for workspace content."
              checked={settings.compactLayout}
              onChange={(value) => updateSetting('compactLayout', value)}
            />

            <SettingToggle
              title="Show review summaries"
              description="Display review summary information where available."
              checked={settings.showReviewSummaries}
              onChange={(value) =>
                updateSetting('showReviewSummaries', value)
              }
            />
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <div className="settings-section-icon">⌘</div>
              <div>
                <h2>Review preferences</h2>
                <p>Select the categories that should be enabled by default.</p>
              </div>
            </div>

            <SettingToggle
              title="Bug detection"
              description="Check for logic errors, crashes and incorrect behaviour."
              checked={settings.includeBugs}
              onChange={(value) => updateSetting('includeBugs', value)}
            />

            <SettingToggle
              title="Security analysis"
              description="Check for potential vulnerabilities and unsafe practices."
              checked={settings.includeSecurity}
              onChange={(value) => updateSetting('includeSecurity', value)}
            />

            <SettingToggle
              title="Performance analysis"
              description="Look for inefficient operations and performance issues."
              checked={settings.includePerformance}
              onChange={(value) => updateSetting('includePerformance', value)}
            />

            <SettingToggle
              title="Code quality analysis"
              description="Check readability, maintainability and coding practices."
              checked={settings.includeQuality}
              onChange={(value) => updateSetting('includeQuality', value)}
            />
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <div className="settings-section-icon">♧</div>
              <div>
                <h2>Notifications</h2>
                <p>Control which review events you want to be notified about.</p>
              </div>
            </div>

            <SettingToggle
              title="Review updates"
              description="Receive updates when a review changes status."
              checked={settings.reviewNotifications}
              onChange={(value) =>
                updateSetting('reviewNotifications', value)
              }
            />

            <SettingToggle
              title="Review completion"
              description="Notify when a code review finishes successfully."
              checked={settings.completionNotifications}
              onChange={(value) =>
                updateSetting('completionNotifications', value)
              }
            />

            <SettingToggle
              title="Review failures"
              description="Notify when a review fails to complete."
              checked={settings.failureNotifications}
              onChange={(value) =>
                updateSetting('failureNotifications', value)
              }
            />

            <SettingToggle
              title="Email notifications"
              description="Preference for receiving notifications by email when supported."
              checked={settings.emailNotifications}
              onChange={(value) =>
                updateSetting('emailNotifications', value)
              }
            />
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <div className="settings-section-icon">◈</div>
              <div>
                <h2>Security and privacy</h2>
                <p>Configure frontend privacy preferences.</p>
              </div>
            </div>

            <SettingToggle
              title="Redact sensitive data"
              description="Preference to mask sensitive information in supported review output."
              checked={settings.redactSensitiveData}
              onChange={(value) =>
                updateSetting('redactSensitiveData', value)
              }
            />

            <div className="settings-information">
              <span aria-hidden="true">ⓘ</span>
              <p>
                These are frontend preferences only. Repository permissions,
                authentication, secure data handling and server-side privacy
                controls will be implemented and enforced in the backend.
              </p>
            </div>
          </section>

          <div className="settings-actions">
            <button
              type="button"
              className="settings-reset-button"
              onClick={resetSettings}
            >
              Reset defaults
            </button>

            <button
              type="button"
              className="settings-apply-button"
              onClick={applySettings}
            >
              Apply preferences
            </button>
          </div>

          {message && (
            <p className="settings-feedback" role="status">
              {message}
            </p>
          )}
        </div>

        <aside className="settings-sidebar">
          <div className="settings-info-card">
            <span className="settings-info-icon">◈</span>
            <h3>Workspace preferences</h3>
            <p>
              These controls configure the current frontend experience.
              Your preferences are not permanently stored yet.
            </p>
          </div>

          <div className="settings-info-card">
            <span className="settings-info-icon">⌘</span>
            <h3>Review engine</h3>
            <p>
              Review categories selected here are intended as defaults
              for future review configurations.
            </p>
            <span className="settings-pending">Backend integration pending</span>
          </div>

          <div className="settings-info-card">
            <span className="settings-info-icon">♧</span>
            <h3>Notifications</h3>
            <p>
              Notification preferences are configurable here. Actual
              delivery will require notification services.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}