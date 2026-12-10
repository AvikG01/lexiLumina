import React, { Component } from 'react';
import { apiService } from '../services/api';

class LibraryDashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: 'catalog', // 'catalog' or 'process'
      searchQuery: '',
      selectedDifficulty: 'All',
      selectedCategory: 'All',
      articles: [],
      loadingArticles: true,

      // Custom Text NLP Processing
      customTitle: '',
      customText: '',
      customCategory: 'General Literacy',
      customDifficulty: 'Intermediate',
      analyzing: false,
      analysisResult: null,
      importingArticle: false
    };

    this.searchTimer = null;
    this.fetchArticles = this.fetchArticles.bind(this);
    this.handleSearchChange = this.handleSearchChange.bind(this);
    this.handleDifficultyChange = this.handleDifficultyChange.bind(this);
    this.handleCategoryChange = this.handleCategoryChange.bind(this);
    this.handleResetFilters = this.handleResetFilters.bind(this);
    this.handleAnalyzeText = this.handleAnalyzeText.bind(this);
    this.handleLoadProcessedArticle = this.handleLoadProcessedArticle.bind(this);
  }

  componentDidMount() {
    this.fetchArticles();
  }

  componentDidUpdate(prevProps) {
    if (!prevProps.isOpen && this.props.isOpen) {
      this.fetchArticles();
    }
  }

  fetchArticles() {
    const { searchQuery, selectedDifficulty, selectedCategory } = this.state;
    this.setState({ loadingArticles: true });

    apiService.getArticles({
      search: searchQuery,
      difficulty: selectedDifficulty,
      category: selectedCategory
    }).then((res) => {
      this.setState({
        articles: (res && res.articles) || [],
        loadingArticles: false
      });
    }).catch(() => {
      this.setState({ articles: [], loadingArticles: false });
    });
  }

  handleSearchChange(e) {
    const val = e.target.value;
    this.setState({ searchQuery: val });
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.fetchArticles();
    }, 300);
  }

  handleDifficultyChange(diff) {
    this.setState({ selectedDifficulty: diff }, () => {
      this.fetchArticles();
    });
  }

  handleCategoryChange(cat) {
    this.setState({ selectedCategory: cat }, () => {
      this.fetchArticles();
    });
  }

  handleResetFilters() {
    this.setState({
      searchQuery: '',
      selectedDifficulty: 'All',
      selectedCategory: 'All'
    }, () => {
      this.fetchArticles();
    });
  }

  handleAnalyzeText(e) {
    e.preventDefault();
    const { customText } = this.state;
    if (!customText.trim()) return;

    this.setState({ analyzing: true, analysisResult: null });

    apiService.processText(customText).then((res) => {
      this.setState({ analyzing: false });
      if (res && res.success && res.processed) {
        this.setState({ analysisResult: res.processed });
      }
    }).catch(() => {
      this.setState({ analyzing: false });
    });
  }

  handleLoadProcessedArticle() {
    const { customTitle, customText, customCategory, customDifficulty, analysisResult } = this.state;
    if (!customText.trim()) return;

    const title = customTitle.trim() || 'Custom Study Excerpt';
    this.setState({ importingArticle: true });

    const payload = {
      title,
      content: customText,
      category: customCategory,
      difficulty: customDifficulty,
      unescoTheme: 'Personalized Study & Cognitive Phonics',
      language: 'en-US'
    };

    apiService.createArticle(payload).then((res) => {
      this.setState({ importingArticle: false });
      const created = (res && res.article) || { ...payload, id: `art_${Date.now()}` };
      this.props.onSelectArticle(created);

      // If NLP recommended a speed rate, notify parent
      if (analysisResult && analysisResult.recommendedSpeedRate && this.props.onApplyRecommendedRate) {
        this.props.onApplyRecommendedRate(analysisResult.recommendedSpeedRate);
      }

      this.props.onClose();
    }).catch(() => {
      this.setState({ importingArticle: false });
    });
  }

  renderDifficultyBadge(diff) {
    const d = (diff || 'intermediate').toLowerCase();
    let badgeClass = 'badge-difficulty diff-intermediate';
    if (d.includes('easy') || d.includes('beginner')) badgeClass = 'badge-difficulty diff-easy';
    if (d.includes('hard') || d.includes('advanced')) badgeClass = 'badge-difficulty diff-advanced';
    return <span className={badgeClass}>{diff || 'Standard'}</span>;
  }

  render() {
    const { isOpen, onClose, currentArticleId, onSelectArticle } = this.props;
    const {
      activeTab,
      searchQuery,
      selectedDifficulty,
      selectedCategory,
      articles,
      loadingArticles,
      customTitle,
      customText,
      customCategory,
      customDifficulty,
      analyzing,
      analysisResult,
      importingArticle
    } = this.state;

    if (!isOpen) return null;

    const categories = ['All', 'Educational Research', 'Global Policy', 'Science & Nature'];
    const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Easy'];

    return (
      <div className="modal-overlay-backdrop" onClick={onClose}>
        <div className="modal-dialog-glass" onClick={(e) => e.stopPropagation()} style={{ width: 'min(100%, 960px)' }}>
          <button className="modal-close-corner" onClick={onClose}>✕</button>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '24px' }}>📚</span>
                <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, color: '#fff' }}>
                  UNESCO Inclusive Reading Library
                </h2>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0' }}>
                SDG 4 Curated Literature & Assistive Text Processing Engine
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className={`btn-ghost-nav ${activeTab === 'catalog' ? 'active' : ''}`}
                style={activeTab === 'catalog' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', background: 'rgba(16, 224, 248, 0.12)' } : {}}
                onClick={() => this.setState({ activeTab: 'catalog' })}
              >
                Curated Content (GET /api/articles)
              </button>

              <button
                className={`btn-ghost-nav ${activeTab === 'process' ? 'active' : ''}`}
                style={activeTab === 'process' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', background: 'rgba(16, 224, 248, 0.12)' } : {}}
                onClick={() => this.setState({ activeTab: 'process' })}
              >
                ⚡ NLP Process Text (POST /api/reader/process-text)
              </button>
            </div>
          </div>

          {activeTab === 'catalog' ? (
            <div>
              {/* Dynamic Search & Query Filter Deck */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                padding: '16px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px'
              }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="Search articles by title or keyword (e.g. UNESCO, Coral, Dyslexia)..."
                      value={searchQuery}
                      onChange={this.handleSearchChange}
                      className="gateway-input"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => { this.setState({ searchQuery: '' }, () => this.fetchArticles()); }}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-dim)',
                          cursor: 'pointer'
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Difficulty Filters */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700 }}>LEVEL:</span>
                    {difficulties.map(diff => (
                      <button
                        key={diff}
                        className={`btn-toggle-switch ${selectedDifficulty === diff ? 'active' : ''}`}
                        style={{ padding: '5px 10px', fontSize: '11px' }}
                        onClick={() => this.handleDifficultyChange(diff)}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category Filters */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700 }}>THEME:</span>
                  {categories.map(cat => (
                    <button
                      key={cat}
                      className={`btn-toggle-switch ${selectedCategory === cat ? 'active' : ''}`}
                      style={{ padding: '5px 12px', fontSize: '11px' }}
                      onClick={() => this.handleCategoryChange(cat)}
                    >
                      {cat}
                    </button>
                  ))}

                  {(searchQuery || selectedDifficulty !== 'All' || selectedCategory !== 'All') && (
                    <button
                      className="btn-ghost-nav"
                      onClick={this.handleResetFilters}
                      style={{ padding: '4px 10px', fontSize: '11px', marginLeft: 'auto', color: 'var(--rose-accent)' }}
                    >
                      Reset All Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Articles Grid or Loading Skeletons */}
              {loadingArticles ? (
                <div className="library-articles-grid">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="skeleton-card">
                      <div className="skeleton-header-row">
                        <div className="skeleton-shimmer skeleton-pill" />
                        <div className="skeleton-shimmer skeleton-pill" style={{ width: '50px' }} />
                      </div>
                      <div className="skeleton-shimmer skeleton-title" />
                      <div className="skeleton-shimmer skeleton-text-line" />
                      <div className="skeleton-shimmer skeleton-text-short" />
                    </div>
                  ))}
                </div>
              ) : articles.length === 0 ? (
                /* Polished Empty State */
                <div className="empty-state-card">
                  <div className="empty-state-icon">🔍</div>
                  <h3 className="empty-state-title">No Curated Articles Found</h3>
                  <p className="empty-state-desc">
                    We couldn't find any reading material matching query "{searchQuery}" with current filters. Try refining your keywords or clearing difficulty filters.
                  </p>
                  <button
                    className="btn-ghost-nav"
                    onClick={this.handleResetFilters}
                    style={{ background: 'rgba(16, 224, 248, 0.15)', borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)' }}
                  >
                    Clear Active Filters & Reload Catalog
                  </button>
                </div>
              ) : (
                <div className="library-articles-grid">
                  {articles.map((art) => {
                    const isSelected = art.id === currentArticleId;
                    return (
                      <div
                        key={art.id}
                        className={`article-card-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          onSelectArticle(art);
                          onClose();
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '11px', color: 'var(--cyan-primary)', fontWeight: 700 }}>
                              {art.category}
                            </span>
                            {this.renderDifficultyBadge(art.difficulty)}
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
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            margin: 0
                          }}>
                            {art.content}
                          </p>
                        </div>

                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '11px',
                          color: 'var(--text-dim)',
                          borderTop: '1px solid var(--border-subtle)',
                          paddingTop: '10px'
                        }}>
                          <span>⏱️ {art.estimatedReadingTime}</span>
                          <span style={{ color: 'var(--cyan-primary)', fontWeight: 700 }}>
                            {isSelected ? '✓ Currently Loaded' : 'Select Article →'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Tab 2: NLP Readability & Fixation Processor */
            <div>
              <div style={{
                padding: '16px',
                background: 'rgba(16, 224, 248, 0.04)',
                border: '1px solid rgba(16, 224, 248, 0.2)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px'
              }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '15px', color: 'var(--cyan-primary)' }}>
                  🧠 Cognitive Readability & Saccadic Fixation Engine
                </h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                  Paste any study material below. LexiLumina will compute Flesch readability indices, sentence-to-word ratios, optimal speech synthesis rate, and saccadic fixation bionic preview tokens.
                </p>
              </div>

              <form onSubmit={this.handleAnalyzeText} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="field-label">TITLE</label>
                    <input
                      type="text"
                      placeholder="e.g. Atmospheric Chemistry Lesson 2"
                      value={customTitle}
                      onChange={(e) => this.setState({ customTitle: e.target.value })}
                      className="gateway-input"
                    />
                  </div>

                  <div>
                    <label className="field-label">THEME</label>
                    <select
                      value={customCategory}
                      onChange={(e) => this.setState({ customCategory: e.target.value })}
                      className="gateway-input"
                    >
                      <option value="General Literacy">General Literacy</option>
                      <option value="Science & Nature">Science & Nature</option>
                      <option value="Educational Research">Educational Research</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label">DIFFICULTY</label>
                    <select
                      value={customDifficulty}
                      onChange={(e) => this.setState({ customDifficulty: e.target.value })}
                      className="gateway-input"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="field-label">TEXT CONTENT TO PROCESS</label>
                  <textarea
                    rows="6"
                    placeholder="Paste or write any text excerpt here to compute cognitive telemetry and preview bionic fixation..."
                    value={customText}
                    onChange={(e) => this.setState({ customText: e.target.value })}
                    className="gateway-input"
                    style={{ fontFamily: 'inherit', lineHeight: '1.6' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="submit"
                    disabled={analyzing || !customText.trim()}
                    className="btn-ghost-nav"
                    style={{
                      background: 'linear-gradient(135deg, #10e0f8, #0099cc)',
                      color: '#090d16',
                      fontWeight: 800,
                      border: 'none',
                      boxShadow: 'var(--cyan-glow)'
                    }}
                  >
                    {analyzing ? '⚡ Analyzing NLP Metrics (POST /api/reader/process-text)...' : '⚡ Process Text Readability & Fixation'}
                  </button>
                </div>
              </form>

              {/* Readability Scorecard Result */}
              {analysisResult && (
                <div className="readability-scorecard">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '15px', color: '#fff', fontWeight: 800 }}>
                      📊 Cognitive Readability Telemetry Analysis
                    </h4>
                    <span style={{
                      fontSize: '11px',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      background: analysisResult.readingEaseScore >= 60 ? 'rgba(30, 201, 126, 0.2)' : 'rgba(251, 167, 35, 0.2)',
                      color: analysisResult.readingEaseScore >= 60 ? '#1ec97e' : '#fba723',
                      border: '1px solid currentColor',
                      fontWeight: 700
                    }}>
                      Flesch Ease: {analysisResult.readingEaseScore} / 100
                    </span>
                  </div>

                  <div className="readability-metrics-row">
                    <div className="readability-stat-box">
                      <span className="readability-stat-label">Total Words</span>
                      <span className="readability-stat-val">{analysisResult.wordCount}</span>
                    </div>

                    <div className="readability-stat-box">
                      <span className="readability-stat-label">Sentences</span>
                      <span className="readability-stat-val">{analysisResult.sentenceCount}</span>
                    </div>

                    <div className="readability-stat-box">
                      <span className="readability-stat-label">Recommended Rate</span>
                      <span className="readability-stat-val" style={{ color: 'var(--amber-accent)' }}>
                        {analysisResult.recommendedSpeedRate}x
                      </span>
                    </div>

                    <div className="readability-stat-box">
                      <span className="readability-stat-label">Complexity</span>
                      <span className="readability-stat-val" style={{ fontSize: '15px', color: '#fff' }}>
                        {analysisResult.readingEaseScore >= 70 ? 'Accessible' : analysisResult.readingEaseScore >= 50 ? 'Moderate' : 'Advanced'}
                      </span>
                    </div>
                  </div>

                  {/* Bionic Fixation Preview */}
                  {analysisResult.bionicPreview && analysisResult.bionicPreview.length > 0 && (
                    <div>
                      <span className="field-label" style={{ marginBottom: '6px' }}>
                        SACCADIC BIONIC FIXATION PREVIEW (FIRST {analysisResult.bionicPreview.length} TOKENS)
                      </span>
                      <div className="bionic-preview-container">
                        {analysisResult.bionicPreview.map((token, idx) => (
                          <span key={idx} style={{ display: 'inline-block', margin: '0 3px' }}>
                            <strong style={{ color: 'var(--cyan-primary)' }}>{token.prefix}</strong>
                            <span>{token.suffix}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                    <button
                      type="button"
                      disabled={importingArticle}
                      onClick={this.handleLoadProcessedArticle}
                      className="btn-ghost-nav"
                      style={{
                        background: 'linear-gradient(135deg, #1ec97e, #0e854f)',
                        color: '#090d16',
                        fontWeight: 800,
                        border: 'none',
                        boxShadow: '0 0 16px rgba(30, 201, 126, 0.4)'
                      }}
                    >
                      {importingArticle ? 'Saving to Database...' : '✓ Accept & Launch in Reader'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default LibraryDashboard;
