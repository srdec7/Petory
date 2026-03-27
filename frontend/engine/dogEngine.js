// dogEngine.js - 수석 수의사 레벨 분석 엔진 (초개인화 & 다형성 적용)

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// 나침반: 각 메트릭에 대한 기본 텍스트 풀 (최소 3개 이상의 다형성 보장)
const DICT = {
  sleep: {
    poor: { status: 'Needs Care', color: '#e53e3e', desc: [
      "수면 기록이 확인되지 않습니다. 수면 부족이 스트레스로 이어질 수 있어요.",
      "충분한 휴식을 못 취한 것 같습니다. 조용하고 어두운 잠자리를 마련해 주세요.",
      "휴식이 부족합니다. 면역력 저하가 올 수 있으니 실내 데시벨을 낮춰주세요."
    ]},
    good: { status: 'Good', color: '#38a169', desc: [
      "적절한 휴식 기록이 안정감을 줍니다.",
      "하루 중 수면 시간이 잘 지켜지고 있습니다.",
      "무난하고 규칙적인 수면 밸런스를 유지 중입니다."
    ]},
    excellent: { status: 'Excellent', color: '#319795', desc: [
      "아주 깊고 훌륭한 수면 패턴을 유지하고 있습니다.",
      "깊은 잠을 통해 에너지를 완벽히 회복하는 훌륭한 패턴입니다.",
      "최상의 수면을 취했습니다! 내일 컨디션이 아주 좋을 거예요."
    ]}
  },
  walk: {
    zero: { status: 'Warning', color: '#e53e3e', desc: [
      "오늘 활동량이 전혀 없습니다. 근육 감소와 우울감이 올 수 있어요.",
      "산책 기록이 없네요. 관절 건강과 스트레스 해소를 위해 바깥 공기가 필요합니다.",
      "활동이 0에 가깝습니다. 실내 노즈워크라도 꼭 진행해주세요."
    ]},
    low: { status: 'Moderate', color: '#dd6b20', desc: [
      "가벼운 활동은 있었으나, 에너지를 끝까지 발산하기엔 조금 부족해 보입니다.",
      "산책을 다녀왔군요! 하지만 내일은 시간을 조금 더 늘려보는 건 어떨까요?",
      "짧은 산책이었습니다. 냄새 맡을 시간을 조금 더 허락해주세요."
    ]},
    good: { status: 'Good', color: '#38a169', desc: [
      "권장 활동량을 잘 채운 모범적인 하루입니다.",
      "기분 좋은 횟수의 산책 덕분에 심폐 기능이 튼튼해지고 있습니다.",
      "충분히 걷고 냄새 맡으며 완벽한 스트레스 해소를 이뤘습니다."
    ]},
    high: { status: 'High', color: '#319795', desc: [
      "에너지를 아주 훌륭하게 발산한 활동적인 하루입니다!",
      "매우 엄청난 활동량입니다. 튼튼한 다리 근육이 유지되겠습니다.",
      "최상의 컨디션으로 달렸네요! 다만 발바닥 패드를 점검해주세요."
    ]}
  },
  diet: {
    zero: { status: 'Emergency', color: '#e53e3e', desc: [
      "24시간 내 식사 기록이 없어 심각한 영양 불균형이 우려됩니다.",
      "하루 종일 공복입니다. 지속되면 저혈당이나 췌장염이 올 수 있습니다.",
      "식사 거부가 계속된다면 즉시 수의사의 상담이 필요합니다."
    ]},
    low: { status: 'Needs Care', color: '#dd6b20', desc: [
      "식사를 1회만 하였습니다. 위장에 부담이 가지 않도록 소량 다회 급여가 좋습니다.",
      "식사 간격이 너무 깁니다. 공복 토를 유발할 수 있으니 횟수를 체크해 주세요.",
      "1일 1식은 소화기에 무리를 줄 수 있습니다. 식단을 나눠 급여해보세요."
    ]},
    good: { status: 'Excellent', color: '#319795', desc: [
      "하루 2끼 정량 배급으로 완벽한 소화 밸런스를 맞췄습니다.",
      "이상적인 식사 간격을 유지하여 혈당이 안정적입니다.",
      "매우 규칙적이고 훌륭한 식습관을 가지고 있습니다."
    ]},
    high: { status: 'High', color: '#38a169', desc: [
      "하루 3끼 이상 급여하셨군요. 다회 급여 시 총 칼로리가 오버되지 않게 주의해 주세요.",
      "조금씩 자주 먹는 패턴입니다. 비만이 되지 않도록 하루 총량을 계산해 주세요.",
      "식사 횟수가 많습니다. 소화에는 좋지만 간식을 포함해 열량 과다를 조심하세요."
    ]}
  }
};

