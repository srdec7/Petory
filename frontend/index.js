import React, { useState, useEffect, createContext } from 'react';
import { createRoot } from 'react-dom/client';
import ProfileScreen from './ProfileScreen';
import TimelineScreen from './TimelineScreen';
import AiReportScreen from './AiReportScreen';
import LoginScreen from './LoginScreen';
import PremiumModal from './PremiumModal';
import { supabase } from './supabaseClient';

// ─── Global App Context (Lang & Unit) ───────────────
export const LangContext = createContext();
export const UserContext = createContext();

// ─── SF-style Nav Icons (crisp, 1.5px stroke) ─────────────────
const IconProfile = ({ active }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? "2" : "1.5"} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
import AudioPlayerModal, { AUDIO_TRACKS } from './AudioPlayerModal';

const IconActivity = ({ active }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? "2" : "1.5"} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

const IconInsight = ({ active }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? "2" : "1.5"} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 20h20"/>
    <path d="M5 20V10l7-7 7 7v10"/>
    <path d="M9 20v-5h6v5"/>
  </svg>
);

// ─── Sound Bar Visualizer (Premium Audio) ──────────────────
const MusicBar = ({ playing, onClick }) => (
  <button className={`music-bar ${playing ? 'playing' : 'paused'}`} onClick={onClick}>
    <div className="music-bar-viz">
      {[0.1, 0.4, 0.2, 0.6, 0.3].map((delay, i) => (
        <div key={i} className="bar" style={{ '--delay': `${delay}s` }} />
      ))}
    </div>
  </button>
);

// ─── Root Wrapper: handles auth state ──────────────
const Root = () => {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [lang, setLang] = useState('KO');
  const [unit, setUnit] = useState('kg');
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Check ?premium=success
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('premium') === 'success') {
      setIsPremium(true);
      window.history.replaceState({}, document.title, window.location.pathname);
      alert('Family Pack Unlocked! 프리미엄 무제한 패밀리팩 결제가 완료되었습니다! 🎉');
    }
  }, []);

  // Fetch Premium Status
  useEffect(() => {
    if (user?.email === 'master@petory.app') {
      setIsPremium(true);
      return;
    }
    if (user) {
      fetch(`/api/premium-status?userId=${user.id}`)
        .then(res => res.json())
        .then(data => setIsPremium(data.isPremium))
        .catch(console.error);
    }
  }, [user]);

  // Premium Audio Hub State
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState(AUDIO_TRACKS[0].id);
  const audioRef = React.useRef(null);

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(console.error);
    } else if (audioRef.current && !isPlaying) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackId]);

  const toggleMusic = () => {
    setIsPlayerOpen(true);
  };

  const playTrack = (id) => {
    setCurrentTrackId(id);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    const idx = AUDIO_TRACKS.findIndex(t => t.id === currentTrackId);
    let nextTrack = AUDIO_TRACKS[(idx + 1) % AUDIO_TRACKS.length];
    if (nextTrack.isPremium && !isPremium) {
      setShowPremiumModal(true); return;
    }
    setCurrentTrackId(nextTrack.id);
    setIsPlaying(true);
  };

  const playPrev = () => {
    const idx = AUDIO_TRACKS.findIndex(t => t.id === currentTrackId);
    let prevTrack = AUDIO_TRACKS[(idx - 1 + AUDIO_TRACKS.length) % AUDIO_TRACKS.length];
    if (prevTrack.isPremium && !isPremium) {
      setShowPremiumModal(true); return;
    }
    setCurrentTrackId(prevTrack.id);
    setIsPlaying(true);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
      setAuthChecked(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <LangContext.Provider value={{ lang, setLang, unit, setUnit }}>
      <audio 
        ref={audioRef} 
        src={AUDIO_TRACKS.find(t=>t.id===currentTrackId)?.audioUrl || 'bg-music.mp3'} 
        loop
        onEnded={playNext}
      />
      <MusicBar playing={isPlaying} onClick={toggleMusic} />
      
      <AudioPlayerModal 
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
        lang={lang}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        playTrack={playTrack}
        togglePlay={togglePlay}
        playNext={playNext}
        playPrev={playPrev}
        isPremium={isPremium}
        onRequirePremium={() => { setIsPlayerOpen(false); setShowPremiumModal(true); }}
      />

      {showPremiumModal && <PremiumModal user={user} onClose={() => setShowPremiumModal(false)} />}
      
      {!authChecked ? (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontSize:'14px', color:'#aaa' }}>Loading...</div>
      ) : !user ? (
        <LoginScreen onLogin={setUser} lang={lang} setLang={setLang} />
      ) : (
        <App user={user} onLogout={() => supabase.auth.signOut()} isPremium={isPremium} openPremiumModal={() => setShowPremiumModal(true)} />
      )}
    </LangContext.Provider>
  );
};

