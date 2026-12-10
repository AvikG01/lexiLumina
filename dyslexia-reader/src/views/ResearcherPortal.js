import React, { Component } from 'react';
import { securityService } from '../services/security';
import { apiService } from '../services/api';

class ResearcherPortal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isCreatingArticle: false,
      newTitle: '',
      newContent: '',
      newCategory: 'Educational Research',
      newDifficulty: 'Intermediate',
      newTheme: 'SDG 4: Inclusive & Equitable Quality Education',
      newLanguage: 'en-US',
      actionMessage: '',
      loadingAction: false
    };

    this.handleCreateArticle = this.handleCreateArticle.bind(this);
    this.handleDeleteArticle = this.handleDeleteArticle.bind(this);
  }

  handleCreateArticle(e) {
    e.preventDefault();
    const { newTitle, newContent, newCategory, newDifficulty, newTheme, newLanguage } = this.state;
    if (!newTitle.trim() || !newContent.trim()) {
      this.setState({ actionMessage: '⚠️ Title and content are required.' });
      return;
    }

    this.setState({ loadingAction: true, actionMessage: '' });
    apiService.createArticle({
      title: newTitle,
      content: newContent,
      category: newCategory,
      difficulty: newDifficulty,
      unescoTheme: newTheme,
      language: newLanguage,
      author: (this.props.user && this.props.user.name) || 'UNESCO Research Specialist'
    }).then((res) => {
      this.setState({
        loadingAction: false,
        isCreatingArticle: false,
        newTitle: '',
        newContent: '',
        actionMessage: '✓ New UNESCO article published successfully to database!'
      });
      this.props.onRefreshArticles();
    }).catch(() => {
      this.setState({ loadingAction: false, actionMessage: '❌ Failed to publish article.' });
    });
  }

  handleDeleteArticle(id, title) {
    if (!window.confirm(`Are you sure you want to delete article "${title}"?`)) return;
    this.setState({ loadingAction: true, actionMessage: '' });
    apiService.deleteArticle(id).then(() => {
      this.setState({ loadingAction: false, actionMessage: '✓ Article removed from repository.' });
      this.props.onRefreshArticles();
    }).catch(() => {
      this.setState({ loadingAction: false, actionMessage: '❌ Failed to delete article.' });
    });
  }

  render() {
    const {
      user,
      token,
      articles,
      onNavigateToReader,
      onNavigateToProfile,
      onLogout
    } = this.props;

    const {
      isCreatingArticle,
      newTitle,
      newContent,
      newCategory,
      newDifficulty,
      newTheme,
      newLanguage,
      actionMessage,
      loadingAction
    } = this.state;

    const tokenMeta = securityService.getTokenExpiryMeta(token);

    return (
      <div className="workspace-container" style={{ paddingBottom: '120px' }}>
        {/* Admin Header Card */}
        <div className="lumina-glass" style={{
          padding: '28px 32px',
          marginBottom: '24px',
          borderColor: 'rgba(251, 167, 35, 0.35)',
          boxShadow: '0 12px 40px rgba(251, 167, 35, 0.15)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <img
                src={(user && user.avatar) || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'}
                alt="Admin"
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  border: '2px solid var(--amber-accent)',
                  boxShadow: 'var(--amber-glow)'
                }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, color: '#fff' }}>
                    {(user && user.name) || 'Dr. Elena Rostova'}
                  </h1>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    background: 'rgba(251, 167, 35, 0.2)',
                    color: 'var(--amber-accent)',
                    border: '1px solid var(--amber-accent)'
                  }}>
                    UNESCO Research Scientist • Admin Clearance
                  </span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0' }}>
                  {(user && user.bio) || 'UNESCO Inclusive Education Researcher & Dyslexia Cognitive Specialist.'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                className="btn-ghost-nav"
                onClick={() => this.setState({ isCreatingArticle: !isCreatingArticle })}
                style={{ background: 'linear-gradient(135deg, #fba723, #d97706)', color: '#090d16', fontWeight: 800, border: 'none' }}
              >
                <span>{isCreatingArticle ? '✕ Close Form' : '+ Publish UNESCO Article'}</span>
              </button>

              <button className="btn-ghost-nav" onClick={onNavigateToReader}>
                <span>📖</span> Open Reader
              </button>

              <button className="btn-ghost-nav" onClick={onNavigateToProfile}>
                <span>⚙️</span> Profile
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

          {/* Security Telemetry */}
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
              <span>SECURITY LEVEL: </span>
              <span style={{ color: 'var(--amber-accent)', fontWeight: 700 }}>TIER 3 (ADMINISTRATIVE REST ACCESS)</span>
              <span style={{ margin: '0 8px' }}>•</span>
              <span>JWT LIFETIME: {tokenMeta.text}</span>
            </div>

            <div>
              <span>ISSUED TO: {(user && user.email) || 'elena@unesco-literacy.org'}</span>
              <span style={{ margin: '0 8px' }}>•</span>
              <span>ALGORITHM: HS-256</span>
            </div>
          </div>
        </div>

        {/* Action feedback message */}
        {actionMessage && (
          <div style={{
            padding: '12px 18px',
            borderRadius: 'var(--radius-sm)',
            background: actionMessage.startsWith('✓') ? 'rgba(30, 201, 126, 0.15)' : 'rgba(240, 77, 154, 0.15)',
            border: `1px solid ${actionMessage.startsWith('✓') ? '#1ec97e' : '#f04d9a'}`,
            color: '#fff',
            fontSize: '13px',
            marginBottom: '20px'
          }}>
            {actionMessage}
          </div>
        )}

        {/* Article Publication Drawer / Form */}
        {isCreatingArticle && (
          <div className="lumina-glass" style={{ padding: '24px', marginBottom: '28px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 16px', color: 'var(--amber-accent)' }}>
              📝 Publish New Peer-Reviewed UNESCO Reading Material
            </h2>

            <form onSubmit={this.handleCreateArticle} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
                <div>
                  <label className="field-label">ARTICLE TITLE</label>
                  <input
                    type="text"
                    placeholder="e.g. Cognitive Neurodiversity and Syllable Recognition"
                    value={newTitle}
                    onChange={(e) => this.setState({ newTitle: e.target.value })}
                    className="gateway-input"
                    required
                  />
                </div>

                <div>
                  <label className="field-label">CATEGORY</label>
                  <select
                    value={newCategory}
                    onChange={(e) => this.setState({ newCategory: e.target.value })}
                    className="gateway-input"
                  >
                    <option value="Educational Research">Educational Research</option>
                    <option value="Global Policy">Global Policy</option>
                    <option value="Science & Nature">Science & Nature</option>
                    <option value="Cognitive Development">Cognitive Development</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                <div>
                  <label className="field-label">DIFFICULTY</label>
                  <select
                    value={newDifficulty}
                    onChange={(e) => this.setState({ newDifficulty: e.target.value })}
                    className="gateway-input"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">LANGUAGE</label>
                  <select
                    value={newLanguage}
                    onChange={(e) => this.setState({ newLanguage: e.target.value })}
                    className="gateway-input"
                  >
                    <option value="en-US">English (en-US)</option>
                    <option value="nl-NL">Dutch (nl-NL)</option>
                    <option value="fr-FR">French (fr-FR)</option>
                    <option value="es-ES">Spanish (es-ES)</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">UNESCO THEME</label>
                  <input
                    type="text"
                    value={newTheme}
                    onChange={(e) => this.setState({ newTheme: e.target.value })}
                    className="gateway-input"
                  />
                </div>
              </div>

              <div>
                <label className="field-label">READING TEXT CONTENT</label>
                <textarea
                  rows="6"
                  placeholder="Enter full text content for dyslexic reader..."
                  value={newContent}
                  onChange={(e) => this.setState({ newContent: e.target.value })}
                  className="gateway-input"
                  style={{ fontFamily: 'inherit', lineHeight: '1.6' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-ghost-nav"
                  onClick={() => this.setState({ isCreatingArticle: false })}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loadingAction}
                  className="btn-ghost-nav"
                  style={{ background: 'linear-gradient(135deg, #fba723, #d97706)', color: '#090d16', fontWeight: 800, border: 'none' }}
                >
                  {loadingAction ? 'Publishing...' : 'Save to Cloud DB'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Global Cohort Research Analytics */}
        <h2 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 16px', color: 'var(--text-main)' }}>
          🔬 Global UNESCO Cohort Research Analytics (SDG 4)
        </h2>
        <div className="analytics-hero-grid" style={{ margin: '0 0 28px' }}>
          <div className="stat-metric-card amber">
            <span className="stat-metric-label">Research Cohort Size</span>
            <span className="stat-metric-value" style={{ color: '#fba723' }}>148</span>
            <span className="stat-metric-detail" style={{ color: '#fba723' }}>Active Neurodivergent Learners</span>
          </div>

          <div className="stat-metric-card emerald">
            <span className="stat-metric-label">Average Fluency Gain</span>
            <span className="stat-metric-value" style={{ color: '#1ec97e' }}>+38.4%</span>
            <span className="stat-metric-detail" style={{ color: '#1ec97e' }}>With OpenDyslexic & Audio Sync</span>
          </div>

          <div className="stat-metric-card">
            <span className="stat-metric-label">Irlen Overlay Distribution</span>
            <span className="stat-metric-value" style={{ fontSize: '20px', lineHeight: '1.4' }}>
              Calcite 42% • Glacier 28%
            </span>
            <span className="stat-metric-detail">Visual Glare Reduction Index</span>
          </div>

          <div className="stat-metric-card rose">
            <span className="stat-metric-label">Articles in Repository</span>
            <span className="stat-metric-value" style={{ color: '#f04d9a' }}>
              {(articles || []).length}
            </span>
            <span className="stat-metric-detail" style={{ color: '#f04d9a' }}>Curated UNESCO Reading Modules</span>
          </div>
        </div>

        {/* Article Repository Management Table */}
        <div className="lumina-glass" style={{ padding: '24px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              📚 Master Article Repository (Live Database Sync)
            </h2>
            <span style={{ fontSize: '12px', color: 'var(--text-dim)', fontFamily: 'JetBrains Mono' }}>
              backend/data/db.json
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(articles || []).map((art) => (
              <div
                key={art.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  gap: '16px'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '15px', color: '#fff' }}>{art.title}</strong>
                    <span className="badge-difficulty diff-intermediate">{art.difficulty}</span>
                    <span style={{ fontSize: '11px', color: 'var(--cyan-primary)' }}>{art.category}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                    Author: {art.author || 'UNESCO'} • Language: {art.language} • Est: {art.estimatedReadingTime}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn-ghost-nav"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                    onClick={() => {
                      this.props.onSelectArticle(art);
                      this.props.onNavigateToReader();
                    }}
                  >
                    Open in Reader
                  </button>

                  <button
                    className="btn-ghost-nav"
                    style={{ padding: '6px 12px', fontSize: '12px', borderColor: 'rgba(240, 77, 154, 0.4)', color: '#f04d9a' }}
                    onClick={() => this.handleDeleteArticle(art.id, art.title)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Registered Learner Cohort Directory */}
        <div className="lumina-glass" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 16px', color: 'var(--text-main)' }}>
            👥 Registered Learner Cohort
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
                  alt="Alex"
                  style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                />
                <div>
                  <strong style={{ fontSize: '14px', color: '#fff' }}>Alex Mercer</strong>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--cyan-primary)' }}>
                    alex@unesco-literacy.org
                  </span>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 8px' }}>
                Young adult reader improving comprehension and speed with dyslexic assistive tools.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-dim)' }}>
                <span>Level: Intermediate</span>
                <span>Role: Learner</span>
              </div>
            </div>

            <div style={{
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-subtle)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Elena"
                  alt="Elena"
                  style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                />
                <div>
                  <strong style={{ fontSize: '14px', color: '#fff' }}>Dr. Elena Rostova</strong>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--amber-accent)' }}>
                    elena@unesco-literacy.org
                  </span>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 8px' }}>
                UNESCO Inclusive Education Researcher & Dyslexia Cognitive Specialist.
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-dim)' }}>
                <span>Level: Advanced</span>
                <span>Role: Admin / Specialist</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ResearcherPortal;
