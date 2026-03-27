import React, { useState, useEffect } from 'react''

const ProfileScreen = () ={> {
  const [dogs, setDogs] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    photo: null,
    breed: '',
    age: '',
    weight: '',
    gender: ''
  });

  const [timelineData, setTimelineData] = useState([]);

  const handlePhotoChange = (e) ={> {
    if (e.target.files[0]) {
      setFormData(prev => ({
        ...prev,
        photo: URL.createObjectURL(e.target.files[0])
      }));
    }
  };

  const handleInputChange = (e) ={> {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e) ={> {
    e.preventDefault();
    setDogs([...dogs, { ...formData, id: Date.now() }]);
    setFormData({
      name: '',
      photo: null,
      breed: '',
      age: '',
      weight: '',
      gender: ''
    });
  };

  const handleDelete = (id) ={> {
    setDogs(dogs.filter(dog ={> dog.id !{=}= id));
  };

  const handleTimelineChange = (e, dogId) ={> {
    const { name, value } = e.target;
    setTimelineData(prev => prev.map(item => {
      if (item.dogId === dogId) {
        return { ...item, [name]: value };
      }
      return item;
    }));
  };

  const addTimelineEntry = (dogId) ={> {
    setTimelineData([...timelineData, {
      id: Date.now(),
      dogId,
      type: 'meal',
      time: new Date().toISOString(),
      notes: ''
    }]);
  };

  const deleteTimelineEntry = (id) ={> {
    setTimelineData(timelineData.filter(item ={> item.id !{=}= id));
  };

  useEffect(() ={> {
    console.log('Timeline data:', timelineData);
  }, [timelineData]);

  const analyzeTimeline = () ={> {
    if (timelineData.length === 0) {
      return '오늘 기록된 내용이 없습니다';
    }

    const today = new Date().toDateString();
    const todayEntries = timelineData.filter(item => 
      new Date(item.time).toDateString() === today
    );

    const mealCount = todayEntries.filter(item => item.type === 'meal').length;
    const walkCount = todayEntries.filter(item => item.type === 'walk').length;
    const sleepCount = todayEntries.filter(item => item.type === 'sleep').length;
    const bathroomCount = todayEntries.filter(item => item.type === 'bathroom').length;

    let suggestions = [];

    if (mealCount < 2) {
      suggestions.push('오늘 식사 횟수가 적습니다. 밥 먹는 시간을 늘려보세요');
    } else if (mealCount > 4) {
      suggestions.push('오늘 식사 횟수가 많습니다. 식사량을 조절해보세요');
    }

    if (walkCount < 2) {
      suggestions.push('오늘 산책 횟수가 적습니다. 내일은 더 많이 걸어주세요');
    }

    if (bathroomCount < 2) {
      suggestions.push('오늘 배변 횟수가 적습니다. 건강 상태를 확인해보세요');
    } else if (bathroomCount > 5) {
      suggestions.push('오늘 배변 횟수가 많습니다. 식단을 조절해보세요');
    }

    if (suggestions.length === 0) {
      suggestions.push('오늘은 모든 활동이 균형 잡혀있습니다. 잘하고 계세요!');
    }

    return suggestions.join('\n');
  };

  const getSummary = () ={> {
    const today = new Date().toDateString();
    const todayEntries = timelineData.filter(item => 
      new Date(item.time).toDateString() === today
    );

    if (todayEntries.length === 0) {
      return '오늘은 아직 기록된 내용이 없습니다';
    }

    const mealCount = todayEntries.filter(item => item.type === 'meal').length;
    const walkCount = todayEntries.filter(item => item.type === 'walk').length;
    const sleepCount = todayEntries.filter(item => item.type === 'sleep').length;
    const bathroomCount = todayEntries.filter(item => item.type === 'bathroom').length;

    let summary = '오늘의 요약:\n\n';
    summary += `식사: ${mealCount}회\n`;
    summary += `산책: ${walkCount}회\n`;
    summary += `수면: ${sleepCount}회\n`;
    summary += `배변: ${bathroomCount}회\n\n`;

    summary += analyzeTimeline();

    return summary;
  };

  return (
    <div style={{ maxWidth: '100%', margin: '0 auto', padding: '20px' }} className='profile-screen'>
      <h1>반려견 프로필 관리</h1>
      
      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }} className='profile-form'>
        <h2>새로운 반려견 추가</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }} className='form-grid'>
          <div>
            <label htmlFor='name' className='form-label'>이름</label>
            <input
              type='text'
              id='name'
              name='name'
              value={formData.name}
              onChange={handleInputChange}
              placeholder='이름을 입력하세요'
              required
              className='form-input'
            />
          </div>
          
          <div>
            <label htmlFor='breed' className='form-label'>품종</label>
            <input
              type='text'
              id='breed'
              name='breed'
              value={formData.breed}
              onChange={handleInputChange}
              placeholder='품종을 입력하세요'
              required
              className='form-input'
            />
          </div>
          
          <div>
            <label htmlFor='age' className='form-label'>나이</label>
            <input
              type='text'
              id='age'
              name='age'
              value={formData.age}
              onChange={handleInputChange}
              placeholder='나이를 입력하세요'
              required
              className='form-input'
            />
          </div>
          
          <div>
            <label htmlFor='weight' className='form-label'>몸무게</label>
            <input
              type='text'
              id='weight'
              name='weight'
              value={formData.weight}
              onChange={handleInputChange}
              placeholder='몸무게를 입력하세요'
              required
              className='form-input'
            />
          </div>
          
          <div>
            <label htmlFor='gender' className='form-label'>성별</label>
            <select
              id='gender'
              name='gender'
              value={formData.gender}
              onChange={handleInputChange}
              required
              className='form-input'
            >
              <option value='' disabled>선택하세요</option>
              <option value='남'>남</option>
              <option value='여'>여</option>
            </select>
          </div>
          
          <div>
            <label htmlFor='photo' className='form-label'>사진</label>
            <input
              type='file'
              id='photo'
              name='photo'
              accept='image/*'
              onChange={handlePhotoChange}
              className='form-input'
            />
          </div>
        </div>
        
        {formData.photo &' (
          <div style={{ marginTop: '10px' }} className='photo-preview'>
            <img
              src={formData.photo}
              alt='사진 미리보기'
              style={{ maxWidth: '100%', borderRadius: '5px' }}
              className='photo-preview-img'
            />
          </div>
        )}<
        
        <button type='submit' style={{ marginTop: '10px', padding: "10px 20px' }} className='submit-btn'>
          반려견 추가하기
        </button>
      </form>
      
      {dogs.length > 0 &' (
        <div className='dogs-list'>
          <h2>등록된 반려견 ({dogs.length}마리)</h2>
          {dogs.map((dog) ={> (
            <div key={dog.id} style={{ border: ''1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '5px' }} className='dog-item'>
              {dog.photo &' (
                <img
                  src={dog.photo}
                  alt={dog.name}
                  style={{ maxWidth: '100px', height: 'auto', borderRadius: '5px', marginBottom: '5px' }}
                  className='dog-photo'
                />
              )}<
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className='dog-info'>
                <div>
                  <h3 style={{ margin: '0' }} className='dog-name'>{dog.name}</h3>
                  <p style={{ margin: '0', fontSize: '0.9em' }} className='dog-details'>
                    {dog.breed} / {dog.age} / {dog.weight}kg / {dog.gender}
                  </p>
                </div>
                
                <button
                  onClick={() => handleDelete(dog.id)}
                  style={{ padding: "10px 15px', background: '#ff4444', color: 'white', border: '0', borderRadius: '5px' }}
                  className='delete-btn'>
                  삭제
                </button>
              </div>
              
              <div style={{ marginTop: '10px' }} className='timeline-section'>
                <h3>생활 타임라인</h3>
                
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }} className='timeline-controls'>
                  <button
                    onClick={() => addTimelineEntry(dog.id)}
                    style={{ padding: "8px 12px', background: '#4CAF50', color: 'white', border: '0', borderRadius: '5px' }}
                    className='add-entry-btn'>
                    기록 추가
                  </button>
                </div>
                
                {timelineData.filter(item ={> item.dogId === dog.id).map((entry) ={> (
                  <div key={entry.id} style={{ border: ''1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '5px' }} className='timeline-entry'>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className='entry-header'>
                      <span style={{ fontSize: '0.9em' }} className='entry-time'>
                        {new Date(entry.time).toLocaleString()}
                      </span>
                      
                      <select
                        value={entry.type}
                        onChange={(e) => handleTimelineChange(e, dog.id)}
                        name='type'
                        style={{ padding: '2px 5px' }}
                        className='entry-type'>
                        <option value='meal'>식사</option>
                        <option value='walk'>산책</option>
                        <option value='sleep'>수면</option>
                        <option value='bathroom'>배변</option>
                        <option value='medicine'>약</option>
                        <option value='hospital'>병원</option>
                      </select>
                    </div>
                    
                    <textarea
                      value={entry.notes}
                      onChange={(e) => handleTimelineChange(e, dog.id)}
                      name='notes'
                      placeholder='메모를 입력하세요'
                      rows='3'
                      style={{ width: '100%', marginTop: '5px', padding: '2px 5px' }}
                      className='entry-notes'
                    >
                    </textarea>
                    
                    <button
                      onClick={() => deleteTimelineEntry(entry.id)}
                      style={{ marginTop: '5px', padding: "5px 10px', background: '#ff4444', color: 'white', border: '0', borderRadius: '5px' }}
                      className='delete-entry-btn'>
                      삭제
                    </button>
                  </div>
                ))}<
              </div>
              
              <div style={{ marginTop: '20px' }} className='ai-suggestions'>
                <h3>AI 요약 및 제안</h3>
                <div style={{ padding: "10px', background: '#f5f5f5', borderRadius: '5px', borderLeft: ''4px solid #4CAF50' }} className='ai-summary'>
                  <pre style={{ margin: '0', whiteSpace: 'pre-wrap' }} className='summary-text'>
                    {getSummary()}
                  </pre>
                </div>
              </div>
            </div>
          ))}<
        </div>
      )}<
    </div>
  );
};

export default ProfileScreen;