import React, { Component } from 'react';

class AnalyticsHUD extends Component {
  render() {
    const { isOpen, onClose, analytics, user } = this.props;
    if (!isOpen) return null;

    const stats = analytics || {
      averageWPM: 92,
      averageComprehension: '88%',
      readingStreakDays: 4,
      totalWordsRead: 436,
      totalReadingMinutes: 8,
      fluencyLevel: 'Developing Reader',
      recentSessions: []
    };

    return (
      <div className="modal-overlay-backdrop" onClick={onClose}>
        <div className="modal-dialog-glass" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close-corner" onClick={onClose}>✕</button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #fba723, #f04d9a)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              boxShadow: 'var(--amber-glow)'
            }}>
              📊
            </div>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
                Cognitive Reading Telemetry & Fluency HUD
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '2px 0 0' }}>
                UNESCO SDG 4 Learning Pathway • Reader Profile: <strong style={{ color: 'var(--cyan-primary)' }}>{user ? user.name : 'Alex Mercer'}</strong>
              </p>
            </div>
          </div>

          {/* Hero Metrics Grid */}
          <div className="analytics-hero-grid">
            {/* WPM Speedometer */}
            <div className="stat-metric-card">
              <span className="stat-metric-label">Fluency Velocity</span>
              <span className="stat-metric-value">{stats.averageWPM}</span>
              <span className="stat-metric-detail">Words Per Minute (Avg)</span>
              <span style={{
                marginTop: '8px',
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '9999px',
                background: 'rgba(16, 224, 248, 0.15)',
                color: 'var(--cyan-primary)',
                display: 'inline-block',
                alignSelf: 'flex-start'
              }}>
                {stats.fluencyLevel || 'Adaptive Reader'}
              </span>
            </div>

            {/* Comprehension Rate */}
            <div className="stat-metric-card emerald">
              <span className="stat-metric-label">Comprehension Rate</span>
              <span className="stat-metric-value" style={{ color: '#1ec97e' }}>
                {stats.averageComprehension}
              </span>
              <span className="stat-metric-detail" style={{ color: '#1ec97e' }}>
                Retention & Focus Index
              </span>
              <span style={{
                marginTop: '8px',
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '9999px',
                background: 'rgba(30, 201, 126, 0.15)',
                color: '#1ec97e',
                display: 'inline-block',
                alignSelf: 'flex-start'
              }}>
                High Accuracy Tier
              </span>
            </div>

            {/* Reading Streak */}
            <div className="stat-metric-card amber">
              <span className="stat-metric-label">Daily Streak</span>
              <span className="stat-metric-value" style={{ color: '#fba723' }}>
                {stats.readingStreakDays} <small style={{ fontSize: '16px' }}>Days</small>
              </span>
              <span className="stat-metric-detail" style={{ color: '#fba723' }}>
                Active Habit Formed
              </span>
              <span style={{
                marginTop: '8px',
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '9999px',
                background: 'rgba(251, 167, 35, 0.15)',
                color: '#fba723',
                display: 'inline-block',
                alignSelf: 'flex-start'
              }}>
                🔥 4-Day Benchmark Reached
              </span>
            </div>

            {/* Total Words Read */}
            <div className="stat-metric-card rose">
              <span className="stat-metric-label">Total Vocabulary</span>
              <span className="stat-metric-value" style={{ color: '#f04d9a' }}>
                {stats.totalWordsRead}
              </span>
              <span className="stat-metric-detail" style={{ color: '#f04d9a' }}>
                Words Decoded & Spoken
              </span>
              <span style={{
                marginTop: '8px',
                fontSize: '11px',
                color: 'var(--text-muted)'
              }}>
                Time: ~{stats.totalReadingMinutes} minutes
              </span>
            </div>
          </div>

          {/* UNESCO Global Education Impact Card */}
          <div style={{
            background: 'rgba(16, 224, 248, 0.05)',
            border: '1px solid rgba(16, 224, 248, 0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: '14px', color: 'var(--cyan-primary)' }}>
                🌍 UNESCO Global Education Framework (SDG 4 Target 4.6)
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)', maxWidth: '580px' }}>
                By pairing speech synthesis with weighted typographical anatomies (OpenDyslexic) and sensory tint overlays, neurodivergent readers retain up to 40% higher contextual comprehension.
              </p>
            </div>
            <div style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              background: 'rgba(16, 224, 248, 0.15)',
              border: '1px solid var(--cyan-primary)',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--cyan-primary)'
            }}>
              Active Protocol
            </div>
          </div>

          {/* Recent Reading Sessions Table */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-main)' }}>
              Recent Completed Sessions
            </h3>
            {stats.recentSessions && stats.recentSessions.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {stats.recentSessions.map((s, idx) => (
                  <div
                    key={s.id || idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '13px'
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--text-main)' }}>Session #{idx + 1}</strong>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '10px' }}>
                        {s.timestamp ? new Date(s.timestamp).toLocaleDateString() : 'Today'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', fontFamily: 'JetBrains Mono, monospace' }}>
                      <span style={{ color: 'var(--cyan-primary)' }}>
                        {s.wordsRead || 150} words
                      </span>
                      <span style={{ color: 'var(--amber-accent)' }}>
                        {s.wpm || 90} WPM
                      </span>
                      <span style={{ color: '#1ec97e' }}>
                        {s.comprehensionScore || 85}% Score
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-dim)', fontSize: '13px' }}>
                No completed sessions logged yet. Complete a reading session with the control deck to record live telemetry!
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default AnalyticsHUD;
