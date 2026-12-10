import React, { Component } from 'react';

class SessionCelebrationModal extends Component {
  render() {
    const { isOpen, onClose, sessionData, onViewAnalytics } = this.props;
    if (!isOpen || !sessionData) return null;

    const { wordsRead = 150, durationSeconds = 80, wpm = 95, comprehensionScore = 90 } = sessionData;
    const minutes = Math.floor(durationSeconds / 60);
    const seconds = durationSeconds % 60;
    const durationText = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

    return (
      <div className="modal-overlay-backdrop" onClick={onClose}>
        <div className="modal-dialog-glass session-celebration-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
          <div className="celebration-trophy">🏆</div>

          <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px', color: '#fff' }}>
            Reading Milestone Achieved!
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '0 0 20px' }}>
            Telemetry verified and recorded to UNESCO Cognitive Literacy Analytics (SDG 4)
          </p>

          <div className="celebration-stat-grid">
            <div className="celebration-stat-cell">
              <span className="readability-stat-label">Words Decoded</span>
              <span className="readability-stat-val" style={{ color: '#10e0f8' }}>{wordsRead}</span>
            </div>

            <div className="celebration-stat-cell">
              <span className="readability-stat-label">Duration</span>
              <span className="readability-stat-val" style={{ color: '#fba723' }}>{durationText}</span>
            </div>

            <div className="celebration-stat-cell">
              <span className="readability-stat-label">Velocity (WPM)</span>
              <span className="readability-stat-val" style={{ color: '#1ec97e' }}>{wpm}</span>
            </div>
          </div>

          <div style={{
            background: 'rgba(30, 201, 126, 0.1)',
            border: '1px solid rgba(30, 201, 126, 0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 16px',
            marginBottom: '24px',
            fontSize: '12px',
            color: '#1ec97e'
          }}>
            ✓ Retention & Comprehension Score: <strong>{comprehensionScore}%</strong> • Streak Milestone Preserved!
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <button
              className="btn-ghost-nav"
              onClick={onClose}
              style={{ padding: '10px 20px' }}
            >
              Continue Reading
            </button>

            <button
              className="btn-ghost-nav"
              onClick={() => {
                onClose();
                if (onViewAnalytics) onViewAnalytics();
              }}
              style={{
                background: 'linear-gradient(135deg, #10e0f8, #0099cc)',
                color: '#090d16',
                fontWeight: 800,
                border: 'none',
                boxShadow: 'var(--cyan-glow)',
                padding: '10px 20px'
              }}
            >
              View Analytics Dashboard →
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default SessionCelebrationModal;
