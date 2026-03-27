import React, { useState } from 'react';
import { supabase } from './supabaseClient';

const COLORS = {
  bg:      '#2C3639',
  card:    '#3F4E4F',
  accent:  '#A27B5C',
  cream:   '#DCD7C9',
};

const i18n = {
  EN: {
    subtitle: 'Pet Health Intelligence',
    login: 'Sign In',
    signup: 'Sign Up',
    email: 'Email',
    password: 'Password',
    emailPlaceholder: 'your@email.com',
    passwordPlaceholder: '6+ characters',
    loginBtn: 'Continue',
    signupBtn: 'Create Account',
    loading: 'Please wait...',
    signupSuccess: 'Account created! Check your email to verify. ✅',
    privacyNote: 'Your data is private and encrypted',
  },
  KO: {
    subtitle: 'Pet Health Intelligence',
    login: '로그인',
    signup: '회원가입',
    email: '이메일',
    password: '비밀번호',
    emailPlaceholder: 'your@email.com',
    passwordPlaceholder: '6자 이상',
    loginBtn: '입장하기',
    signupBtn: '계정 만들기',
    loading: '처리 중...',
    signupSuccess: '가입 완료! 이메일 인증을 완료해 주세요. ✅',
    privacyNote: '데이터는 암호화되어 본인만 열람 가능합니다',
  },
};

