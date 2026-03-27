import React, { useState, useEffect, useRef } from 'react';

// Hardcoded Playlist
export const AUDIO_TRACKS = [
  // Free / Trial
  { id: '1',  categoryEn: 'Sleep Therapy', kr: '수면 유도', titleEn: 'LunaPaw Lullaby', titleKr: 'LunaPaw Lullaby', audioUrl: '/audio/sleep1.mp3', isPremium: false },
  
  // Premium
  { id: '2',  categoryEn: 'Sleep Therapy', kr: '수면 유도', titleEn: 'DreamyDen Drift', titleKr: 'DreamyDen Drift', audioUrl: '/audio/sleep2.mp3', isPremium: true },
  { id: '3',  categoryEn: 'Sleep Therapy', kr: '수면 유도', titleEn: 'NightNest Nap', titleKr: 'NightNest Nap', audioUrl: '/audio/sleep3.mp3', isPremium: true },
  
  { id: '4',  categoryEn: 'Anxiety Relief', kr: '불안 완화', titleEn: 'CalmPaw Cove', titleKr: 'CalmPaw Cove', audioUrl: '/audio/anxiety1.mp3', isPremium: true },
  { id: '5',  categoryEn: 'Anxiety Relief', kr: '불안 완화', titleEn: 'SafeHaven Harmony', titleKr: 'SafeHaven Harmony', audioUrl: '/audio/anxiety2.mp3', isPremium: true },
  { id: '6',  categoryEn: 'Anxiety Relief', kr: '불안 완화', titleEn: 'PeacefulPaw Passage', titleKr: 'PeacefulPaw Passage', audioUrl: '/audio/anxiety3.mp3', isPremium: true },
  
  { id: '7',  categoryEn: 'Focus & Training', kr: '집중, 학습', titleEn: 'FocusFetch Flow', titleKr: 'FocusFetch Flow', audioUrl: '/audio/focus1.mp3', isPremium: true },
  { id: '8',  categoryEn: 'Focus & Training', kr: '집중, 학습', titleEn: 'TrainTrack Tune', titleKr: 'TrainTrack Tune', audioUrl: '/audio/focus2.mp3', isPremium: true },
  { id: '9',  categoryEn: 'Focus & Training', kr: '집중, 학습', titleEn: 'SharpSit Symphony', titleKr: 'SharpSit Symphony', audioUrl: '/audio/focus3.mp3', isPremium: true },
  
  { id: '10', categoryEn: 'Healing & Recovery', kr: '힐링 회복', titleEn: 'HealHaven Hymn', titleKr: 'HealHaven Hymn', audioUrl: '/audio/healing1.mp3', isPremium: true },
  { id: '11', categoryEn: 'Healing & Recovery', kr: '힐링 회복', titleEn: 'RecoveryRomp Rhapsody', titleKr: 'RecoveryRomp Rhapsody', audioUrl: '/audio/healing2.mp3', isPremium: true },
  { id: '12', categoryEn: 'Healing & Recovery', kr: '힐링 회복', titleEn: 'MendMutt Melody', titleKr: 'MendMutt Melody', audioUrl: '/audio/healing3.mp3', isPremium: true },
  
  { id: '13', categoryEn: 'Daily Routine', kr: '일상 루틴', titleEn: 'DailyDen Dance', titleKr: 'DailyDen Dance', audioUrl: '/audio/daily1.mp3', isPremium: true },
  { id: '14', categoryEn: 'Daily Routine', kr: '일상 루틴', titleEn: 'RoutineRover Rhythm', titleKr: 'RoutineRover Rhythm', audioUrl: '/audio/daily2.mp3', isPremium: true },
  { id: '15', categoryEn: 'Daily Routine', kr: '일상 루틴', titleEn: 'HabitHound Harmony', titleKr: 'HabitHound Harmony', audioUrl: '/audio/daily3.mp3', isPremium: true },
];

