import React, { Component } from 'react';
import { securityService } from '../services/security';

class LearnerDashboard extends Component {
  render() {
    const {
      user,
      token,
      analytics,
      articles,
      onOpenArticleInReader,
      onNavigateToProfile,
      onNavigateToReader,
      onLogout
    } = this.props;

    const stats = analytics || {
      averageWPM: 92,
      averageComprehension: '88%',
      readingStreakDays: 4,
      totalWordsRead: 436,
      totalReadingMinutes: 8,
      fluencyLevel: 'Developing Reader',
      recentSessions: []
    };

    const tokenMeta = securityService.getTokenExpiryMeta(token);

    return (
      <div className="workspace-container" style={{ paddingBottom: '100px' }}>
        {/* Learner Hero Header Card */}
        <div className="lumina-glass" style={{ padding: '28px 32px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <img
                src={(user && user.avatar) || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'}
                alt="Avatar"
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  border: '2px solid var(--cyan-primary)',
                  boxShadow: 'var(--cyan-glow)'
                }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, color: '#fff' }}>
                    Welcome back, {(user && user.name) || 'Alex Mercer'}!
                  </h1>
                  <span className="badge-difficulty diff-easy">
                    {(user && user.readingLevel) || 'Intermediate'} Reader
                  </span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0' }}>
                  {(user && user.bio) || 'Learner exploring dyslexia-friendly reading techniques.'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                className="btn-ghost-nav"
                onClick={onNavigateToReader}
                style={{ background: 'linear-gradient(135deg, #10e0f8, #0099cc)', color: '#090d16', fontWeight: 800, border: 'none' }}
              >
                <span>📖</span> Open Assistive Reader
              </button>

              <button className="btn-ghost-nav" onClick={onNavigateToProfile}>
                <span>⚙️</span> Edit Profile
              </button>

              <button
                className="btn-ghost-nav"
                onClick={onLogout}
                style={{ borderColor: 'rgba(240, 77, 154, 0.4)', color: '#f04d9a' }}
              >
                <span>🚪</span> Sign Out
              </button>
            </div>
          </div>

          {/* Security Telemetry Pill */}
          <div style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '11px',
            color: 'var(--text-dim)',
            fontFamily: 'JetBrains Mono, monospace'
          }}>
            <div>
              <span>AUTH TOKEN: </span>
              <span style={{ color: 'var(--emerald-success)' }}>ACTIVE (JWT 7-DAY)</span>
              <span style={{ margin: '0 8px' }}>•</span>
              <span>EXPIRATION: {tokenMeta.text}</span>
            </div>

            <div>
              <span>USER ID: {(user && user.id) || 'usr_001'}</span>
              <span style={{ margin: '0 8px' }}>•</span>
              <span>ROLE: {(user && user.role) ? user.role.toUpperCase() : 'LEARNER'}</span>
            </div>
          </div>
        </div>

        {/* Cognitive Analytics Telemetry Grid */}
        <h2 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 16px', color: 'var(--text-main)' }}>
          📊 Fluency Velocity & Retention Metrics
        </h2>
        <div className="analytics-hero-grid" style={{ margin: '0 0 28px' }}>
          <div className="stat-metric-card">
            <span className="stat-metric-label">Fluency Velocity</span>
            <span className="stat-metric-value">{stats.averageWPM}</span>
            <span className="stat-metric-detail">Words Per Minute (Avg)</span>
            <span style={{ marginTop: '8px', fontSize: '11px', color: 'var(--cyan-primary)' }}>
              ⚡ {stats.fluencyLevel || 'Adaptive Reader'}
            </span>
          </div>

          <div className="stat-metric-card emerald">
            <span className="stat-metric-label">Comprehension Score</span>
            <span className="stat-metric-value" style={{ color: '#1ec97e' }}>
              {stats.averageComprehension}
            </span>
            <span className="stat-metric-detail" style={{ color: '#1ec97e' }}>
              Retention Accuracy
            </span>
            <span style={{ marginTop: '8px', fontSize: '11px', color: '#1ec97e' }}>
              ✓ High Recall Tier
            </span>
          </div>

          <div className="stat-metric-card amber">
            <span className="stat-metric-label">Active Streak</span>
            <span className="stat-metric-value" style={{ color: '#fba723' }}>
              {stats.readingStreakDays} <small style={{ fontSize: '16px' }}>Days</small>
            </span>
            <span className="stat-metric-detail" style={{ color: '#fba723' }}>
              Daily Reading Habit
            </span>
            <span style={{ marginTop: '8px', fontSize: '11px', color: '#fba723' }}>
              🔥 Consistent Learner
            </span>
          </div>

          <div className="stat-metric-card rose">
            <span className="stat-metric-label">Words Decoded</span>
            <span className="stat-metric-value" style={{ color: '#f04d9a' }}>
              {stats.totalWordsRead}
            </span>
            <span className="stat-metric-detail" style={{ color: '#f04d9a' }}>
              Total Vocabulary Spoken
            </span>
            <span style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-dim)' }}>
              ~{stats.totalReadingMinutes} minutes total
            </span>
          </div>
        </div>

        {/* Assigned UNESCO Curriculum */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              📚 UNESCO Curriculum Recommended for You
            </h2>
            <span style={{ fontSize: '12px', color: 'var(--cyan-primary)' }}>
              SDG 4 Inclusive Education Pathway
            </span>
          </div>

          <div className="library-articles-grid" style={{ marginTop: 0 }}>
            {(articles || []).map((art) => (
              <div
                key={art.id}
                className="article-card-item"
                onClick={() => onOpenArticleInReader(art)}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--cyan-primary)', fontWeight: 700 }}>
                      {art.category}
                    </span>
                    <span className="badge-difficulty diff-intermediate">
                      {art.difficulty}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 8px', color: '#fff' }}>
                    {art.title}
                  </h3>

                  <p style={{
                    fontSize: '13px',
                    color: 'var(--text-muted)',
                    lineHeight: '1.5',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    margin: 0
                  }}>
                    {art.content}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>⏱️ {art.estimatedReadingTime}</span>
                  <span style={{ fontSize: '12px', color: 'var(--cyan-primary)', fontWeight: 700 }}>
                    Read Now →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Session Logs */}
        <div className="lumina-glass" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 16px', color: 'var(--text-main)' }}>
            🕒 Verified Reading Session Telemetry
          </h2>

          {stats.recentSessions && stats.recentSessions.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stats.recentSessions.map((session, index) => (
                <div
                  key={session.id || index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 18px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '13px'
                  }}
                >
                  <div>
                    <strong style={{ color: '#fff' }}>Session #{index + 1}</strong>
                    <span style={{ color: 'var(--text-muted)', marginLeft: '12px' }}>
                      {session.timestamp ? new Date(session.timestamp).toLocaleString() : 'Recent'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '20px', fontFamily: 'JetBrains Mono, monospace' }}>
                    <span style={{ color: 'var(--cyan-primary)' }}>{session.wordsRead} words</span>
                    <span style={{ color: 'var(--amber-accent)' }}>{session.wpm} WPM</span>
                    <span style={{ color: '#1ec97e' }}>{session.comprehensionScore}% accuracy</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-dim)', fontSize: '13px', margin: 0 }}>
              No completed sessions recorded yet. Launch the Assistive Reader and complete a reading session to populate live data!
            </p>
          )}
        </div>
      </div>
    );
  }
}

export default LearnerDashboard;
