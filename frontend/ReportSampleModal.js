import React, { useContext } from 'react';
import { LangContext } from './index';

// Minimalist Line SVGs
const IconScore = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>;
const IconDiet = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>;
const IconSleep = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;
const IconActivity = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
const IconAlert = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

const ReportSampleModal = ({ onClose }) => {
  const { lang } = useContext(LangContext);

  const t = {
    EN: {
      title: 'VIP Veterinary Health Report',
      desc: 'Based on 30-day continuous AI tracking',
      petName: 'Max (Golden Retriever, 3 yrs)',
      reportId: 'Report ID: #DG-84192 / Sep 2026',
      scoreLabel: 'Overall Wellness Score',
      scoreText: 'Excellent',
      catDiet: 'Diet & Digestion',
      catDietDesc: 'Perfect regularity. Weekend treat ratio is strictly optimal.',
      catSleep: 'Rest & Recovery',
      catSleepDesc: 'Night-time disruption increased by 15% (Observation needed).',
      catActivity: 'Activity & Vitals',
      catActivityDesc: 'Overall volume is sufficient, but high-intensity running is low.',
      benchmarkTitle: 'Breed Average Benchmark',
      benchmarkDesc: 'Golden Retrievers (Age 3) average 48 hours of walking/mo. Max is at 42 hours.',
      alertTitle: 'Attention Needed',
      alertDesc: 'Water intake tracking is missing for 3 consecutive days. Conscious hydration is required to prevent cystitis.',
      footerInfo: 'Electronically prepared for clinical veterinary review.',
      close: 'Close VIP Sample'
    },
    KO: {
      title: 'VIP 수의학 건강 리포트',
      desc: '과거 30일간의 타임라인 데이터 분류 및 AI 전문 분석',
      petName: '맥스 (골든 리트리버, 3세)',
      reportId: '문서 번호: #VIP-84192 / 2026.09 (제출용)',
      scoreLabel: '종합 웰니스 점수',
      scoreText: '상위 8% (매우 우수)',
      catDiet: '식단 및 소화 질환',
      catDietDesc: '완벽한 규칙성을 보이고 있습니다. 지난 주말의 간식 비율도 적당합니다.',
      catSleep: '수면 및 스트레스 회복',
      catSleepDesc: '야간 수면 중 뒤척임 횟수가 전월 대비 15% 증가했습니다. 관찰 요망.',
      catActivity: '활동 밀도 및 심혈관',
      catActivityDesc: '총 활동 시간은 충분하나 고강도 뜀박질 비율이 낮아 체력 제한이 예상됩니다.',
      benchmarkTitle: '동일 품종 평균 대비 지표',
      benchmarkDesc: '동일 연령대 골든 리트리버 평균 산책(48시간) 대비 12% 부족함 (맥스: 42시간)',
      alertTitle: '주의 및 경고 시그널',
      alertDesc: '최근 3일 연속으로 수분 섭취(Water) 기록이 비어있습니다. 방광염 예방을 위해 의식적인 급수가 필요합니다.',
      footerInfo: '담당 수의사 제출을 위해 전자 서명된 인공지능 분석 문서입니다.',
      close: 'VIP 샘플 닫기'
    }
  }[lang];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(44,54,57,0.92)', backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      padding: '24px'
    }}>
      <div style={{
        background: '#FAF9F6', 
        borderRadius: '16px', padding: '32px 28px',
        width: '100%', maxWidth: '440px', maxHeight: '85vh', overflowY: 'auto',
        boxShadow: '0 40px 100px rgba(0,0,0,0.8)',
        position: 'relative',
        color: '#2C3639'
      }}>
        {/* Header */}
        <div style={{ paddingBottom: '20px', marginBottom: '24px', borderBottom: '1px solid rgba(162,123,92,0.3)', textAlign:'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', letterSpacing: '-0.02em', color: '#2C3639' }}>{t.title}</h2>
          <p style={{ margin: '6px 0 0', fontSize: '11px', color: '#A27B5C', fontWeight: '600', letterSpacing: '0.05em' }}>{t.desc}</p>
        </div>

        {/* Pet Info & Score */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <p style={{ margin: 0, fontSize: '16px', fontWeight: '700' }}>{t.petName}</p>
            <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#888', letterSpacing: '0.02em' }}>{t.reportId}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:'6px', color:'#A27B5C' }}>
              <IconScore />
              <span style={{ fontSize:'24px', fontWeight:'800', lineHeight: 1 }}>92</span>
              <span style={{ fontSize:'14px', fontWeight:'600' }}>/ 100</span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#3F4E4F', fontWeight: '600' }}>{t.scoreText}</p>
          </div>
        </div>

        {/* Categorized Insights */}
        <div style={{ display:'flex', flexDirection:'column', gap:'16px', marginBottom:'28px' }}>
          
          <div style={{ display:'flex', gap:'14px', alignItems:'flex-start' }}>
            <div style={{ background:'rgba(44,54,57,0.06)', padding:'8px', borderRadius:'8px', color:'#3F4E4F' }}><IconDiet /></div>
            <div>
              <h4 style={{ margin:'0 0 4px', fontSize:'14px', fontWeight:'700', color:'#2C3639' }}>{t.catDiet}</h4>
              <p style={{ margin:0, fontSize:'13px', lineHeight:1.5, color:'#555' }}>{t.catDietDesc}</p>
            </div>
          </div>
          
          <div style={{ display:'flex', gap:'14px', alignItems:'flex-start' }}>
            <div style={{ background:'rgba(44,54,57,0.06)', padding:'8px', borderRadius:'8px', color:'#3F4E4F' }}><IconSleep /></div>
            <div>
              <h4 style={{ margin:'0 0 4px', fontSize:'14px', fontWeight:'700', color:'#2C3639' }}>{t.catSleep}</h4>
              <p style={{ margin:0, fontSize:'13px', lineHeight:1.5, color:'#555' }}>{t.catSleepDesc}</p>
            </div>
          </div>

          <div style={{ display:'flex', gap:'14px', alignItems:'flex-start' }}>
            <div style={{ background:'rgba(44,54,57,0.06)', padding:'8px', borderRadius:'8px', color:'#3F4E4F' }}><IconActivity /></div>
            <div>
              <h4 style={{ margin:'0 0 4px', fontSize:'14px', fontWeight:'700', color:'#2C3639' }}>{t.catActivity}</h4>
              <p style={{ margin:0, fontSize:'13px', lineHeight:1.5, color:'#555' }}>{t.catActivityDesc}</p>
            </div>
          </div>

        </div>

        {/* Benchmarks */}
        <div style={{ border: '1px solid rgba(162,123,92,0.3)', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: '700', color:'#A27B5C' }}>{t.benchmarkTitle}</h3>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: '#3F4E4F' }}>{t.benchmarkDesc}</p>
          {/* Progress Bar Viz */}
          <div style={{ marginTop:'12px', background:'rgba(44,54,57,0.1)', height:'6px', borderRadius:'3px', position:'relative' }}>
             <div style={{ position:'absolute', left: 0, top: 0, bottom: 0, width:'88%', background:'#3F4E4F', borderRadius:'3px' }} />
             <div style={{ position:'absolute', left:'100%', top: '-4px', width:'2px', height:'14px', background:'#A27B5C' }} title="Average" />
          </div>
        </div>

        {/* Attention Needed */}
        <div style={{ background: 'rgba(162,123,92,0.12)', borderRadius: '12px', padding: '16px', marginBottom: '32px', borderLeft: '4px solid #A27B5C' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', color:'#A27B5C' }}>
            <IconAlert />
            {t.alertTitle}
          </h3>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.6, color: '#2C3639', fontWeight: '500' }}>
            {t.alertDesc}
          </p>
        </div>

        {/* Footer info & Close */}
        <p style={{ textAlign:'center', margin:'0 0 16px', fontSize:'11px', color:'#999' }}>{t.footerInfo}</p>
        
        <button onClick={onClose} style={{
          width: '100%', padding: '16px', background: '#2C3639', color: '#DCD7C9',
          border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '600', letterSpacing:'0.05em', cursor: 'pointer',
          transition: 'background 0.2s'
        }} onMouseOver={e=>e.target.style.background='#1f2628'} onMouseOut={e=>e.target.style.background='#2C3639'}>
          {t.close}
        </button>

      </div>
    </div>
  );
};

export default ReportSampleModal;
