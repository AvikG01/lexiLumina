import React, { Component } from 'react';

class HighlighterViewport extends Component {
  constructor(props) {
    super(props);
    this.state = {
      rulerY: 80,
      isMouseOver: false
    };
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.activeWordRef = null;
  }

  componentDidUpdate(prevProps) {
    if (prevProps.currentWordIndex !== this.props.currentWordIndex && this.activeWordRef) {
      // Auto-center reading ruler on active word if mouse isn't manually guiding
      if (!this.state.isMouseOver && this.props.settings.readingRuler) {
        const offsetTop = this.activeWordRef.offsetTop;
        if (offsetTop && Math.abs(offsetTop - this.state.rulerY) > 10) {
          this.setState({ rulerY: offsetTop - 4 });
        }
      }

      // Smooth scroll if needed
      if (this.props.settings.autoScroll !== false) {
        this.activeWordRef.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'nearest'
        });
      }
    }
  }

  handleMouseMove(e) {
    if (!this.props.settings.readingRuler) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    this.setState({ rulerY: Math.max(10, relativeY - 24) });
  }

  handleMouseEnter() {
    this.setState({ isMouseOver: true });
  }

  handleMouseLeave() {
    this.setState({ isMouseOver: false });
  }

  renderWord(word, globalIndex) {
    const { currentWordIndex, settings, onWordClick } = this.props;
    const isCurrent = globalIndex === currentWordIndex;
    const isPast = globalIndex < currentWordIndex && currentWordIndex >= 0;

    let classNames = 'word-token';
    if (isCurrent) classNames += ' active-spoken';
    else if (isPast) classNames += ' spoken-past';

    const wordStyle = {
      marginRight: `${settings.wordSpacing || 3}px`
    };

    // Bionic fixation rendering
    if (settings.bionicReading && word.length > 1) {
      const mid = word.length <= 3 ? 1 : Math.ceil(word.length * 0.45);
      const prefix = word.slice(0, mid);
      const suffix = word.slice(mid);

      return (
        <span
          key={`w_${globalIndex}`}
          ref={el => { if (isCurrent && el) this.activeWordRef = el; }}
          className={classNames}
          style={wordStyle}
          onClick={() => onWordClick(globalIndex)}
          title={`Click to read from "${word}"`}
        >
          <span className="bionic-lead">{prefix}</span>
          <span>{suffix}</span>
        </span>
      );
    }

    return (
      <span
        key={`w_${globalIndex}`}
        ref={el => { if (isCurrent && el) this.activeWordRef = el; }}
        className={classNames}
        style={wordStyle}
        onClick={() => onWordClick(globalIndex)}
        title={`Click to read from "${word}"`}
      >
        {word}
      </span>
    );
  }

  renderParagraphs(paragraphs) {
    let runningIndex = 0;

    return paragraphs.map((paraText, pIdx) => {
      if (!paraText.trim()) return null;
      const rawWords = paraText.split(/\s+/).filter(Boolean);

      const renderedWords = rawWords.map((word) => {
        const idx = runningIndex;
        runningIndex++;
        return this.renderWord(word, idx);
      });

      return (
        <p key={`p_${pIdx}`} className="reading-paragraph">
          {renderedWords}
        </p>
      );
    });
  }

  render() {
    const {
      article,
      settings,
      onSelectTint,
      onToggleBionic,
      onToggleRuler
    } = this.props;

    const { rulerY } = this.state;

    const overlayClass = `overlay-${settings.colorOverlay || 'none'}`;
    const paragraphs = article && article.content ? article.content.split('\n') : [];

    const viewportStyle = {
      fontFamily: settings.fontFamily === 'OpenDyslexic'
        ? "'OpenDyslexic', 'Lexend', sans-serif"
        : settings.fontFamily === 'Lexend'
        ? "'Lexend', sans-serif"
        : "'Inter', sans-serif",
      fontSize: `${settings.fontSize || 20}px`,
      lineHeight: settings.lineHeight || 1.85,
      letterSpacing: `${settings.letterSpacing || 2.0}px`,
      wordSpacing: `${settings.wordSpacing || 2.5}px`
    };

    return (
      <div className="workspace-container">
        {/* Quick Assistive Bar */}
        <div className="assistive-quick-bar lumina-glass">
          <div className="quick-bar-left">
            <span className="quick-title">🎨 Optical Tint:</span>
            <div className="tint-chip-group">
              <button
                className={`tint-chip chip-none ${settings.colorOverlay === 'none' ? 'active' : ''}`}
                onClick={() => onSelectTint('none')}
                title="Deep Obsidian (Default Dark)"
              />
              <button
                className={`tint-chip chip-cream ${settings.colorOverlay === 'cream' ? 'active' : ''}`}
                onClick={() => onSelectTint('cream')}
                title="Natural Calcite (Cream / Low Glare)"
              />
              <button
                className={`tint-chip chip-soft-blue ${settings.colorOverlay === 'soft-blue' ? 'active' : ''}`}
                onClick={() => onSelectTint('soft-blue')}
                title="Glacier Mist (Soft Blue)"
              />
              <button
                className={`tint-chip chip-rose ${settings.colorOverlay === 'rose' ? 'active' : ''}`}
                onClick={() => onSelectTint('rose')}
                title="Rose Quartz (Photophobia Relief)"
              />
              <button
                className={`tint-chip chip-sage ${settings.colorOverlay === 'sage' ? 'active' : ''}`}
                onClick={() => onSelectTint('sage')}
                title="Sage Meadow (Soft Green)"
              />
              <button
                className={`tint-chip chip-peach ${settings.colorOverlay === 'peach' ? 'active' : ''}`}
                onClick={() => onSelectTint('peach')}
                title="Solar Peach (High Warmth)"
              />
              <button
                className={`tint-chip chip-contrast ${settings.colorOverlay === 'contrast' ? 'active' : ''}`}
                onClick={() => onSelectTint('contrast')}
                title="Ultra High Contrast (Black & Amber)"
              />
            </div>
          </div>

          <div className="quick-bar-right">
            <button
              className={`btn-toggle-switch ${settings.bionicReading ? 'active' : ''}`}
              onClick={onToggleBionic}
              title="Toggle Saccadic Bionic Word Fixation"
            >
              <span>⚡</span>
              <span>Bionic Reading: {settings.bionicReading ? 'ON' : 'OFF'}</span>
            </button>

            <button
              className={`btn-toggle-switch ${settings.readingRuler ? 'active' : ''}`}
              onClick={onToggleRuler}
              title="Toggle Cybernetic Reading Ruler Spotlight"
            >
              <span>📏</span>
              <span>Reading Ruler: {settings.readingRuler ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Sensory Reading Viewport */}
        <div className={`reading-canvas-wrapper ${overlayClass}`}>
          <div className="reading-canvas-header">
            <div className="article-headline-meta">
              <span className="article-category-pill">
                {article.category || 'General Literacy'} • {article.language || 'en-US'}
              </span>
              <h1 className="article-main-title">{article.title || 'Untitled Article'}</h1>
            </div>

            <div className="article-info-tags">
              <span>⏱️ {article.estimatedReadingTime || '3 min'}</span>
              <span>🏛️ {article.unescoTheme || 'Inclusive Literacy'}</span>
            </div>
          </div>

          <div
            className="reading-content-viewport"
            style={viewportStyle}
            onMouseMove={this.handleMouseMove}
            onMouseEnter={this.handleMouseEnter}
            onMouseLeave={this.handleMouseLeave}
          >
            {settings.readingRuler && (
              <div
                className="reading-ruler"
                style={{ top: `${rulerY}px` }}
              />
            )}

            {this.renderParagraphs(paragraphs)}
          </div>
        </div>
      </div>
    );
  }
}

export default HighlighterViewport;