const App = ({ user, onLogout, isPremium, openPremiumModal }) => {
  const [tab, setTab] = useState('profile');
  const [profileId, setProfileId] = useState('default');
  const { lang, setLang, unit, setUnit } = React.useContext(LangContext);
  const [profiles, setProfiles] = useState([]);

  const fetchProfiles = () => {
    const uidParam = user?.id ? `?userId=${user.id}` : '';
    fetch(`/api/profiles${uidParam}`).then(res=>res.json()).then(data => {
      setProfiles(data);
    }).catch(console.error);
  };

  useEffect(() => { fetchProfiles(); }, [tab, user]);

  const handleProfileSwitch = async (e) => {
    const val = e.target.value;
    if (val === 'ADD_NEW') {
      if (!isPremium && profiles.length >= 2) {
        openPremiumModal();
        return;
      }
      const pName = window.prompt(lang === 'EN' ? 'Enter new pet name:' : '새 반려견의 이름을 입력하세요:');
      if (pName && pName.trim()) {
        const newId = 'pet_' + Date.now();
        const uidPart = user?.id ? `&userId=${user.id}` : '';
        await fetch(`/api/profile?profileId=${newId}${uidPart}`, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ name: pName.trim() })
        });
        fetchProfiles();
        setProfileId(newId);
        setTab('profile');
      }
    } else {
      setProfileId(val);
    }
  };

  const NAV = [
    { id: 'profile',  label: lang === 'EN' ? 'Profile' : '프로필',    Icon: IconProfile  },
    { id: 'timeline', label: lang === 'EN' ? 'Activity' : '활동',      Icon: IconActivity },
    { id: 'report',   label: lang === 'EN' ? 'Insight' : '인사이트',  Icon: IconInsight  },
  ];

  return (
    <>
      {/* ── Header ── */}
      <div className="app-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
            <img src="header-logo.png" alt="Guardian" style={{ height: '48px', objectFit: 'contain', display: 'block', alignSelf: 'flex-start' }} />
            <p className="app-subtitle" style={{ marginTop: '4px', textAlign: 'right', alignSelf: 'flex-end' }}>Pet Health Intelligence</p>
          </div>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'8px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
              {!isPremium && (
                <button 
                  onClick={openPremiumModal}
                  style={{
                    background: 'linear-gradient(135deg, #FFD700 0%, #FDB931 100%)',
                    color: '#000', border: 'none', borderRadius: '20px', padding: '4px 10px',
                    fontSize: '11px', fontWeight: '800', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', gap: '4px', boxShadow: '0 2px 8px rgba(255, 215, 0, 0.4)',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <span style={{ fontSize: '13px' }}>👑</span> {lang === 'EN' ? 'Upgrade' : '프리미엄'}
                </button>
              )}
              <button onClick={onLogout} title="Logout" style={{ background:'none', border:'none', padding:0, cursor:'pointer', fontSize:'11px', color:'#A27B5C', fontWeight:'600', textDecoration:'underline' }}>
                {lang === 'EN' ? 'Log Out' : '로그아웃'}
              </button>
            </div>
            
            {/* ── Animated Saju-style EN/KO Toggle ── */}
            <div className={`lang-toggle-wrapper ${lang === 'KO' ? 'is-ko' : ''}`} onClick={() => setLang(prev => prev === 'EN' ? 'KO' : 'EN')}>
              <div className="lang-toggle-slider"></div>
              <button className={`lang-toggle-btn ${lang === 'EN' ? 'active' : ''}`}>EN</button>
              <button className={`lang-toggle-btn ${lang === 'KO' ? 'active' : ''}`}>KO</button>
            </div>
          </div>
        </div>

        <div className="profile-selector">
          <span className="profile-select-label">{lang === 'EN' ? 'Active Profile' : '활성 프로필'}</span>
          <select
            className="profile-select-input"
            value={profileId}
            onChange={handleProfileSwitch}
            style={{ fontWeight: '700', color: 'var(--primary)', letterSpacing: '0.02em',   cursor: 'pointer' }}
          >
            {profiles.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
            <option value="ADD_NEW" style={{ color: 'var(--accent)' }}>➕ {lang === 'EN' ? 'Add New Pet' : '새 반려견 추가'}</option>
          </select>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '20px 16px 110px' }}>
        {tab === 'profile'  && <ProfileScreen  key={profileId} profileId={profileId} userId={user?.id} onDeleted={() => { setProfileId('default'); fetchProfiles(); }} isPremium={isPremium} openPremiumModal={openPremiumModal} />}
        {tab === 'timeline' && <TimelineScreen key={profileId} profileId={profileId} userId={user?.id} />}
        {tab === 'report'   && <AiReportScreen key={profileId} profileId={profileId} userId={user?.id} />}
      </div>

      {/* ── Bottom Navigation ── */}
      <nav className="bottom-nav">
        {NAV.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`nav-item ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <div className="nav-icon">
               <Icon active={tab === id} />
            </div>
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<Root />);