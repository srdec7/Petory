import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { analyzeTimeline } from './engine/dogEngine';
import { LangContext } from './index';

// ── Crisp line-only SVG Icons (Insight header) ─────
const IconSpark = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
);

// ── Vitals Icons (crisp, 1.5px stroke — NO emoji) ──
const IconSleep = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

const IconDiet = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
    <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
    <line x1="6" y1="1" x2="6" y2="4"/>
    <line x1="10" y1="1" x2="10" y2="4"/>
    <line x1="14" y1="1" x2="14" y2="4"/>
  </svg>
);

const IconMove = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

const VITALS_META = [
  { key:'sleep',    labelEN:'Sleep',    labelKO:'수면', Icon: IconSleep },
  { key:'diet',     labelEN:'Diet',     labelKO:'식사', Icon: IconDiet  },
  { key:'activity', labelEN:'Activity', labelKO:'활동', Icon: IconMove  },
];

const AiReportScreen = ({ profileId }) => {
  const { lang } = useContext(LangContext);
  const [analyzing, setAnalyzing] = useState(true);
  const [report, setReport] = useState(null);

  useEffect(() => {
    setAnalyzing(true);
    const run = async () => {
      try {
        const [tRes, pRes] = await Promise.all([
          axios.get(`/api/timeline?profileId=${profileId}`),
          axios.get(`/api/profile?profileId=${profileId}`)
        ]);
        setTimeout(() => {
          setReport(analyzeTimeline(tRes.data, pRes.data, lang));
          setAnalyzing(false);
        }, 1000);
      } catch {
        setReport(analyzeTimeline([], {}, lang));
        setAnalyzing(false);
      }
    };
    run();
  }, [profileId, lang]);

  if (analyzing || !report) {
    return (
      <div className="analyze-loader screen-enter">
        <div className="loader-ring"/>
        <div style={{ textAlign:'center' }}>
          <p style={{ fontWeight:'600', fontSize:'15px', color:'var(--primary)', letterSpacing:'-0.01em' }}>
            {lang === 'EN' ? 'Analyzing Lifestyle' : '라이프스타일 분석 중'}
          </p>
          <p style={{ fontSize:'13px', color:'var(--muted)', marginTop:'4px' }}>
            {lang === 'EN' ? 'DogEngine is processing your data...' : 'DogEngine이 데이터를 처리하고 있습니다...'}
          </p>
        </div>
      </div>
    );
  }

  const M = report.metrics;

  return (
    <div className="screen-enter">

      {/* ── Header label ── */}
      <div style={{ display:'flex', alignItems:'center', gap:'7px', marginBottom:'14px' }}>
        <span style={{ color:'var(--accent)' }}><IconSpark /></span>
        <span className="accent-label">{lang === 'EN' ? 'Engine Insight' : '엔진 분석 요약'}</span>
      </div>

      {/* ── Black hero summary ── */}
      <div className="summary-hero">
        <h4>"{report.summary}"</h4>
        <p>{report.description}</p>
      </div>

      {/* ── Vitals (NO Emoji — line SVG only) ── */}
      <p className="section-header">{lang === 'EN' ? 'Vitals' : '바이탈'}</p>
      <div className="metric-row">
        {VITALS_META.map(({ key, labelEN, labelKO, Icon }) => {
          const m = M[key];
          return (
            <div key={key} className="metric-card">
              <div style={{ color:'var(--accent)', marginBottom:'4px', display:'flex' }}>
                <Icon />
              </div>
              <p className="metric-label">{lang === 'EN' ? labelEN : labelKO}</p>
              <p className="metric-value">{m.status}</p>
              <p className="metric-sub" style={{ color: m.color }}>{m.label}</p>
            </div>
          );
        })}
      </div>

      {/* ── Coaching cards ── */}
      <p className="section-header">{lang === 'EN' ? 'Coaching' : '코칭 및 제안'}</p>
      {report.coaching.map((c, i) => (
        <div key={i} className="coaching-item" style={{ animationDelay:`${i*0.07}s` }}>
          <div className="coaching-accent" style={{ background: c.color }} />
          <div>
            <p className="coaching-title">{c.title}</p>
            <p className="coaching-desc">{c.description}</p>
          </div>
        </div>
      ))}

    </div>
  );
};

export default AiReportScreen;
