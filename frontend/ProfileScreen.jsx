import React, { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { LangContext } from './index';

// Crisp line icons
const IconCamera = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);
const IconEdit = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconStage = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
const IconWeight = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 2.575L7 21h10l2.405-10.425A2 2 0 0 0 17.5 8z"/>
  </svg>
);
const IconVaccine = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m18 2 4 4"/><path d="m17 7 1-1"/><path d="M7 21 2 22l1-5L14.5 5.5l4 4z"/><path d="m14.5 5.5 4 4"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const ProfileScreen = ({ profileId, userId, onDeleted, isPremium, openPremiumModal }) => {
  const { lang, unit, setUnit } = useContext(LangContext);
  const [dog, setDog] = useState({ name:'', birthDate:'', breed:'', photo:'', weight:'', vaccines:'', nextVet:'' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    axios.get(`/api/profile?profileId=${profileId}`)
      .then(res => {
        if (res.data?.name !== undefined) {
          setDog({ name:'', birthDate:'', breed:'', photo:'', weight:'', vaccines:'', nextVet:'', ...res.data });
          if (res.data.photo) setPhotoPreview(res.data.photo);
        }
      }).catch(console.error);
  }, [profileId]);

  const handleChange = e => {
    setDog(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handlePhotoFile = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        
        // Compress to JPEG at 0.7 quality to keep payload tiny (< 20KB)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setPhotoPreview(dataUrl);
        setDog(prev => ({ ...prev, photo: dataUrl }));
        setSaved(false);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post(`/api/profile?profileId=${profileId}&userId=${userId || ''}`, dog);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch(err) { console.error(err); }
    finally { setSaving(false); }
  };

  // Live computed values
  const getMonths = () => {
    if (!dog.birthDate) return null;
    const birth = new Date(dog.birthDate);
    if(isNaN(birth)) return null;
    const m = (new Date() - birth) / (1000 * 60 * 60 * 24 * 30.4375);
    return m < 0 ? 0 : Math.floor(m);
  };
  const ageLabel = () => { 
    const m = getMonths(); if (m === null) return null; 
    if (m < 12) return lang === 'EN' ? `${m}mo` : `${m}개월`;
    return lang === 'EN' ? `${Math.floor(m/12)}y ${m%12}m` : `${Math.floor(m/12)}년 ${m%12}개월`; 
  };
  const stageLabel = () => { 
    const m = getMonths(); if (m === null) return '—'; 
    if (m < 12) return lang === 'EN' ? 'Puppy' : '퍼피';
    if (m < 84) return lang === 'EN' ? 'Adult' : '성견';
    return lang === 'EN' ? 'Senior' : '노령견';
  };

  const HEALTH_TILES = [
    { label: lang==='EN'?'Stage':'성장단계',   value: stageLabel(), Icon:IconStage    },
    { label: lang==='EN'?'Weight':'체중',      value: dog.weight ? `${dog.weight}${unit}` : '—', Icon:IconWeight   },
    { label: lang==='EN'?'Vaccines':'접종',    value: dog.vaccines || '—',  Icon:IconVaccine  },
    { label: lang==='EN'?'Next Vet':'다음진료',value: dog.nextVet || '—',   Icon:IconCalendar },
  ];

  return (
    <div className="screen-enter">

      {/* ── Hero card: avatar + name ── */}
      <div className="glass-card" style={{ textAlign:'center', padding:'28px 20px 24px' }}>
        {/* Photo upload zone */}
        <div className="photo-upload-zone" style={{ margin:'0 auto 14px' }}>
          <input type="file" accept="image/*" onChange={handlePhotoFile} ref={fileRef} />
          <div className="photo-avatar">
            {photoPreview
              ? <img src={photoPreview} alt="pet"/>
              : <IconCamera />}
          </div>
          <div className="photo-edit-badge"><IconEdit /></div>
        </div>

        <h2 style={{ fontSize:'22px', fontWeight:'700', letterSpacing:'-0.03em', color:'var(--primary)' }}>
          {dog.name || 'Your Pet'}
        </h2>
        {(dog.breed || ageLabel()) && (
          <p style={{ fontSize:'13px', color:'var(--muted)', marginTop:'5px' }}>
            {[dog.breed, ageLabel()].filter(Boolean).join(' · ')}
          </p>
        )}

        {/* Stage badge */}
        <div style={{
          display:'inline-flex', alignItems:'center', gap:'6px',
          marginTop:'12px', padding:'5px 14px',
          background:'rgba(162,123,92,0.1)', borderRadius:'20px',
        }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--accent)', animation:'pulse 2s infinite' }}/>
        </div>
      </div>

      {/* ── Premium Status / Upsell Card (always visible) ── */}
      {isPremium ? (
        <div 
          className="glass-card" 
          style={{ 
            marginTop: '16px', marginBottom: '24px',
            background: 'linear-gradient(135deg, rgba(255,215,0,0.08) 0%, rgba(253,185,49,0.12) 100%)', 
            border: '1px solid rgba(255,215,0,0.3)', textAlign: 'center', padding: '20px 16px',
            position: 'relative', overflow: 'hidden', boxShadow: '0 4px 15px rgba(255,215,0,0.1)'
          }}
        >
          <svg style={{ position: 'absolute', top: -20, right: -20, opacity: 0.05, width: 120, height: 120, transform: 'rotate(15deg)' }} viewBox="0 0 24 24" fill="currentColor">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <h3 style={{ fontSize: '15px', color: '#E5C07B', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '700', letterSpacing: '-0.02em' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            {lang === 'EN' ? 'Guardian Premium Active' : '가디언 프리미엄 활성 중'}
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text)', lineHeight: '1.5', fontWeight: '400' }}>
            {lang === 'EN' 
              ? 'You have unlimited profiles, AI insights & therapy audio.' 
              : '무제한 프로필, AI 심리 분석, 테라피 오디오를 이용 중입니다.'}
          </p>
        </div>
      ) : (
        <div 
          onClick={openPremiumModal}
          className="glass-card" 
          style={{ 
            marginTop: '16px', marginBottom: '24px', background: 'linear-gradient(135deg, rgba(26,26,26,0.8) 0%, rgba(42,42,42,0.8) 100%)', 
            border: '1px solid rgba(229,192,123,0.3)', cursor: 'pointer', textAlign: 'center', padding: '28px 20px',
            position: 'relative', overflow: 'hidden', transition: 'transform 0.2s', boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
          }}
        >
          <svg style={{ position: 'absolute', top: -20, right: -20, opacity: 0.03, width: 140, height: 140, transform: 'rotate(15deg)', color: '#E5C07B' }} viewBox="0 0 24 24" fill="currentColor">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <h3 style={{ fontSize: '16px', color: '#E5C07B', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '700', letterSpacing: '-0.02em' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            {lang === 'EN' ? 'Guardian Family Pack' : '가디언 패밀리팩'}
          </h3>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.6', fontWeight: '400', marginBottom: '16px' }}>
            {lang === 'EN' 
              ? 'One-time upgrade. Unlock up to 5 profiles, lifetime AI insights & therapy audio.' 
              : '단 한 번의 업그레이드로 5견 다견 지원, AI 분석 및 테라피 오디오 평생 이용.'}
          </p>
          
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
            <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.3)', textDecoration: 'line-through' }}>$9.99</span>
            <span style={{ fontSize: '24px', fontWeight: '700', color: '#fff', letterSpacing: '-0.03em' }}>$4.99</span>
          </div>

          <button style={{ 
            background: '#fff', color: '#000', border: 'none', 
            borderRadius: '12px', padding: '14px 24px', fontSize: '13px', fontWeight: '700', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(255,255,255,0.1)', width: '100%',
            transition: 'opacity 0.2s',
          }}
          onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
          onMouseOut={e => e.currentTarget.style.opacity = '1'}>
            {lang === 'EN' ? 'View Details' : '상세 정보 보기'}
          </button>
        </div>
      )}

      {/* ── Input form ── */}
      <p className="section-header">{lang === 'EN' ? 'Information' : '기본 정보'}</p>
      <div className="glass-card">
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'4px' }}>
          <div className="input-group">
            <span className="input-label">{lang === 'EN' ? 'Name' : '이름'}</span>
            <input className="input-field" type="text" name="name"
              value={dog.name} onChange={handleChange} placeholder={lang === 'EN' ? 'e.g. Max' : '이름을 입력하세요'} />
          </div>
          <div className="input-group">
            <span className="input-label">{lang === 'EN' ? 'Breed' : '견종'}</span>
            <input className="input-field" type="text" name="breed"
              value={dog.breed} onChange={handleChange} placeholder={lang === 'EN' ? 'e.g. Golden Retriever' : '견종을 입력하세요'} />
          </div>
          <div className="input-group">
            <span className="input-label">{lang === 'EN' ? 'Date of Birth' : '생년월일'}</span>
            <input 
              className="input-field" 
              type="date" 
              name="birthDate"
              value={dog.birthDate || ''} 
              onChange={handleChange} 
            />
          </div>
          <div className="input-group">
            <span className="input-label">{lang === 'EN' ? 'Photo URL (optional)' : '사진 (옵션)'}</span>
            <input className="input-field" type="url" name="photo"
              value={dog.photo?.startsWith('data:') ? '' : dog.photo}
              onChange={e => { setDog(prev=>({...prev,photo:e.target.value})); setPhotoPreview(e.target.value); setSaved(false); }}
              placeholder="https://..." />
          </div>
          <button type="submit" className={`premium-btn ${saved ? 'saved' : ''}`} disabled={saving}>
            {saving ? (lang==='EN'?'Saving...':'저장 중...') : 
             saved ? (lang==='EN'?'✓ Saved':'✓ 저장 완료') : 
             (lang==='EN'?'Save Profile':'프로필 저장')}
          </button>
        </form>

        {true && (
          <button 
            type="button" 
            onClick={async () => {
              if (window.confirm(lang === 'EN' ? 'Delete this profile permanently?' : '이 프로필을 영구적으로 삭제하시겠습니까?')) {
                await axios.delete(`/api/profile?profileId=${profileId}`).catch(console.error);
                if (onDeleted) onDeleted();
                else window.location.reload();
              }
            }}
            style={{
              marginTop: '16px', background: 'transparent', border: '1px solid #e74c3c',
              color: '#e74c3c', width: '100%', padding: '12px', borderRadius: '12px',
              fontSize: '14px', fontWeight: '700', cursor: 'pointer'
            }}
          >
            {lang === 'EN' ? 'Delete Profile' : '프로필 삭제'}
          </button>
        )}
      </div>

      {/* ── Health Overview ── */}
      <p className="section-header">{lang === 'EN' ? 'Health Overview' : '건강 요약'}</p>
      <div className="health-grid">
        {HEALTH_TILES.map(({ label, value, Icon }, i) => {
          const keyMap = { 'Weight': 'weight', 'Vaccines': 'vaccines', 'Next Vet': 'nextVet', '체중':'weight', '접종':'vaccines', '다음진료':'nextVet' };
          const dataKey = keyMap[label];
          const isEditable = !!dataKey;

          return (
            <div key={label} className="health-tile" style={{ animationDelay:`${i*0.06}s`, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'8px' }}>
                <span style={{ color:'var(--accent)' }}><Icon /></span>
                <p style={{ fontSize:'10px', fontWeight:'600', color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.07em', flex: 1 }}>{label}</p>
                {(label === 'Weight' || label === '체중') && (
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      const newUnit = unit === 'kg' ? 'lbs' : 'kg';
                      setUnit(newUnit);
                      if (dog.weight) {
                        const val = parseFloat(dog.weight);
                        if (!isNaN(val)) {
                          const converted = newUnit === 'lbs' ? (val * 2.20462).toFixed(1) : (val / 2.20462).toFixed(1);
                          const newDog = { ...dog, weight: converted };
                          setDog(newDog);
                          axios.post(`/api/profile?profileId=${profileId}`, newDog).catch(console.error);
                        }
                      }
                    }}
                    style={{
                      background: 'transparent', border: '1px solid var(--accent)', color: 'var(--accent)', 
                      borderRadius: '12px', fontSize: '9px', fontWeight: '700', padding: '2px 6px',
                      cursor: 'pointer', outline: 'none', transition: 'all 0.2s'
                    }}
                  >
                    {unit.toUpperCase()} ⇄
                  </button>
                )}
              </div>
              {isEditable ? (
                <input
                  type={label === 'Next Vet' || label === 'Vaccines' || label === '다음진료' || label === '접종' ? 'date' : 'text'}
                  name={dataKey}
                  value={dog[dataKey] || ''}
                  onChange={(e) => { handleChange(e); handleSubmit(e); }}
                  placeholder={label.includes('Weight') || label.includes('체중') ? (lang==='EN'?'e.g. 12':'예: 12') : 'YYYY-MM-DD'}
                  style={{
                    fontSize:'18px', fontWeight:'700', letterSpacing:'-0.03em', color:'var(--primary)',
                    background:'transparent', border:'none', outline:'none', width:'100%', padding:0, margin:0,
                    fontFamily: 'inherit'
                  }}
                />
              ) : (
                <p style={{ fontSize:'20px', fontWeight:'700', letterSpacing:'-0.03em', color:'var(--primary)' }}>{value}</p>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default ProfileScreen;