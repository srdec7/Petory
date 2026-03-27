import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { LangContext } from './index';

// Sleek Feather Icons
const Icons = {
  Meal: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>,
  Walk: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>,
  Sleep: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>,
  Toilet: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>,
  Vet: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>,
  Bath: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>,
  Other: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
};

const i18n = {
  EN: { addLog:'Add Log', type:'Type', time:'Time', selectTime:'Select time', note:'Note', egNote:'e.g. 80g dry food', activity:'Activity', loading:'Loading...', noLogs:'No activity logs yet.', save:'Save', cancel:'Cancel', del:'Delete?', yes:'Yes', no:'No' },
  KO: { addLog:'기록 추가', type:'종류', time:'시간', selectTime:'시간 선택', note:'메모', egNote:'예: 건식 사료 80g', activity:'활동 기록', loading:'로딩 중...', noLogs:'아직 기록된 활동이 없습니다.', save:'저장', cancel:'취소', del:'삭제할까요?', yes:'네', no:'아니오' }
};

const typeLabels = {
  KO: { Meal: '식사', Walk: '산책', Sleep: '수면', Toilet: '배변', Vet: '병원', Bath: '목욕', Other: '기타' },
  EN: { Meal: 'Meal', Walk: 'Walk', Sleep: 'Sleep', Toilet: 'Toilet', Vet: 'Vet', Bath: 'Bath', Other: 'Other' }
};