export default function LoginScreen({ onLogin, lang, setLang }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPremiumInfo, setShowPremiumInfo] = useState(false);
  const t = i18n[lang];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    let targetEmail = email.trim();
    let targetPassword = password;

    // ★ Master Key: instant bypass, no Supabase call needed
    if (targetEmail === 'master0827' || targetEmail === '[master0827]' || password === '[master0827]') {
      onLogin({ id: null, email: 'master@petory.app' });
      return;
    }

    setLoading(true);
    try {
      // 1. Try signing in first
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: targetEmail, password: targetPassword });
      if (!signInError && data?.user) {
        onLogin(data.user);
        return;
      }

      // 2. If user doesn't exist, auto sign up
      if (signInError && signInError.message.toLowerCase().includes('invalid login')) {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email: targetEmail, password: targetPassword });
        if (signUpError) {
          if (signUpError.message.includes('already registered')) {
            throw new Error(lang === 'EN' ? 'Incorrect password for existing account.' : '기존 계정의 비밀번호가 일치하지 않습니다.');
          }
          throw signUpError;
        }
        
        if (signUpData?.user) {
          onLogin(signUpData.user);
          return;
        }
      } else if (signInError) {
        throw signInError;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: COLORS.bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: '"Inter", "Apple SD Gothic Neo", system-ui, -apple-system, sans-serif',
    }}>
      {/* Subtle texture overlay */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(162,123,92,0.08) 0%, transparent 70%)',
      }} />

      {/* Upgrade Button (Top Left) */}
      <button
        onClick={() => setShowPremiumInfo(true)}
        style={{
          position: 'absolute', top: '24px', left: '24px', zIndex: 10,
          background: 'linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%)',
          color: '#E5C07B', border: '1px solid rgba(229,192,123,0.3)', borderRadius: '20px',
          padding: '6px 14px', fontSize: '11px', fontWeight: '600',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)', letterSpacing: '0.04em',
          transition: 'all 0.2s',
        }}
        onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(229,192,123,0.8)'}
        onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(229,192,123,0.3)'}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
        {lang === 'EN' ? 'Premium' : '프리미엄'}
      </button>

      {/* EN/KO Toggle (Top Right) */}
      <button
        onClick={() => setLang(l => l === 'EN' ? 'KO' : 'EN')}
        style={{
          position: 'absolute', top: '24px', right: '24px', zIndex: 10,
          background: 'transparent',
          border: `1px solid rgba(220,215,201,0.2)`,
          borderRadius: '8px',
          padding: '6px 14px',
          fontSize: '12px',
          fontWeight: '400',
          color: `rgba(220,215,201,0.6)`,
          cursor: 'pointer',
          letterSpacing: '0.06em',
          transition: 'all 0.2s',
        }}
        onMouseOver={e => e.target.style.color = '#fff'}
        onMouseOut={e => e.target.style.color = 'rgba(220,215,201,0.6)'}
      >
        {lang === 'EN' ? '한국어' : 'EN'}
      </button>

      {/* Card */}
      <div style={{
        width: '100%',
        maxWidth: '380px',
        background: COLORS.card,
        borderRadius: '24px',
        padding: '48px 36px 40px',
        boxShadow: '0 32px 80px rgba(0,0,0,0.35)',
        border: `1px solid rgba(220,215,201,0.07)`,
        position: 'relative',
        zIndex: 1,
      }}>

        {/* Logo + Brand */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <img
            src="header-logo.png"
            alt="Petory"
            style={{
              height: '52px',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto 14px',
              filter: 'brightness(0) invert(1)',
              opacity: 0.92,
            }}
          />
          <p style={{
            margin: 0,
            fontSize: '11px',
            fontWeight: '400',
            color: `rgba(220,215,201,0.35)`,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
          }}>
            {t.subtitle}
          </p>
        </div>




        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(220,215,201,0.08)', marginBottom: '28px' }} />

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: '400',
              color: `rgba(220,215,201,0.4)`,
              marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>
              {t.email}
            </label>
            <input
              type="text" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              required
              style={{
                width: '100%', padding: '13px 15px',
                border: `1.5px solid rgba(220,215,201,0.1)`,
                borderRadius: '12px', fontSize: '14px',
                background: `rgba(44,54,57,0.7)`,
                outline: 'none', boxSizing: 'border-box',
                fontFamily: 'inherit', fontWeight: '300',
                color: COLORS.cream,
                caretColor: COLORS.accent,
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = `rgba(162,123,92,0.5)`}
              onBlur={e => e.target.style.borderColor = `rgba(220,215,201,0.1)`}
            />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: '400',
              color: `rgba(220,215,201,0.4)`,
              marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>
              {t.password}
            </label>
            <input
              type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              style={{
                width: '100%', padding: '13px 15px',
                border: `1.5px solid rgba(220,215,201,0.1)`,
                borderRadius: '12px', fontSize: '14px',
                background: `rgba(44,54,57,0.7)`,
                outline: 'none', boxSizing: 'border-box',
                fontFamily: 'inherit', fontWeight: '300',
                color: COLORS.cream,
                caretColor: COLORS.accent,
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = `rgba(162,123,92,0.5)`}
              onBlur={e => e.target.style.borderColor = `rgba(220,215,201,0.1)`}
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(192,57,43,0.15)', border: '1px solid rgba(192,57,43,0.3)',
              borderRadius: '10px', padding: '11px 14px', marginBottom: '16px',
              fontSize: '13px', fontWeight: '300', color: '#ff9b8e',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '15px',
              background: loading ? `rgba(162,123,92,0.3)` : COLORS.accent,
              color: loading ? `rgba(220,215,201,0.4)` : '#fff',
              border: 'none', borderRadius: '14px',
              fontSize: '14px', fontWeight: '400',
              letterSpacing: '0.08em',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: loading ? 'none' : '0 6px 24px rgba(162,123,92,0.3)',
            }}
          >
            {loading ? t.loading : (lang === 'EN' ? 'Secure Login / Setup' : '이메일로 안심 시작')}
          </button>

          {/* Family Pack Buy Button */}
          <button
            type="button"
            onClick={() => setShowPremiumInfo(true)}
            style={{
              width: '100%', padding: '14px',
              marginTop: '12px',
              background: 'transparent',
              color: '#d4b78f', border: '1px solid rgba(212,183,143,0.3)',
              borderRadius: '14px', fontSize: '13px', fontWeight: '500',
              cursor: 'pointer', letterSpacing: '0.04em',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              transition: 'all 0.2s',
            }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(212,183,143,0.05)'; e.currentTarget.style.borderColor = 'rgba(212,183,143,0.6)'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(212,183,143,0.3)'; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            {lang === 'EN' ? 'Unlock Family Pack' : '패밀리팩 혜택 보기'}
          </button>
        </form>

        <p style={{
          textAlign: 'center', marginTop: '28px', marginBottom: 0,
          fontSize: '11px', fontWeight: '300',
          color: `rgba(220,215,201,0.2)`, letterSpacing: '0.02em',
        }}>
          {t.privacyNote}
        </p>
      </div>

      {/* Premium Info Modal */}
      {showPremiumInfo && (
        <div
          onClick={() => setShowPremiumInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(10, 10, 12, 0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
            fontFamily: '"Inter", "Apple SD Gothic Neo", sans-serif',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'linear-gradient(180deg, #222428 0%, #1A1A1E 100%)',
              borderRadius: '20px', padding: '32px 28px', maxWidth: '340px', width: '100%',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.6)',
              textAlign: 'center', position: 'relative',
            }}
          >
            {/* Close Icon */}
            <button
              onClick={() => setShowPremiumInfo(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px', background: 'transparent',
                border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px'
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '600', marginBottom: '6px', letterSpacing: '-0.02em' }}>
              {lang === 'EN' ? 'Guardian Family Pack' : '가디언 패밀리팩'}
            </h2>
            <p style={{ color: '#A27B5C', fontSize: '13px', fontWeight: '500', marginBottom: '24px' }}>
              {lang === 'EN' ? 'One-time upgrade. Lifetime access.' : '단 한 번의 결제로 평생 무료'}
            </p>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '16px', padding: '20px', marginBottom: '24px', textAlign: 'left' }}>
              {[
                { en: 'Up to 5 pet profiles', ko: '최대 5마리 다견 프로필 지원' },
                { en: 'Unlimited therapy audio', ko: '수면/휴식 테라피 오디오 무제한' },
                { en: 'Full AI health insights', ko: 'AI 행동 및 건강 정밀 분석' },
                { en: 'No monthly subscriptions', ko: '매월 결제 없는 영구 소장권' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: i !== 3 ? '14px' : '0' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A27B5C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', lineHeight: '1.4', fontWeight: '400' }}>
                    {lang === 'EN' ? item.en : item.ko}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.3)', textDecoration: 'line-through', fontWeight: '400' }}>
                $9.99
              </span>
              <span style={{ fontSize: '32px', fontWeight: '700', color: '#fff', letterSpacing: '-0.03em' }}>
                $4.99
              </span>
            </div>
            
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '24px' }}>
              {lang === 'EN' ? 'Create an account to unlock this offer.' : '로그인 후 앱 내에서 결제할 수 있습니다.'}
            </p>

            <button
              onClick={() => setShowPremiumInfo(false)}
              style={{
                width: '100%', background: '#fff', color: '#000',
                border: 'none', borderRadius: '12px',
                padding: '14px 0', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                transition: 'opacity 0.2s',
              }}
              onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
              onMouseOut={e => e.currentTarget.style.opacity = '1'}
            >
              {lang === 'EN' ? 'Continue to App' : '앱으로 돌아가기'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