const COACHING = {
  puppyWalk: [
    { title: "퍼피 관절 주의보", description: "성장기 퍼피는 뼈와 관절이 완전히 굳지 않았습니다. 산책 횟수가 많고 시간이 길어지면 무리가 올 수 있으니 10분~15분씩 끊어서 여러 번 다녀오세요.", color: "#3182ce" },
    { title: "퍼피 호기심 무한대", description: "어린 강아지에게 잦은 외출은 사회화에 무척 좋습니다! 다만 아직 체력이 약하므로 너무 흥분하지 않게 적당히 템포를 조절해 주세요.", color: "#38a169" },
    { title: "백신 접종 기간 확인", description: "퍼피의 경우 아직 항체가 다 형성되지 않았을 수 있습니다. 산책을 자주 나가는 것은 좋지만 풀숲 진드기와 전염병에 특히 유의하세요.", color: "#dd6b20" }
  ],
  puppyDiet: [
    { title: "퍼피 폭풍 성장기 식단", description: "어린 강아지에게 3끼 이상의 식사는 소화에 매우 훌륭한 패턴입니다! 공복 시간이 길면 저혈당이 올 수 있으니 지금처럼 잘 나눠서 급여해 주세요.", color: "#38a169" },
    { title: "소화불량 걱정 없는 다회 급여", description: "성장기 아이들은 위장 크기가 작으므로 3~4번 나눠주는 것이 정석입니다. 보호자님이 매우 훌륭하게 배식하고 계시네요.", color: "#38a169" },
    { title: "규칙적인 영양 섭취 우수", description: "퍼피에게 가장 중요한 식사 횟수를 잘 맞췄습니다. 성장기 사료로 충분한 단백질을 공급해 주시면 골격 형성에 큰 도움이 됩니다.", color: "#319795" }
  ],
  seniorWalkWarn: [
    { title: "노령견 활동량 경고", description: "노령견에게 3회 이상의 잦은 산책이나 과도한 활동은 심장과 슬개골에 엄청난 무리를 줄 수 있습니다. 내일은 산책을 쉬고 마사지를 해주세요.", color: "#e53e3e" },
    { title: "노견 관절 적신호", description: "나이가 있는 아이에게 오늘의 활동량은 평소를 압도합니다. 관절염이 악화될 수 있으니 당분간은 유모차(개모차)로 외출하시는 것을 권장합니다.", color: "#e53e3e" },
    { title: "심장 및 호흡기 주의", description: "노령견이 너무 많은 에너지를 쓰면 심부전이나 호흡 곤란이 올 수 있습니다. 오늘 밤에는 평소보다 호흡수가 가빠지지 않는지 꼭 지켜봐 주세요.", color: "#dd6b20" }
  ],
  walkZero: [
    { title: "활동량 0 경고", description: "오늘 하루 바깥 공기를 쐬지 못했습니다. 비가 오거나 바쁘셨다면, 실내에서 노즈워크 장난감으로라도 후각 활동을 꼭 시켜주세요.", color: "#e53e3e" },
    { title: "실내 스트레스 주의", description: "강아지의 시계는 사람보다 빠릅니다. 하루의 산책 누락은 큰 스트레스일 수 있으니 내일은 꼭 짧더라도 바깥 산책을 나가주세요.", color: "#e53e3e" },
    { title: "에너지 분출구 필요", description: "에너지가 해소되지 않으면 집안 물건을 파괴할 수 있습니다! 내일 아침에는 일어나자마자 10분이라도 동네 한 바퀴를 돌고 오시는 걸 추천합니다.", color: "#e53e3e" }
  ],
  dietObesity: [
    { title: "소화불량 및 비만 경고", description: "산책(활동)은 전혀 없는 반면, 식사 기록은 3회 이상으로 잦습니다. 남는 열량이 지방으로 축적되어 슬개골에 무리를 줄 수 있으니 배식량을 줄여주세요.", color: "#e53e3e" },
    { title: "활동 대비 칼로리 초과!", description: "에너지를 소모하지 않았는데 밥을 너무 자주/많이 먹었습니다. 강아지 비만은 만병의 근원이니 당장 내일부터 다이어트 루틴이 필요합니다.", color: "#e53e3e" },
    { title: "식단 조절 긴급 제안", description: "움직이지 않는데 식사만 많다면 위장 장애나 비만이 급격히 찾아옵니다. 간식을 전면 중단하고 정량의 사료만 2번으로 나눠 배급하세요.", color: "#dd6b20" }
  ],
  perfectDay: [
    { title: "Perfect day! 🌟", description: "Flawless from a veterinary perspective! Balanced activity and meals — your dog's lifespan just got a boost. Keep this up!", color: "#38a169" },
    { title: "Top-tier guardian! 🏆", description: "Meals, walks, and rest are all in harmony. Your dog feels an enormous sense of trust and affection toward you right now.", color: "#319795" },
    { title: "Rhythm perfection! 🎉", description: "Optimal biorhythm all day. Your dog's stress index is near 0% — they're thriving. Give them a gentle goodnight pat!", color: "#38a169" }
  ]
};