function TimelineScreen({ profileId }) {
  const { lang } = useContext(LangContext);
  const t = i18n[lang];
  const [timelineData, setTimelineData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ type: 'Meal', time: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ type: '', time: '', description: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    fetchTimeline();
    setForm(prev => ({ ...prev, time: new Date().toISOString() }));
  }, [profileId]);

  const fetchTimeline = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/timeline?profileId=${profileId}`);
      setTimelineData(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.time || !form.description) return;
    setSubmitting(true);

    try {
      const payload = { ...form, profileId };
      const tempId = `temp-${Date.now()}`;
      setTimelineData(prev => [...prev, { ...payload, id: tempId }]);
      setForm(prev => ({ ...prev, description: '' }));
      
      const response = await axios.post('/api/timeline', payload);
      setTimelineData(prev => prev.map(item => item.id === tempId ? response.data : item));
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setEditForm({ type: item.type, time: item.time, description: item.description });
  };
  const cancelEdit = () => setEditingId(null);
  const saveEdit = async (id) => {
    try {
      const response = await axios.put(`/api/timeline/${id}`, { ...editForm, profileId });
      setTimelineData(prev => prev.map(item => item.id === id ? response.data : item));
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      setTimelineData(prev => prev.filter(item => item.id !== id));
      setConfirmDeleteId(null);
      await axios.delete(`/api/timeline/${id}?profileId=${profileId}`);
    } catch (err) {
      console.error(err);
      fetchTimeline();
    }
  };

  const sortedData = [...timelineData].sort((a, b) => new Date(b.time) - new Date(a.time));

  return (
    <div style={{ animation: 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}>
      
      <h3 style={{ fontSize: '18px', marginBottom: '16px', marginLeft: '4px' }}>{t.addLog}</h3>
      <div className="glass-card" style={{ padding: '24px', marginBottom: '40px' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <div style={{ flex: 1 }}>
              <span className="input-label">{t.type}</span>
              <select name="type" value={form.type} onChange={handleFormChange} className="input-field" style={{ padding: '14px 12px' }}>
                {Object.keys(Icons).map(key => <option key={key} value={key}>{typeLabels[lang]?.[key] || key}</option>)}
              </select>
            </div>
            <div style={{ flex: 1.5 }}>
              <span className="input-label">{t.time}</span>
              <input
                type="datetime-local"
                className="input-field"
                style={{ padding: '14px 12px' }}
                value={form.time ? new Date(new Date(form.time).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                onChange={(e) => setForm(prev => ({ ...prev, time: e.target.value ? new Date(e.target.value).toISOString() : '' }))}
              />
            </div>
          </div>
          <div style={{ marginBottom: '24px' }}>
            <span className="input-label">{t.note}</span>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder={t.egNote}
              className="input-field"
            />
          </div>
          <button type="submit" className="premium-btn" disabled={submitting}>
            {t.addLog}
          </button>
        </form>
      </div>

      <h3 style={{ fontSize: '18px', marginBottom: '24px', marginLeft: '4px' }}>{t.activity}</h3>

      {loading ? (
        <p style={{ textAlign: 'center', opacity: 0.5 }}>{t.loading}</p>
      ) : sortedData.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#888', border: '1px dashed #eaeaec', borderRadius: '16px' }}>
          {t.noLogs}
        </div>
      ) : (
        <div className="timeline-list">
          <div className="timeline-line"></div>
          {sortedData.map((item, index) => {
            const isEditing = editingId === item.id;
            return (
              <div key={item.id || index} className="timeline-item">
                <div className="timeline-dot"></div>
                
                {isEditing ? (
                  <div className="glass-card" style={{ padding: '20px', margin: 0 }}>
                    <select name="type" value={editForm.type} onChange={(e) => setEditForm(prev => ({ ...prev, type: e.target.value }))} className="input-field" style={{ marginBottom: '12px' }}>
                      {Object.keys(Icons).map(key => <option key={key} value={key}>{typeLabels[lang]?.[key] || key}</option>)}
                    </select>
                    <input
                      type="datetime-local"
                      className="input-field"
                      style={{ marginBottom: '12px', padding: '14px 12px' }}
                      value={editForm.time ? new Date(new Date(editForm.time).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, time: e.target.value ? new Date(e.target.value).toISOString() : '' }))}
                    />
                    <input type="text" name="description" value={editForm.description} onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))} className="input-field" style={{ marginBottom: '16px' }} />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => saveEdit(item.id)} className="premium-btn" style={{ padding: '12px', flex: 1, background: '#111' }}>{t.save}</button>
                      <button onClick={cancelEdit} className="premium-btn" style={{ padding: '12px', flex: 1, background: '#f6f6f7', color: '#111', border: '1px solid #eaeaec' }}>{t.cancel}</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div className="timeline-icon-box">
                          {Icons[item.type] || Icons.Other}
                        </div>
                        <div>
                          <h4 style={{ margin: '0 0 2px 0', fontSize: '15px', fontWeight: '600', color: '#111' }}>
                            {lang === 'KO' && item.type === 'Meal' ? '식사' : 
                             lang === 'KO' && item.type === 'Walk' ? '산책' : 
                             lang === 'KO' && item.type === 'Sleep' ? '수면' : 
                             lang === 'KO' && item.type === 'Toilet' ? '배변' : 
                             lang === 'KO' && item.type === 'Vet' ? '병원' : 
                             lang === 'KO' && item.type === 'Bath' ? '목욕' : 
                             lang === 'KO' && item.type === 'Other' ? '기타' : item.type}
                          </h4>
                          <span style={{ fontSize: '12px', color: '#888', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {item.time ? new Date(item.time).toLocaleString(lang === 'EN' ? 'en-US' : 'ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true }) : ''}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '12px', paddingTop: '4px', alignItems: 'center' }}>
                        {confirmDeleteId === item.id ? (
                          <>
                            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{t.del}</span>
                            <button onClick={() => handleDelete(item.id)} style={{ background:'none', border:'none', color:'#c0392b', cursor:'pointer', fontSize:'12px', fontWeight:'600', padding:0 }}>{t.yes}</button>
                            <button onClick={() => setConfirmDeleteId(null)} style={{ background:'none', border:'none', color:'var(--muted)', cursor:'pointer', fontSize:'12px', padding:0 }}>{t.no}</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEditClick(item)} style={{ background:'none', border:'none', color:'var(--muted)', cursor:'pointer', padding:0, transition:'color .2s' }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button onClick={() => setConfirmDeleteId(item.id)} style={{ background:'none', border:'none', color:'var(--muted)', cursor:'pointer', padding:0, transition:'color .2s' }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <p style={{ margin: '0 0 0 48px', fontSize: '14px', lineHeight: '1.5', color: '#444' }}>
                      {item.description}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TimelineScreen;