export const CATEGORIES = ['Sleep Therapy', 'Anxiety Relief', 'Focus & Training', 'Healing & Recovery', 'Daily Routine'];

// Icons
const PlayIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>;
const PauseIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>;
const NextIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>;
const PrevIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>;
const LockIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>;
const ChevronDownIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>;

export default function AudioPlayerModal({ 
  isOpen, 
  onClose, 
  lang, 
  currentTrackId, 
  isPlaying, 
  playTrack, 
  togglePlay, 
  playNext, 
  playPrev,
  isPremium,
  onRequirePremium 
}) {
  const [activeTab, setActiveTab] = useState('Sleep Therapy');
  const currentTrack = AUDIO_TRACKS.find(t => t.id === currentTrackId) || AUDIO_TRACKS[0];
  
  // Swipe to close logic
  const [offsetY, setOffsetY] = useState(0);
  const touchStartY = useRef(0);

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchMove = (e) => {
    const currentY = e.touches[0].clientY;
    const diff = currentY - touchStartY.current;
    if (diff > 0) setOffsetY(diff);
  };
  const handleTouchEnd = () => {
    if (offsetY > 100) {
      onClose(); // Swipe down hard enough to close
    }
    setOffsetY(0);
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        onClick={onClose}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 9998,
          backdropFilter: 'blur(4px)', animation: 'fadeIn 0.3s ease-out'
        }}
      />
      <div 
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          margin: '0 auto', maxWidth: '480px', /* Desktop Constraint */
          background: 'var(--bg)', zIndex: 9999,
          borderTopLeftRadius: '24px', borderTopRightRadius: '24px',
          padding: '24px', boxShadow: '0 -10px 40px rgba(0,0,0,0.1)',
          transform: `translateY(${offsetY}px)`,
          transition: offsetY > 0 ? 'none' : 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          maxHeight: '90vh', overflowY: 'auto',
          display: 'flex', flexDirection: 'column'
        }}
      >
        {/* Drag Handle & Minimize Button */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px', position: 'relative' }}>
          <div style={{ width: '40px', height: '4px', background: '#ccc', borderRadius: '2px' }} />
          <button onClick={onClose} style={{ position: 'absolute', right: 0, background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>
            <ChevronDownIcon />
          </button>
        </div>

        {/* Hero Player Section */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{
            width: '100px', height: '100px', borderRadius: '50%',
            backgroundImage: `url("${currentTrack.audioUrl ? currentTrack.audioUrl.replace('.mp3', '.png') : '/audio/cover.png'}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: '0 8px 24px rgba(162, 123, 92, 0.4)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            marginBottom: '10px',
            animation: isPlaying ? 'spin 10s linear infinite' : 'none',
            position: 'relative',
            flexShrink: 0
          }}>
            {/* Center vinyl hole */}
            <div style={{ width: '20px', height: '20px', background: 'var(--bg)', borderRadius: '50%', position: 'absolute' }} />
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
            </svg>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--primary)', marginBottom: '2px' }}>
            {lang === 'EN' ? currentTrack.titleEn : currentTrack.titleKr}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--accent)', fontWeight: '600', letterSpacing: '0.05em' }}>
            {lang === 'EN' ? currentTrack.categoryEn : currentTrack.kr}
          </p>

          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '12px' }}>
            <button onClick={playPrev} style={{ background:'none', border:'none', color:'var(--primary)', cursor:'pointer' }}><PrevIcon /></button>
            <button onClick={togglePlay} style={{ 
              width:'48px', height:'48px', borderRadius:'50%', background:'var(--primary)', 
              color:'white', border:'none', cursor:'pointer', display:'flex', justifyContent:'center', alignItems:'center',
              boxShadow: '0 4px 12px rgba(63, 78, 79, 0.3)'
            }}>
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button onClick={playNext} style={{ background:'none', border:'none', color:'var(--primary)', cursor:'pointer' }}><NextIcon /></button>
          </div>
        </div>

        {/* Premium Value Proposition Banner */}
        <div style={{
          background: 'linear-gradient(90deg, rgba(162,123,92,0.1) 0%, rgba(200,165,135,0.15) 100%)',
          border: '1px solid rgba(162,123,92,0.2)',
          borderRadius: '10px', padding: '6px 12px', marginBottom: '12px',
          flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          <span style={{ fontSize: '14px' }}>✨</span>
          <p style={{ margin: 0, fontSize: '11px', color: 'var(--text)', lineHeight: '1.4', fontWeight: '500' }}>
            {lang === 'EN' ? (
              <><strong>PETORY Originals</strong> — clinically engineered acoustic therapy tracks, exclusively for your dog.</>
            ) : (
              <>PETORY가 심혈을 기울여 제작한 <strong>반려견 전용 테라피 음원</strong>입니다.</>
            )}
          </p>
        </div>

        {/* Playlist Categories */}
        <div style={{ display: 'flex', overflowX: 'auto', gap: '8px', paddingBottom: '12px', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveTab(cat)} style={{
              padding: '8px 16px', borderRadius: '20px', whiteSpace: 'nowrap', fontSize: '13px', fontWeight: '600',
              background: activeTab === cat ? 'var(--primary)' : 'rgba(0,0,0,0.03)',
              color: activeTab === cat ? 'white' : 'var(--muted)',
              border: 'none', cursor: 'pointer'
            }}>
              {lang === 'EN' ? cat : AUDIO_TRACKS.find(t=>t.categoryEn === cat)?.kr}
            </button>
          ))}
        </div>

        {/* Track List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '30px' }}>
          {AUDIO_TRACKS.filter(t => t.categoryEn === activeTab).map((track, i) => {
            const isTargetPlaying = currentTrackId === track.id && isPlaying;
            return (
              <div 
                key={track.id} 
                onClick={() => {
                  if (track.isPremium && !isPremium) {
                    onRequirePremium();
                  } else {
                    playTrack(track.id);
                  }
                }}
                style={{
                  display: 'flex', alignItems: 'center', padding: '12px 16px', borderRadius: '12px',
                  background: currentTrackId === track.id ? 'rgba(162, 123, 92, 0.1)' : 'transparent',
                  border: currentTrackId === track.id ? '1px solid rgba(162, 123, 92, 0.3)' : '1px solid transparent',
                  cursor: 'pointer', transition: 'all 0.2s ease'
                }}
              >
                <div style={{ width:'24px', fontSize:'13px', color:'var(--muted)', fontWeight:'600' }}>{String(i+1).padStart(2,'0')}</div>
                <div style={{ flex: 1, marginLeft: '12px' }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: currentTrackId === track.id ? 'var(--accent)' : 'var(--primary)' }}>
                    {lang === 'EN' ? track.titleEn : track.titleKr}
                  </p>
                </div>
                {isTargetPlaying ? (
                  <div style={{ display:'flex', gap:'3px', height:'12px', alignItems:'center' }}>
                    <div style={{ width:'3px', height:'100%', background:'var(--accent)', animation:'pulse 0.8s infinite' }}/>
                    <div style={{ width:'3px', height:'60%', background:'var(--accent)', animation:'pulse 1.2s infinite' }}/>
                    <div style={{ width:'3px', height:'80%', background:'var(--accent)', animation:'pulse 1s infinite' }}/>
                  </div>
                ) : (
                  <span style={{ color: 'var(--muted)' }}>
                    {track.isPremium && !isPremium ? <LockIcon /> : null}
                  </span>
                )}
              </div>
            )
          })}
        </div>
        
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
          @keyframes spin { 100% { transform: rotate(360deg); } }
          .photo-upload-zone::-webkit-scrollbar { display: none; }
        `}} />
      </div>
    </>
  );
}
