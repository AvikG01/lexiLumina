import React, { Component } from 'react';
import Header from './components/Header';
import HighlighterViewport from './components/HighlighterViewport';
import PlayerDeck from './components/PlayerDeck';
import LibraryDashboard from './components/LibraryDashboard';
import AnalyticsHUD from './components/AnalyticsHUD';
import SettingsModal from './components/SettingsModal';
import SessionCelebrationModal from './components/SessionCelebrationModal';
import LoginGateway from './views/LoginGateway';
import LearnerDashboard from './views/LearnerDashboard';
import ResearcherPortal from './views/ResearcherPortal';
import ProfileEditor from './views/ProfileEditor';
import { apiService } from './services/api';
import { securityService } from './services/security';
import './App.css';

// Default fallback article
const DEFAULT_ARTICLE = {
  id: 'art_002',
  title: 'UNESCO Initiative: Global Accessible Digital Literacy for Neurodivergent Learners',
  language: 'en-US',
  category: 'Global Policy',
  difficulty: 'Beginner',
  estimatedReadingTime: '4 min',
  unescoTheme: 'SDG 4: Quality Inclusive Education for All',
  content: `Around ten to fifteen percent of global learners process written text differently due to neurodevelopmental variations such as dyslexia. UNESCO's global framework highlights assistive reading technology as an essential human right to foster equitable literacy.

When text presentation is adapted with specialized typographic anatomy—such as heavy weighted baselines, enhanced inter-letter kerning, and synchronised audio-visual highlighting—reading comprehension speeds increase by up to forty percent.

By leveraging open-source speech synthesis, adaptive phonics, and customizable color tint filters, we empower every student to overcome perceptual hurdles and discover the joy of autonomous storytelling and scientific discovery.`,
  createdAt: '2026-10-05T11:30:00.000Z',
  author: 'UNESCO Global Education Coalition'
};

class App extends Component {
  constructor(props) {
    super(props);

    this.state = {
      // Navigation & Route Guard State
      currentView: 'reader', // 'reader' | 'learner-dashboard' | 'researcher-portal' | 'profile-editor' | 'login-gateway'
      intendedView: null,
      guardAlert: '',

      // Authentication & Cryptographic State
      token: null,
      currentUser: null,
      backendStatus: 'checking',
      analytics: null,

      // Reading Library
      articles: [DEFAULT_ARTICLE],
      currentArticle: DEFAULT_ARTICLE,
      wordTokenMap: [],
      totalWords: 0,

      // Cognitive Reader Settings
      settings: {
        fontFamily: 'OpenDyslexic',
        fontSize: 20,
        letterSpacing: 2.0,
        lineHeight: 1.85,
        wordSpacing: 2.5,
        colorOverlay: 'none',
        bionicReading: true,
        speechRate: 1.0,
        speechPitch: 1.0,
        speechVoice: 'en-US',
        readingRuler: true,
        highContrast: false
      },

      // Speech Synthesis Telemetry
      isPlaying: false,
      isPaused: false,
      currentWordIndex: -1,
      availableVoices: [],
      sessionStartTime: null,

      // Modals
      isLibraryOpen: false,
      isAnalyticsOpen: false,
      isSettingsOpen: false,
      isCelebrationOpen: false,
      lastCompletedSession: null
    };

    // Speech synthesis refs
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.currentUtterance = null;
    this.speechOffsetWord = 0;

    // Bindings
    this.navigateTo = this.navigateTo.bind(this);
    this.handlePlay = this.handlePlay.bind(this);
    this.handlePause = this.handlePause.bind(this);
    this.handleResume = this.handleResume.bind(this);
    this.handleStop = this.handleStop.bind(this);
    this.handleWordClick = this.handleWordClick.bind(this);
    this.handleSeekWord = this.handleSeekWord.bind(this);
    this.handleSkipWords = this.handleSkipWords.bind(this);
    this.handleChangeRate = this.handleChangeRate.bind(this);
    this.handleChangePitch = this.handleChangePitch.bind(this);
    this.handleChangeVoice = this.handleChangeVoice.bind(this);
    this.handleSelectTint = this.handleSelectTint.bind(this);
    this.handleToggleBionic = this.handleToggleBionic.bind(this);
    this.handleToggleRuler = this.handleToggleRuler.bind(this);
    this.handleSelectArticle = this.handleSelectArticle.bind(this);
    this.handleImportCustomText = this.handleImportCustomText.bind(this);
    this.handleSaveSettings = this.handleSaveSettings.bind(this);
    this.handleLogin = this.handleLogin.bind(this);
    this.handleRegister = this.handleRegister.bind(this);
    this.handleUpdateProfile = this.handleUpdateProfile.bind(this);
    this.handleLogout = this.handleLogout.bind(this);
    this.handleCompleteSession = this.handleCompleteSession.bind(this);
    this.refreshArticles = this.refreshArticles.bind(this);
  }