// ── English text pools ──────────────────────────────────────────────────────
const DICT_EN = {
  sleep: {
    poor: ["No sleep records found. Lack of sleep can lead to stress.", "Seems like resting was inadequate. Please provide a quiet, dark sleeping area.", "Rest is insufficient. Lower indoor noise levels to prevent immune system drops."],
    good: ["Proper rest records provide a sense of stability.", "Daily sleep time is well maintained.", "Maintaining a smooth and regular sleep balance."],
    excellent: ["Maintaining an excellent, deep sleep pattern.", "Great pattern of fully recovering energy through deep sleep.", "Took the best sleep! Condition will be excellent tomorrow."]
  },
  walk: {
    zero:  ["No activity recorded today. Muscle loss and depression can follow. Indoor nose-work is a must.", "No walk logged. Joints and stress relief both need outdoor air.", "Activity is near zero. Please do at least indoor nose-work."],
    low:   ["Some light activity, but not enough to fully burn off energy.", "A walk happened! Try adding a few more minutes tomorrow.", "Short walk today. Give your pup more time to sniff around."],
    good:  ["Recommended activity level met — a model day!", "The number of walks is strengthening cardiovascular health.", "Enough walking and sniffing for full stress relief."],
    high:  ["An energetically active day — excellent burnoff!", "Incredible activity volume — strong leg muscles ahead!", "Ran at peak condition! Check paw pads for wear."]
  },
  diet: {
    zero:  ["No meal logged in 24 hours — serious nutritional imbalance risk.", "Fasting all day. Prolonged fasting can cause hypoglycemia or pancreatitis.", "Continued food refusal calls for immediate vet consultation."],
    low:   ["Only 1 meal. Stomach strain can come from long gaps — consider multiple small portions.", "Meal gaps are too long. Frequent empty stomachs cause vomiting risk.", "1 meal a day strains digestion. Try splitting into smaller servings."],
    good:  ["2 meals with proper portions — perfect digestive balance!", "Ideal meal spacing keeps blood sugar stable.", "Highly regular and excellent eating habits!"],
    high:  ["3+ meals — great for multi-feeding! Just watch total daily calorie count.", "Frequent small meals pattern. Calculate total intake to avoid obesity.", "Many meals — good for digestion, but watch total calories including treats."]
  }
};

