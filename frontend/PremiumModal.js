import React, { useContext, useState } from 'react';
import { LangContext } from './index';
import ReportSampleModal from './ReportSampleModal';

const PremiumModal = ({ onClose, user }) => {
  const { lang } = useContext(LangContext);
  const [loading, setLoading] = useState(false);
  const [showSample, setShowSample] = useState(false);

  const handleStripeCheckout = async () => {
    setLoading(true);
    try {
      const userId = user?.id || `anon_${Date.now()}`;
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, returnUrl: window.location.origin }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(lang === 'EN' ? 'Failed to connect to Stripe' : '결제 창 연결 실패');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(44,54,57,0.85)', backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      padding: '24px'
    }}>
      <div style={{
        background: '#3F4E4F', borderRadius: '24px', padding: '40px 32px',
        width: '100%', maxWidth: '380px',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        border: '1px solid rgba(220,215,201,0.1)',
        textAlign: 'center', position: 'relative'
      }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: '20px', right: '20px',
          background: 'rgba(220,215,201,0.1)', border: 'none', color: '#DCD7C9',
          width: '32px', height: '32px', borderRadius: '16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px', cursor: 'pointer', transition: 'background 0.2s'
        }} onMouseOver={e=>e.target.style.background='rgba(220,215,201,0.2)'} onMouseOut={e=>e.target.style.background='rgba(220,215,201,0.1)'}>
          &times;
        </button>
        
        <h2 style={{ margin: '0 0 16px', fontSize: '24px', fontWeight: '500', color: '#DCD7C9', letterSpacing: '0.02em' }}>
          {lang === 'EN' ? 'Family Pack' : '무제한 패밀리 팩'}
        </h2>
        
        <p style={{ margin: '0 0 32px', fontSize: '15px', fontWeight: '300', color: 'rgba(220,215,201,0.6)', lineHeight: 1.5 }}>
          {lang === 'EN' 
            ? 'Unlock unlimited pet profiles and premium ambient therapy music forever for a one-time fee.' 
            : '단 한 번의 결제로 우리 집 반려견 프로필 무제한 추가 기능과 힐링 브레인 테라피 배경음악 기능을 영구 소장하세요.'}
        </p>

        <div style={{ marginBottom: '32px', textAlign: 'left', background: 'rgba(44,54,57,0.5)', padding: '20px', borderRadius: '16px' }}>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', color: '#DCD7C9', fontSize: '14px', fontWeight: '300', lineHeight: 2.2 }}>
            <li style={{ display:'flex', alignItems:'center', marginBottom:'8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DCD7C9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:'12px'}}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              {lang === 'EN' ? 'Unlimited Dog Profiles' : '반려견 프로필 개수 영구 무제한'}
            </li>
            <li style={{ display:'flex', alignItems:'center', marginBottom:'8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DCD7C9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:'12px'}}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
              {lang === 'EN' ? 'Premium Therapy Audio' : '프리미엄 테라피 오디오 해제'}
            </li>
            <li style={{ display:'flex', alignItems:'center', marginBottom:'8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DCD7C9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:'12px'}}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              <span style={{flex:1}}>{lang === 'EN' ? 'VIP Veterinary Health Report' : 'VIP 수의학 건강 리포트 내보내기'}</span>
              <button 
                onClick={() => setShowSample(true)}
                style={{
                  background:'rgba(162,123,92,0.15)', border:'1px solid rgba(162,123,92,0.4)', borderRadius:'6px',
                  color:'#A27B5C', fontSize:'11px', padding:'3px 10px', cursor:'pointer', fontWeight:'500', transition:'all 0.2s'
                }}>
                {lang === 'EN' ? 'Sample' : '샘플 보기'}
              </button>
            </li>
            <li style={{ display:'flex', alignItems:'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DCD7C9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:'12px'}}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              {lang === 'EN' ? 'One-time Payment for Life' : '추가 비용 없는 1회성 결제'}
            </li>
          </ul>
        </div>

        <button 
          onClick={handleStripeCheckout} 
          disabled={loading}
          style={{
            width: '100%', padding: '16px', borderRadius: '14px', border: 'none',
            background: loading ? 'rgba(162,123,92,0.5)' : '#A27B5C',
            color: '#fff', fontSize: '16px', fontWeight: '400', letterSpacing: '0.05em',
            cursor: loading ? 'wait' : 'pointer', transition: 'all 0.2s',
            boxShadow: loading ? 'none' : '0 8px 24px rgba(162,123,92,0.3)',
        }}>
          {loading ? (lang === 'EN' ? 'Connecting Securely...' : '보안 결제 연결 중...') : (lang === 'EN' ? 'Unlock for $4.99' : '$4.99 영구 소장권 결제')}
        </button>
      </div>

      {showSample && <ReportSampleModal onClose={() => setShowSample(false)} />}
    </div>
  );
};

export default PremiumModal;