  componentDidMount() {
    this.initVoices();
    this.prepareArticleTokens(this.state.currentArticle);
    this.initSecurityAndBackend();
  }

  componentWillUnmount() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  initVoices() {
    if (!this.synth) return;
    const updateVoices = () => {
      const voices = this.synth.getVoices();
      if (voices && voices.length > 0) {
        this.setState({ availableVoices: voices });
      }
    };

    updateVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = updateVoices;
    }
  }

  initSecurityAndBackend() {
    // 1. Check API health
    apiService.getHealth().then((health) => {
      this.setState({ backendStatus: health.status || 'offline' });
    });

    // 2. Fetch public articles library
    this.refreshArticles();

    // 3. Inspect persistent client storage for valid JWT
    const storedToken = securityService.getToken();
    const storedUser = securityService.getStoredUser();

    if (storedToken && securityService.isTokenValid(storedToken)) {
      // Validate token with backend GET /api/auth/me
      apiService.getMe(storedToken).then((res) => {
        if (res && res.success && res.user) {
          this.setState({
            token: storedToken,
            currentUser: res.user
          });
          this.loadUserData(storedToken);
        } else {
          // Token rejected by server, fallback to default demo
          this.autoLoginDefaultDemo();
        }
      }).catch(() => {
        this.setState({ token: storedToken, currentUser: storedUser });
      });
    } else {
      // No active token, auto-authenticate with default learner profile
      this.autoLoginDefaultDemo();
    }
  }

  autoLoginDefaultDemo() {
    apiService.login('alex@unesco-literacy.org', 'password123').then((res) => {
      if (res && res.success) {
        securityService.saveAuth(res.token, res.user);
        this.setState({
          token: res.token,
          currentUser: res.user
        });
        this.loadUserData(res.token);
      }
    }).catch(() => {});
  }

  loadUserData(token) {
    if (!token) return;
    apiService.getSettings(token).then((sRes) => {
      if (sRes && sRes.success && sRes.settings) {
        this.setState({ settings: { ...this.state.settings, ...sRes.settings } });
      }
    }).catch(() => {});

    apiService.getAnalytics(token).then((aRes) => {
      if (aRes && aRes.success) {
        this.setState({ analytics: aRes.analytics });
      }
    }).catch(() => {});
  }

  refreshArticles() {
    apiService.getArticles().then((res) => {
      if (res && res.success && res.articles && res.articles.length > 0) {
        this.setState({ articles: res.articles });
        if (!this.state.currentArticle || this.state.currentArticle.id === DEFAULT_ARTICLE.id) {
          const prefArticle = res.articles.find(a => a.id === 'art_002') || res.articles[0];
          this.handleSelectArticle(prefArticle);
        }
      }
    }).catch(() => {});
  }

  prepareArticleTokens(article) {
    if (!article || !article.content) {
      this.setState({ wordTokenMap: [], totalWords: 0, currentWordIndex: -1 });
      return;
    }

    const map = [];
    const regex = /\S+/g;
    let match;
    // eslint-disable-next-line no-cond-assign
    while ((match = regex.exec(article.content)) !== null) {
      map.push({
        index: map.length,
        word: match[0],
        start: match.index,
        end: match.index + match[0].length
      });
    }

    this.setState({
      wordTokenMap: map,
      totalWords: map.length,
      currentWordIndex: -1,
      isPlaying: false,
      isPaused: false
    });
  }

  // -----------------------------------------------------------
  // Navigation Guard Implementation
  // -----------------------------------------------------------
  navigateTo(targetView) {
    const { token, currentUser } = this.state;
    const guardCheck = securityService.checkRouteAccess(targetView, token, currentUser);

    if (!guardCheck.allowed) {
      this.setState({
        intendedView: targetView,
        guardAlert: guardCheck.reason || 'Authentication required.',
        currentView: guardCheck.redirectTo || 'login-gateway'
      });
      return;
    }

    this.setState({
      currentView: targetView,
      guardAlert: ''
    });
  }

  // -----------------------------------------------------------
  // Authentication Handlers
  // -----------------------------------------------------------
  handleLogin(email, password) {
    return apiService.login(email, password).then((res) => {
      if (res && res.success) {
        securityService.saveAuth(res.token, res.user);
        this.setState({
          token: res.token,
          currentUser: res.user,
          guardAlert: ''
        });

        this.loadUserData(res.token);

        // Navigation Redirect
        const nextView = this.state.intendedView ||
          (res.user.role === 'admin' ? 'researcher-portal' : 'learner-dashboard');

        this.setState({
          currentView: nextView,
          intendedView: null
        });
      }
      return res;
    });
  }

  handleRegister(userData) {
    return apiService.register(userData).then((res) => {
      if (res && res.success) {
        securityService.saveAuth(res.token, res.user);
        this.setState({
          token: res.token,
          currentUser: res.user,
          currentView: 'learner-dashboard',
          guardAlert: ''
        });
        this.loadUserData(res.token);
      }
      return res;
    });
  }

  handleUpdateProfile(profileData) {
    const { token } = this.state;
    return apiService.updateProfile(profileData, token).then((res) => {
      if (res && res.success && res.user) {
        securityService.saveAuth(token, res.user);
        this.setState({ currentUser: res.user });
      }
      return res;
    });
  }

  handleLogout() {
    this.handleStop();
    securityService.clearAuth();
    this.setState({
      token: null,
      currentUser: null,
      currentView: 'reader',
      intendedView: null,
      guardAlert: ''
    });
  }

  // -----------------------------------------------------------
  // Speech Synthesis Controller
  // -----------------------------------------------------------
  speakFromWordIndex(wordIndex) {
    if (!this.synth) return;

    if (this.synth.speaking || this.synth.pending) {
      if (this.synth.paused) {
        this.synth.resume();
      }
      this.synth.cancel();
    }

    const { wordTokenMap, currentArticle, settings, availableVoices } = this.state;
    const safeIndex = Math.max(0, Math.min(wordIndex, wordTokenMap.length - 1));

    if (wordTokenMap.length === 0 || safeIndex >= wordTokenMap.length) return;

    this.speechOffsetWord = safeIndex;
    const startChar = wordTokenMap[safeIndex].start;
    const remainingText = currentArticle.content.slice(startChar);

    const utterance = new SpeechSynthesisUtterance(remainingText);
    utterance.rate = settings.speechRate || 1.0;
    utterance.pitch = settings.speechPitch || 1.0;

    // Voice matching
    if (availableVoices && availableVoices.length > 0) {
      const matchedVoice = availableVoices.find(v => v.lang === settings.speechVoice) ||
                           availableVoices.find(v => v.lang.startsWith(settings.speechVoice.split('-')[0])) ||
                           availableVoices[0];
      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
      }
    } else {
      utterance.lang = settings.speechVoice || 'en-US';
    }

    utterance.onboundary = (e) => {
      // Ignore sentence boundaries to prevent desyncing
      if (e.name === 'sentence') return;

      if (e.name === 'word' || e.charIndex !== undefined) {
        const absoluteChar = startChar + e.charIndex;
        for (let i = safeIndex; i < wordTokenMap.length; i++) {
          const isLastWord = i === wordTokenMap.length - 1;
          const nextStart = isLastWord ? wordTokenMap[i].end + 10 : wordTokenMap[i + 1].start;
          if (absoluteChar >= wordTokenMap[i].start && absoluteChar < nextStart) {
            this.setState({ currentWordIndex: i });
            break;
          }
        }
      }
    };

    utterance.onend = () => {
      this.setState({
        isPlaying: false,
        isPaused: false,
        currentWordIndex: -1
      });
      this.handleCompleteSession();
    };

    utterance.onerror = () => {
      this.setState({ isPlaying: false, isPaused: false });
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);

    this.setState({
      isPlaying: true,
      isPaused: false,
      currentWordIndex: safeIndex,
      sessionStartTime: this.state.sessionStartTime || Date.now()
    });
  }

  handlePlay() {
    const startIndex = this.state.currentWordIndex >= 0 ? this.state.currentWordIndex : 0;
    this.speakFromWordIndex(startIndex);
  }

  handlePause() {
    if (this.synth && this.state.isPlaying) {
      this.synth.pause();
      this.setState({ isPaused: true });
    }
  }

  handleResume() {
    if (this.synth && this.state.isPaused) {
      this.synth.resume();
      this.setState({ isPaused: false });
    } else {
      this.handlePlay();
    }
  }

  handleStop() {
    if (this.synth) {
      this.synth.cancel();
    }
    this.setState({
      isPlaying: false,
      isPaused: false,
      currentWordIndex: -1
    });
  }

  handleWordClick(index) {
    this.speakFromWordIndex(index);
  }

  handleSeekWord(index) {
    this.speakFromWordIndex(index);
  }

  handleSkipWords(delta) {
    const nextIndex = Math.max(0, Math.min(this.state.totalWords - 1, (this.state.currentWordIndex || 0) + delta));
    this.speakFromWordIndex(nextIndex);
  }

  handleChangeRate(rate) {
    this.setState({ settings: { ...this.state.settings, speechRate: rate } }, () => {
      if (this.state.isPlaying && !this.state.isPaused) {
        this.speakFromWordIndex(this.state.currentWordIndex >= 0 ? this.state.currentWordIndex : 0);
      }
    });
  }

  handleChangePitch(pitch) {
    this.setState({ settings: { ...this.state.settings, speechPitch: pitch } });
  }

  handleChangeVoice(voiceLang) {
    this.setState({ settings: { ...this.state.settings, speechVoice: voiceLang } }, () => {
      if (this.state.isPlaying && !this.state.isPaused) {
        this.speakFromWordIndex(this.state.currentWordIndex >= 0 ? this.state.currentWordIndex : 0);
      }
    });
  }

  // -----------------------------------------------------------
  // Settings & Overlays
  // -----------------------------------------------------------
  handleSelectTint(tint) {
    const updated = { ...this.state.settings, colorOverlay: tint };
    this.setState({ settings: updated });
    if (this.state.token) {
      apiService.updateSettings(updated, this.state.token).catch(() => {});
    }
  }

  handleToggleBionic() {
    const updated = { ...this.state.settings, bionicReading: !this.state.settings.bionicReading };
    this.setState({ settings: updated });
    if (this.state.token) {
      apiService.updateSettings(updated, this.state.token).catch(() => {});
    }
  }

  handleToggleRuler() {
    const updated = { ...this.state.settings, readingRuler: !this.state.settings.readingRuler };
    this.setState({ settings: updated });
    if (this.state.token) {
      apiService.updateSettings(updated, this.state.token).catch(() => {});
    }
  }

  handleSelectArticle(article) {
    this.handleStop();
    this.setState({ currentArticle: article });
    this.prepareArticleTokens(article);
  }

  handleImportCustomText(articleData) {
    return apiService.createArticle(articleData).then((res) => {
      const newArt = (res && res.article) || { ...articleData, id: `art_${Date.now()}` };
      this.setState({
        articles: [newArt, ...this.state.articles],
        currentArticle: newArt
      });
      this.handleSelectArticle(newArt);
      return newArt;
    });
  }

  handleSaveSettings(newSettings) {
    this.setState({ settings: newSettings });
    if (this.state.token) {
      apiService.updateSettings(newSettings, this.state.token).then((res) => {
        if (res && res.success) {
          alert('Settings saved to cloud successfully!');
        }
      }).catch(() => {});
    }
  }

  handleCompleteSession() {
    const { currentUser, currentArticle, totalWords, sessionStartTime, token } = this.state;
    const durationSeconds = sessionStartTime
      ? Math.max(15, Math.round((Date.now() - sessionStartTime) / 1000))
      : 75;

    const wordsRead = totalWords || 180;
    const payload = {
      userId: currentUser ? currentUser.id : 'usr_001',
      articleId: currentArticle ? currentArticle.id : 'art_001',
      durationSeconds,
      wordsRead,
      comprehensionScore: 94
    };

    apiService.completeSession(payload, token).then((res) => {
      const recorded = (res && res.session) || payload;
      this.setState({
        lastCompletedSession: recorded,
        isCelebrationOpen: true,
        sessionStartTime: null
      });

      if (token) {
        apiService.getAnalytics(token).then((aRes) => {
          if (aRes && aRes.success) {
            this.setState({ analytics: aRes.analytics });
          }
        });
      }
    }).catch(() => {
      this.setState({
        lastCompletedSession: payload,
        isCelebrationOpen: true,
        sessionStartTime: null
      });
    });
  }

  // -----------------------------------------------------------
  // View Rendering
  // -----------------------------------------------------------
  renderMainView() {
    const {
      currentView,
      guardAlert,
      currentUser,
      token,
      analytics,
      articles,
      currentArticle,
      settings,
      currentWordIndex,
      totalWords
    } = this.state;

    switch (currentView) {
      case 'login-gateway':
        return (
          <LoginGateway
            guardAlert={guardAlert}
            onLogin={this.handleLogin}
            onRegister={this.handleRegister}
            onCancel={() => this.navigateTo('reader')}
          />
        );

      case 'learner-dashboard':
        return (
          <LearnerDashboard
            user={currentUser}
            token={token}
            analytics={analytics}
            articles={articles}
            onOpenArticleInReader={(art) => {
              this.handleSelectArticle(art);
              this.navigateTo('reader');
            }}
            onNavigateToProfile={() => this.navigateTo('profile-editor')}
            onNavigateToReader={() => this.navigateTo('reader')}
            onLogout={this.handleLogout}
          />
        );

      case 'researcher-portal':
        return (
          <ResearcherPortal
            user={currentUser}
            token={token}
            articles={articles}
            onSelectArticle={this.handleSelectArticle}
            onRefreshArticles={this.refreshArticles}
            onNavigateToReader={() => this.navigateTo('reader')}
            onNavigateToProfile={() => this.navigateTo('profile-editor')}
            onLogout={this.handleLogout}
          />
        );

      case 'profile-editor':
        return (
          <ProfileEditor
            user={currentUser}
            token={token}
            onUpdateProfile={this.handleUpdateProfile}
            onBack={() => this.navigateTo(currentUser && currentUser.role === 'admin' ? 'researcher-portal' : 'learner-dashboard')}
          />
        );

      case 'reader':
      default:
        return (
          <HighlighterViewport
            article={currentArticle}
            settings={settings}
            currentWordIndex={currentWordIndex}
            totalWords={totalWords}
            onWordClick={this.handleWordClick}
            onSelectTint={this.handleSelectTint}
            onToggleBionic={this.handleToggleBionic}
            onToggleRuler={this.handleToggleRuler}
          />
        );
    }
  }

  render() {
    const {
      currentView,
      currentUser,
      token,
      backendStatus,
      analytics,
      articles,
      currentArticle,
      settings,
      isPlaying,
      isPaused,
      currentWordIndex,
      totalWords,
      availableVoices,
      isLibraryOpen,
      isAnalyticsOpen,
      isSettingsOpen
    } = this.state;

    return (
      <div className="app-root">
        {/* Master Navigation & Header */}
        <Header
          user={currentUser}
          token={token}
          backendStatus={backendStatus}
          currentView={currentView}
          onNavigate={this.navigateTo}
          onOpenLibrary={() => this.setState({ isLibraryOpen: true })}
          onOpenAnalytics={() => this.setState({ isAnalyticsOpen: true })}
          onOpenSettings={() => this.setState({ isSettingsOpen: true })}
          onLogout={this.handleLogout}
        />

        {/* Primary View (Guarded) */}
        {this.renderMainView()}

        {/* Floating Media Player Control Deck (Shown on Reader view) */}
        {currentView === 'reader' && (
          <PlayerDeck
            isPlaying={isPlaying}
            isPaused={isPaused}
            currentWordIndex={currentWordIndex}
            totalWords={totalWords}
            speechRate={settings.speechRate || 1.0}
            speechPitch={settings.speechPitch || 1.0}
            speechVoice={settings.speechVoice || 'en-US'}
            availableVoices={availableVoices}
            onPlay={this.handlePlay}
            onPause={this.handlePause}
            onResume={this.handleResume}
            onStop={this.handleStop}
            onSeekWord={this.handleSeekWord}
            onSkipWords={this.handleSkipWords}
            onChangeRate={this.handleChangeRate}
            onChangePitch={this.handleChangePitch}
            onChangeVoice={this.handleChangeVoice}
            onCompleteSession={this.handleCompleteSession}
          />
        )}

        {/* Library Modal */}
        <LibraryDashboard
          isOpen={isLibraryOpen}
          articles={articles}
          currentArticleId={currentArticle ? currentArticle.id : null}
          onClose={() => this.setState({ isLibraryOpen: false })}
          onSelectArticle={(art) => {
            this.handleSelectArticle(art);
            this.navigateTo('reader');
          }}
          onImportCustomText={this.handleImportCustomText}
          onApplyRecommendedRate={(rate) => this.handleChangeRate(rate)}
        />

        {/* Analytics Telemetry HUD */}
        <AnalyticsHUD
          isOpen={isAnalyticsOpen}
          analytics={analytics}
          user={currentUser}
          onClose={() => this.setState({ isAnalyticsOpen: false })}
        />

        {/* Typography & Settings Modal */}
        <SettingsModal
          isOpen={isSettingsOpen}
          settings={settings}
          onClose={() => this.setState({ isSettingsOpen: false })}
          onSaveSettings={this.handleSaveSettings}
        />

        {/* Session Completion Celebration Modal */}
        <SessionCelebrationModal
          isOpen={this.state.isCelebrationOpen}
          sessionData={this.state.lastCompletedSession}
          onClose={() => this.setState({ isCelebrationOpen: false })}
          onViewAnalytics={() => this.navigateTo('learner-dashboard')}
        />
      </div>
    );
  }
}

export default App;