const COACHING_EN = {
  puppyWalk: [
    { title: "Puppy Joint Alert", description: "Growing puppies have bones that aren't fully hardened. Frequent long walks can stress joints — try 10–15 minute intervals.", color: "#3182ce" },
    { title: "Puppy Curiosity Overload", description: "Frequent outings are great for socialization! But pups tire quickly — keep the pace measured.", color: "#38a169" },
    { title: "Check Vaccination Period", description: "Puppies may not have full antibody protection yet. Walks are good, but watch for ticks and infectious diseases in grass.", color: "#dd6b20" }
  ],
  puppyDiet: [
    { title: "Puppy Growth Spurt Diet", description: "3+ meals for a growing pup is excellent! Long fasting gaps can cause hypoglycemia — keep up the frequent feeding.", color: "#38a169" },
    { title: "Multi-feeding for Digestive Health", description: "Young stomachs are small — 3–4 meals is the standard. You're doing a great job portioning the meals!", color: "#38a169" },
    { title: "Excellent Nutritional Intake", description: "You've nailed the ideal meal frequency for a puppy. High-protein growth formula will strongly support skeletal development.", color: "#319795" }
  ],
  seniorWalkWarn: [
    { title: "Senior Dog Overexertion Warning", description: "3+ walks or heavy activity can strain a senior dog's heart and kneecaps. Rest tomorrow and try a massage instead.", color: "#e53e3e" },
    { title: "Senior Joint Red Alert", description: "Today's activity level is extreme for an older dog. Consider a stroller for outings until things settle.", color: "#e53e3e" },
    { title: "Heart and Respiratory Caution", description: "Too much energy use in senior dogs can lead to heart failure or breathing difficulty. Monitor breathing rate tonight.", color: "#dd6b20" }
  ],
  walkZero: [
    { title: "Zero Activity Warning", description: "No outdoor air today. If it's raining or you were busy, indoor nose-work toys must substitute.", color: "#e53e3e" },
    { title: "Indoor Stress Risk", description: "A dog's internal clock runs faster than ours. Missing a walk is a major stressor — make sure to go out tomorrow.", color: "#e53e3e" },
    { title: "Energy Release Needed", description: "Unspent energy leads to destructive behavior! A quick 10-minute block walk first thing tomorrow morning is the fix.", color: "#e53e3e" }
  ],
  dietObesity: [
    { title: "Obesity & Indigestion Risk", description: "Zero walks but 3+ meals — excess calories turn to fat and strain the kneecaps. Reduce portion sizes now.", color: "#e53e3e" },
    { title: "Calorie Surplus Alert!", description: "No energy spent, but too many meals. Dog obesity is the root of many diseases — start a diet routine tomorrow.", color: "#e53e3e" },
    { title: "Urgent Diet Adjustment", description: "Inactivity + frequent eating leads to rapid digestive issues and obesity. Cut all treats and limit to 2 measured meals.", color: "#dd6b20" }
  ],
  perfectDay: [
    { title: "Perfect day! 🌟", description: "Flawless from a veterinary perspective! Balanced activity and meals — your dog's lifespan just got a boost.", color: "#38a169" },
    { title: "Top-tier guardian! 🏆", description: "Meals, walks, and rest are all in harmony. Your dog feels enormous trust and affection toward you.", color: "#319795" },
    { title: "Rhythm perfection! 🎉", description: "Optimal biorhythm all day. Your dog's stress index is near 0% — give them a goodnight pat!", color: "#38a169" }
  ]
};

