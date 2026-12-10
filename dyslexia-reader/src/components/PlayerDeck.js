import React, { Component } from 'react';

class PlayerDeck extends Component {
  constructor(props) {
    super(props);
    this.handleProgressClick = this.handleProgressClick.bind(this);
  }

  handleProgressClick(e) {
    const { totalWords, onSeekWord } = this.props;
    if (totalWords <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetWordIndex = Math.floor(ratio * totalWords);
    onSeekWord(targetWordIndex);
  }

  render() {
    const {
      isPlaying,
      isPaused,
      currentWordIndex,
      totalWords,
      speechRate,
      speechPitch,
      speechVoice,
      availableVoices,
      onPlay,
      onPause,
      onResume,
      onStop,
      onSkipWords,
      onChangeRate,
      onChangePitch,
      onChangeVoice,
      onCompleteSession
    } = this.props;

    const currentWord = Math.max(0, currentWordIndex + 1);
    const progressPercent = totalWords > 0
      ? Math.min(100, Math.round((currentWord / totalWords) * 100))
      : 0;

    return (
      <div className="player-deck-dock">
        {/* Scrubber & Word Telemetry Bar */}
        <div className="deck-progress-row">
          <span>PROGRESS</span>
          <div
            className="progress-track"
            onClick={this.handleProgressClick}
            title="Click to jump to point in text"
          >
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span>
            {currentWord} / {totalWords} words ({progressPercent}%)
          </span>
        </div>

        {/* Media Control Deck */}
        <div className="deck-main-controls-row">
          <div className="deck-playback-group">
            <button
              className="btn-deck-secondary"
              onClick={() => onSkipWords(-10)}
              title="Skip back 10 words"
            >
              ⏮
            </button>

            {!isPlaying ? (
              <button
                className="btn-deck-play"
                onClick={onPlay}
                title="Start Speech Synthesis"
              >
                ▶
              </button>
            ) : isPaused ? (
              <button
                className="btn-deck-play btn-deck-pause"
                onClick={onResume}
                title="Resume Reading"
              >
                ▶
              </button>
            ) : (
              <button
                className="btn-deck-play btn-deck-pause"
                onClick={onPause}
                title="Pause Reading"
              >
                ⏸
              </button>
            )}

            <button
              className="btn-deck-secondary btn-deck-stop"
              onClick={onStop}
              title="Stop & Reset Speech"
            >
              ⏹
            </button>

            <button
              className="btn-deck-secondary"
              onClick={() => onSkipWords(10)}
              title="Skip forward 10 words"
            >
              ⏭
            </button>
          </div>

          {/* Dials & Speech Customization */}
          <div className="deck-dials-group">
            <div className="dial-item">
              <span className="dial-label">Voice:</span>
              <select
                className="voice-select-dropdown"
                value={speechVoice}
                onChange={(e) => onChangeVoice(e.target.value)}
              >
                {availableVoices && availableVoices.length > 0 ? (
                  availableVoices.map((v) => (
                    <option key={v.voiceURI || v.name} value={v.lang}>
                      {v.name} ({v.lang})
                    </option>
                  ))
                ) : (
                  <option value="en-US">Default System Voice</option>
                )}
              </select>
            </div>

            <div className="dial-item">
              <span className="dial-label">Speed:</span>
              <input
                type="range"
                className="lumina-slider"
                min="0.5"
                max="2.0"
                step="0.05"
                value={speechRate}
                onChange={(e) => onChangeRate(parseFloat(e.target.value))}
                title={`Speech Rate: ${speechRate.toFixed(2)}x`}
              />
              <span className="dial-value">{speechRate.toFixed(2)}x</span>
            </div>

            <div className="dial-item">
              <span className="dial-label">Pitch:</span>
              <input
                type="range"
                className="lumina-slider"
                min="0.6"
                max="1.5"
                step="0.05"
                value={speechPitch}
                onChange={(e) => onChangePitch(parseFloat(e.target.value))}
                title={`Speech Pitch: ${speechPitch.toFixed(2)}`}
              />
              <span className="dial-value">{speechPitch.toFixed(2)}</span>
            </div>

            <button
              className="btn-ghost-nav"
              onClick={onCompleteSession}
              style={{
                borderColor: '#1ec97e',
                color: '#1ec97e',
                background: 'rgba(30, 201, 126, 0.1)'
              }}
              title="Log completed reading session to UNESCO Cognitive Analytics"
            >
              <span>✓</span>
              <span>Complete Session</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default PlayerDeck;
