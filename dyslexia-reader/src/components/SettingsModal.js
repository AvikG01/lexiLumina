import React, { Component } from 'react';

class SettingsModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ...props.settings
    };
    this.handleSave = this.handleSave.bind(this);
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.settings !== this.props.settings) {
      this.setState({ ...nextProps.settings });
    }
  }

  handleSave() {
    this.props.onSaveSettings(this.state);
    this.props.onClose();
  }

  render() {
    const { isOpen, onClose } = this.props;
    const {
      fontFamily = 'OpenDyslexic',
      fontSize = 20,
      letterSpacing = 2.0,
      lineHeight = 1.85,
      wordSpacing = 2.5,
      colorOverlay = 'none',
      bionicReading = true,
      readingRuler = true
    } = this.state;

    if (!isOpen) return null;

    return (
      <div className="modal-overlay-backdrop" onClick={onClose}>
        <div className="modal-dialog-glass" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
          <button className="modal-close-corner" onClick={onClose}>✕</button>

          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
              ⚙️ Typography & Cognitive Sensory Settings
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0' }}>
              Personalize font geometry, optical tints, and saccadic fixation guides
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Font Selection */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                PRIMARY TYPOGRAPHIC ANATOMY
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <button
                  type="button"
                  className={`btn-ghost-nav ${fontFamily === 'OpenDyslexic' ? 'active' : ''}`}
                  style={fontFamily === 'OpenDyslexic' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', fontFamily: 'OpenDyslexic' } : { fontFamily: 'OpenDyslexic' }}
                  onClick={() => this.setState({ fontFamily: 'OpenDyslexic' })}
                >
                  OpenDyslexic
                </button>
                <button
                  type="button"
                  className={`btn-ghost-nav ${fontFamily === 'Lexend' ? 'active' : ''}`}
                  style={fontFamily === 'Lexend' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', fontFamily: 'Lexend' } : { fontFamily: 'Lexend' }}
                  onClick={() => this.setState({ fontFamily: 'Lexend' })}
                >
                  Lexend
                </button>
                <button
                  type="button"
                  className={`btn-ghost-nav ${fontFamily === 'Inter' ? 'active' : ''}`}
                  style={fontFamily === 'Inter' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', fontFamily: 'Inter' } : { fontFamily: 'Inter' }}
                  onClick={() => this.setState({ fontFamily: 'Inter' })}
                >
                  Inter Clean
                </button>
              </div>
            </div>

            {/* Sizing & Kerning Sliders */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>FONT SIZE:</span>
                  <span style={{ color: 'var(--cyan-primary)', fontFamily: 'JetBrains Mono' }}>{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="32"
                  step="1"
                  value={fontSize}
                  onChange={(e) => this.setState({ fontSize: parseInt(e.target.value, 10) })}
                  className="lumina-slider"
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>LINE SPACING:</span>
                  <span style={{ color: 'var(--cyan-primary)', fontFamily: 'JetBrains Mono' }}>{lineHeight}</span>
                </div>
                <input
                  type="range"
                  min="1.4"
                  max="2.5"
                  step="0.05"
                  value={lineHeight}
                  onChange={(e) => this.setState({ lineHeight: parseFloat(e.target.value) })}
                  className="lumina-slider"
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>LETTER KERNING:</span>
                  <span style={{ color: 'var(--cyan-primary)', fontFamily: 'JetBrains Mono' }}>{letterSpacing}px</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.5"
                  value={letterSpacing}
                  onChange={(e) => this.setState({ letterSpacing: parseFloat(e.target.value) })}
                  className="lumina-slider"
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>WORD SPACING:</span>
                  <span style={{ color: 'var(--cyan-primary)', fontFamily: 'JetBrains Mono' }}>{wordSpacing}px</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="6.0"
                  step="0.5"
                  value={wordSpacing}
                  onChange={(e) => this.setState({ wordSpacing: parseFloat(e.target.value) })}
                  className="lumina-slider"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Tint Overlay Matrix */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                MEARS-IRLEN SENSORY OVERLAY FILTER
              </label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {[
                  { id: 'none', label: 'Dark Obsidian' },
                  { id: 'cream', label: 'Natural Calcite' },
                  { id: 'soft-blue', label: 'Glacier Mist' },
                  { id: 'rose', label: 'Rose Quartz' },
                  { id: 'sage', label: 'Sage Meadow' },
                  { id: 'peach', label: 'Solar Peach' },
                  { id: 'contrast', label: 'Ultra Contrast' }
                ].map(tint => (
                  <button
                    key={tint.id}
                    type="button"
                    className={`btn-toggle-switch ${colorOverlay === tint.id ? 'active' : ''}`}
                    onClick={() => this.setState({ colorOverlay: tint.id })}
                  >
                    {tint.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cognitive Toggles */}
            <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
              <button
                type="button"
                className={`btn-toggle-switch ${bionicReading ? 'active' : ''}`}
                onClick={() => this.setState({ bionicReading: !bionicReading })}
              >
                <span>⚡ Bionic Fixation: {bionicReading ? 'Enabled' : 'Disabled'}</span>
              </button>

              <button
                type="button"
                className={`btn-toggle-switch ${readingRuler ? 'active' : ''}`}
                onClick={() => this.setState({ readingRuler: !readingRuler })}
              >
                <span>📏 Cybernetic Ruler: {readingRuler ? 'Enabled' : 'Disabled'}</span>
              </button>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
              <button type="button" className="btn-ghost-nav" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-ghost-nav"
                onClick={this.handleSave}
                style={{
                  background: 'linear-gradient(135deg, #10e0f8, #0099cc)',
                  color: '#090d16',
                  fontWeight: 800,
                  border: 'none',
                  boxShadow: 'var(--cyan-glow)'
                }}
              >
                Save Preferences to Cloud
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default SettingsModal;