// Main Analysis Logic
export const analyzeTimeline = (timelineData, dogProfile = {}, lang = 'KO') => {
  const isEN = lang === 'EN';

  if (!timelineData || timelineData.length === 0) {
    return {
      summary: isEN ? "No records for today yet" : "아직 오늘의 이야기가 비어있네요",
      description: isEN ? "Records accumulate to deepen AI analysis. Log meals and walks as they happen." : "기록이 쌓일수록 AI 코치의 분석은 더 깊어집니다. 밥을 먹거나 산책을 다녀올 때마다 잊지 말고 등록해주세요.",
      metrics: { sleep: { status: "-", label: "No Data", color: "#a0aec0" }, diet: { status: "-", label: "No Data", color: "#a0aec0" }, activity: { status: "-", label: "No Data", color: "#a0aec0" } },
      coaching: [{ title: isEN ? "Start Analyzing" : "분석을 시작하려면", description: isEN ? "Add your first record now. Data builds veterinary-grade insights." : "지금 바로 첫 번째 기록을 남겨보세요. 데이터가 쌓이면 수석 수의사급 조언을 해드립니다.", color: "#3182ce" }]
    };
  }

  // 1. Calculate Profile Variables
  let ageMonths = 36;
  if (dogProfile.birthDate) {
    const bDate = new Date(dogProfile.birthDate);
    const diffTime = Math.abs(new Date() - bDate);
    ageMonths = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30.44));
  }
  let ageCategory = 'adult';
  if (ageMonths < 12) ageCategory = 'puppy';
  if (ageMonths >= 84) ageCategory = 'senior';

  // 2. Aggregate Data (Last 24h)
  const now = new Date();
  const recentData = timelineData.filter(item => (now - new Date(item.time)) <= 24 * 60 * 60 * 1000);
  const counts = { Sleep: 0, Walk: 0, Meal: 0, Vet: 0, Bath: 0, Toilet: 0, Other: 0 };
  recentData.forEach(item => { if (counts[item.type] !== undefined) counts[item.type]++; });

  if (recentData.length === 0) {
    return {
      summary: isEN ? "No records in the last 24 hours" : "최근 24시간 기록이 없습니다",
      description: isEN ? "Past records are saved, but please update today's timeline for fresh analysis." : "과거 기록은 보관되어 있으나 최신 분석을 위해 오늘의 타임라인을 업데이트 해주세요.",
      metrics: { sleep: { status: "-", label: "Older", color: "#a0aec0" }, diet: { status: "-", label: "Older", color: "#a0aec0" }, activity: { status: "-", label: "Older", color: "#a0aec0" } },
      coaching: [{ title: isEN ? "Risk of neglect today?" : "오늘 하루 방치 위험?", description: isEN ? "Update the timeline to catch any missed health signals." : "타임라인 기록 갱신을 통해 놓치는 건강 신호가 없는지 꼭 체크하세요.", color: "#dd6b20" }]
    };
  }

  // 3. Base Metric Evaluation
  let sleepKey = counts.Sleep >= 2 ? 'excellent' : (counts.Sleep === 1 ? 'good' : 'poor');
  let walkKey = counts.Walk >= 3 ? 'high' : (counts.Walk === 2 ? 'good' : (counts.Walk === 1 ? 'low' : 'zero'));
  let dietKey = counts.Meal >= 3 ? 'high' : (counts.Meal === 2 ? 'good' : (counts.Meal === 1 ? 'low' : 'zero'));

  let sleepEval = DICT.sleep[sleepKey];
  let walkEval = DICT.walk[walkKey];
  let dietEval = DICT.diet[dietKey];

  let sleepDesc = getRandom(isEN && DICT_EN.sleep ? DICT_EN.sleep[sleepKey] : sleepEval.desc);
  let walkDesc = getRandom(isEN ? DICT_EN.walk[walkKey] : walkEval.desc);
  let dietDesc = getRandom(isEN ? DICT_EN.diet[dietKey] : dietEval.desc);

  // 4. Coaching Logic
  let coaching = [];
  const C = isEN ? COACHING_EN : COACHING;

  if (ageCategory === 'puppy') {
    if (counts.Walk > 2) coaching.push(getRandom(C.puppyWalk));
    if (counts.Meal >= 3) coaching.push(getRandom(C.puppyDiet));
  } else if (ageCategory === 'senior') {
    if (counts.Walk > 2) coaching.push(getRandom(C.seniorWalkWarn));
  }

  if (counts.Meal >= 3 && counts.Walk === 0) coaching.push(getRandom(C.dietObesity));
  else if (coaching.length < 2 && counts.Walk === 0) coaching.push(getRandom(C.walkZero));

  if (coaching.length < 3 && counts.Vet > 0) coaching.push({
    title: isEN ? "Vet Visit Detected" : "병원 내원 감지",
    description: isEN
      ? `${ageCategory === 'senior' ? 'Senior dogs' : 'Young pups'} experience more stress at the vet. Give extra rest tonight.`
      : `나이가 ${ageCategory === 'senior' ? '있는 노령견' : '어린 아이'}일수록 병원 스트레스가 심합니다. 오늘 밤은 푹 휴식하게 해주세요.`,
    color: "#805ad5"
  });

  if (coaching.length === 0 && counts.Meal >= 2 && counts.Walk >= 1) coaching.push(getRandom(C.perfectDay));
  if (coaching.length === 0) coaching.push({
    title: isEN ? "Health Scanning" : "건강 스캐닝 중",
    description: isEN ? "No unusual patterns detected. Keep up the loving care!" : "특이 패턴은 발견되지 않았습니다. 아이의 상태에 맞춰 지금처럼 사랑으로 돌봐주세요.",
    color: "#319795"
  });

  // 5. Final Payload
  const petName = dogProfile.name ? dogProfile.name + (isEN ? "'s " : "의 ") : "";
  let summary = isEN ? "Calm and stable health pattern." : "평온하고 무난한 건강 패턴입니다.";
  if (counts.Vet > 0) summary = isEN ? `${petName}condition needs careful veterinary monitoring today.` : `${petName}컨디션에 수의학적 세심한 관찰이 필요한 하루입니다.`;
  else if (counts.Walk === 0) summary = isEN ? `${petName}Low activity! More exercise needed tomorrow.` : `${petName}운동량 부족! 내일은 활동량을 늘려야 하는 하루입니다.`;
  else if (counts.Walk >= 2 && counts.Meal >= 2) summary = isEN ? `${petName}Peak vitality! A perfect balanced day ✨` : `${petName}활력이 수치 최상! 100점짜리 완벽한 밸런스입니다 ✨`;

  const ageLabelEN = { puppy: 'PUPPY', adult: 'ADULT', senior: 'SENIOR' };
  return {
    summary,
    description: isEN
      ? `${ageLabelEN[ageCategory]} mode: Last 24h — ${counts.Walk} walk(s), ${counts.Meal} meal(s), ${counts.Sleep} sleep record(s). ${walkDesc} ${dietDesc}`
      : `${ageCategory.toUpperCase()} 분석 모드 동작: 최근 24시간 산책 ${counts.Walk}회, 식사 ${counts.Meal}회, 수면 ${counts.Sleep}회. ${walkDesc} ${dietDesc}`,
    metrics: {
      sleep: { status: sleepEval.status, label: counts.Sleep >= 1 ? "Logged" : "Check req.", color: sleepEval.color },
      diet: { status: dietEval.status, label: `${counts.Meal} meal${counts.Meal !== 1 ? 's' : ''}`, color: dietEval.color },
      activity: { status: walkEval.status, label: `${counts.Walk} walk${counts.Walk !== 1 ? 's' : ''}`, color: walkEval.color }
    },
    coaching: coaching.slice(0, 3)
  };
};

export default analyzeTimeline;
