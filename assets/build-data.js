/* 元流之子 탱커 — 룬·아이템·소환사 주문 세팅 및 레벨별 생존/공격 시뮬레이션 데이터
   아이템 기본 수치는 items-data.js(window.ITEM_DETAILS)를 사용합니다.
   생존률·실효 체력·공격 지수는 상대 조합과 플레이에 따라 달라지는 참고용 추정치입니다. */
window.YLZZ = (function () {
  'use strict';

  const STORAGE_KEY = 'ylzz-setting-v1';
  const LEVELS = Array.from({ length: 15 }, function (_, i) { return i + 1; });

  /* 1레벨 기본 능력치: 국제판 인게임 표기(3650 HP / 188 AD / 150·75 방어) 기준.
     성장값은 중국판 표준 탱커 계수를 따른 근사치입니다. */
  const BASE = {
    hp: 3650,
    hpGrowth: 320,
    ad: 188,
    adGrowth: 11.5,
    armor: 150,
    armorGrowth: 20,
    mr: 75,
    mrGrowth: 8.5,
    hpRegen5: 80,
    hpRegenGrowth: 4,
    moveSpeed: 375
  };

  const FLOWS = [
    { id: 'vitality', name: '생기', zh: '生机', desc: '최대 체력 300~600 · 물리/마법 방어 50~100', note: '가장 안정적인 탱커 선택' },
    { id: 'piercing', name: '관통', zh: '穿心', desc: '최대 체력 300~600 · 물리 공격력 30~60', note: '라인전 주도권·교환 피해' },
    { id: 'haste', name: '신속', zh: '迅疾', desc: '최대 체력 300~600 · 이동 속도 3.5~7%', note: '원거리 견제·카이팅 대응' },
    { id: 'focus', name: '응신', zh: '凝神', desc: '최대 체력 300~600 · 쿨다운 감소 5~10%', note: '기본 추천·스킬 회전' }
  ];

  /* 소환사 주문(스펠) — 중국판 12종 전체.
     10초 교전 시뮬레이션에는 교전에 직접 영향을 주는 효과만 단순화해 반영합니다.
     - 피해 감소: damageReductionPct (10초 평균)
     - 회복: healMaxHpPct (최대 체력 대비 1회)
     - 피해 증가: damageAmpPct (10초 평균)
     - 진실 피해: executeMissingHpPct (잃은 체력 기준 1회)
     - 피해 흡수: absorbMaxHpPct (최대 체력 대비 1회)
     - 이동·제어·정화: survivalUtility (실효 체력 보정) */
  const SPELLS = [
    {
      id: 'flash',
      name: '점멸',
      zh: '闪现',
      cooldown: '120초',
      effect: '짧은 거리 순간이동·벽 넘기',
      note: '대항로 무난한 생존 선택 · 이동·회피 가치를 생존 유틸 +5%로 단순화',
      survivalUtility: 10
    },
    {
      id: 'weaken',
      name: '약화',
      zh: '弱化',
      cooldown: '75초',
      effect: '4초간 주변 적 피해량 20% 감소 + 자신 피해 20% 감소',
      note: '근접 탱커에게 좋은 대항로 추천 · 10초 교전 평균 14.4% 감소로 단순화 (5초 내 연속 사용 시 같은 대상 효과 50% 감소)',
      damageReductionPct: 14.4
    },
    {
      id: 'execute',
      name: '처형',
      zh: '终结',
      cooldown: '60초',
      effect: '주변 적 영웅에게 잃은 체력 16%의 진실 피해 · 처치 시 쿨다운 90% 반환',
      note: '킬각·라인전 압박 · 대상 잃은 체력 50% 가정 → 최대 체력 8% 추가 피해',
      executeMissingHpPct: 16
    },
    {
      id: 'purify',
      name: '정화',
      zh: '净化',
      cooldown: '120초',
      effect: '모든 제어 해제 · 1.5초 제어 면역',
      note: '상대 제어가 많을 때 · 제어 대응 가치를 생존 유틸 +4%로 단순화',
      survivalUtility: 8
    },
    {
      id: 'sprint',
      name: '질주',
      zh: '疾跑',
      cooldown: '75초',
      effect: '둔화 해제 · 10초간 이동 속도 30% 증가 · 받는 둔화 50% 감소 · 비전투 시 추가 20%',
      note: '카이팅·이탈·합류 · 이동 가치를 생존 유틸 +4%로 단순화',
      survivalUtility: 8
    },
    {
      id: 'heal',
      name: '치유',
      zh: '治疗术',
      cooldown: '120초',
      effect: '자신과 주변 아군 최대 체력 15% 회복 · 2초간 이동 속도 15% 증가',
      note: '아군 보호·유지력 · 최대 체력 15% 회복 + 이동 유틸 +1%',
      healMaxHpPct: 15,
      survivalUtility: 2
    },
    {
      id: 'mist',
      name: '무행천산',
      zh: '雾行千山',
      cooldown: '100초',
      effect: '지정 방향 돌진·벽 통과 · 돌진 중 최대 체력 15%까지 피해 회피 · 3초 안개 30% 둔화',
      note: 'S45 시즌 한정 · 최대 체력 15% 피해 흡수 + 이동 유틸 +2%로 단순화',
      absorbMaxHpPct: 15,
      survivalUtility: 4
    },
    {
      id: 'stun',
      name: '기절',
      zh: '晕眩',
      cooldown: '90초',
      effect: '주변 적 0.75초 기절 · 1초 둔화',
      note: '선이니시·생존 가치를 생존 유틸 +3%로 단순화',
      survivalUtility: 6
    },
    {
      id: 'rampage',
      name: '광폭',
      zh: '狂暴',
      cooldown: '75초',
      effect: '7초간 피해 10% 증가 · 저항 25% · 물리 흡혈 20%·마법 흡혈 30%',
      note: '흡혈·딜교 · 10초 평균 피해 +7%, 흡혈 회복 최대 체력 8%로 단순화',
      damageAmpPct: 7,
      healMaxHpPct: 8,
      survivalUtility: 2
    },
    {
      id: 'teleport',
      name: '순간이동',
      zh: '传送',
      cooldown: '75초',
      effect: '2초 채널 후 아군 포탑·미니언에게 이동 · 채널 중 대상 무적',
      note: '합류·복귀용 · 취소/귀환 30초 내 재사용 시 쿨 25초 감소 · 교전 수치 미반영',
      survivalUtility: 0
    },
    {
      id: 'interfere',
      name: '방해',
      zh: '干扰',
      cooldown: '90초',
      effect: '적 포탑 2~5초 침묵 · 아군 포탑 4초 피해 면역·공속 2배',
      note: '포탑 다이브·수성용 · 90초 내 연속 사용은 1초만 유효 · 교전 수치 미반영',
      survivalUtility: 0
    },
    {
      id: 'smite',
      name: '징벌',
      zh: '惩击',
      cooldown: '30초',
      effect: '주변 정글 몬스터·미니언에게 1,500 진실 피해 · 1초 기절',
      note: '정글·라인 클리어용 · 영웅 교전 효과 없음, 대항로 비추천',
      survivalUtility: 0
    }
  ];

  /* 5레벨 룬 1개 기준 수치 (runes.html과 동일) */
  const RUNES = [
    { id: 'red-suming', color: 'red', name: '숙명', zh: '宿', stats: { aspd: 1, hp: 33.7, armor: 2.3 }, tag: '탱커 핵심' },
    { id: 'red-yibian', color: 'red', name: '이변', zh: '异', stats: { ad: 2, armorPenFlat: 3.6 }, tag: '상황 선택' },
    { id: 'red-chuancheng', color: 'red', name: '전승', zh: '传', stats: { ad: 3.2 }, tag: '다른 역할' },
    { id: 'red-fenzheng', color: 'red', name: '분쟁', zh: '纷', stats: { ad: 2.5, lifesteal: 0.5 }, tag: '다른 역할' },
    { id: 'red-wushuang', color: 'red', name: '무쌍', zh: '无', stats: { crit: 0.7, critDmg: 3.6 }, tag: '치명타' },
    { id: 'red-huoyuan', color: 'red', name: '화원', zh: '祸', stats: { crit: 1.6 }, tag: '치명타' },
    { id: 'red-hongyue', color: 'red', name: '홍월', zh: '红', stats: { aspd: 1.6, crit: 0.5 }, tag: '평타' },
    { id: 'red-mengyan', color: 'red', name: '몽염', zh: '梦', stats: { ap: 4.2, magicPen: 2.4 }, tag: '법사용' },
    { id: 'red-xiongzhao', color: 'red', name: '흉조', zh: '凶', stats: { ap: 4.2, aspd: 0.6 }, tag: '법사용' },
    { id: 'red-shengren', color: 'red', name: '성인', zh: '圣', stats: { ap: 5.3 }, tag: '법사용' },

    { id: 'blue-tiaohe', color: 'blue', name: '조화', zh: '调', stats: { hp: 40, hpRegen5: 5, ms: 0.5 }, tag: '탱커 핵심' },
    { id: 'blue-changsheng', color: 'blue', name: '장생', zh: '长', stats: { hp: 90 }, tag: '탱커 대안' },
    { id: 'blue-mingxiang', color: 'blue', name: '명상', zh: '冥', stats: { hp: 60, hpRegen5: 7 }, tag: '탱커 대안' },
    { id: 'blue-yinni', color: 'blue', name: '은닉', zh: '隐', stats: { ad: 1.6, ms: 1 }, tag: '상황 선택' },
    { id: 'blue-shoulie', color: 'blue', name: '수렵', zh: '狩', stats: { aspd: 1, ms: 1 }, tag: '평타' },
    { id: 'blue-duocui', color: 'blue', name: '탈췌', zh: '夺', stats: { lifesteal: 1.6 }, tag: '흡혈' },
    { id: 'blue-tanlan', color: 'blue', name: '탐람', zh: '贪', stats: { magicLifesteal: 1.6 }, tag: '법사용' },
    { id: 'blue-shouhen', color: 'blue', name: '수흔', zh: '兽', stats: { crit: 0.5, hp: 60 }, tag: '치명타' },
    { id: 'blue-fanrong', color: 'blue', name: '번영', zh: '繁', stats: { lifesteal: 1, armor: 5 }, tag: '상황 선택' },
    { id: 'blue-lunhui', color: 'blue', name: '윤회', zh: '轮', stats: { ap: 2.4, magicLifesteal: 1 }, tag: '법사용' },

    { id: 'green-xukong', color: 'green', name: '허공', zh: '虚', stats: { hp: 45, cdr: 0.5 }, tag: '탱커 핵심' },
    { id: 'green-lianmin', color: 'green', name: '연민', zh: '怜', stats: { cdr: 1 }, tag: '탱커 대안' },
    { id: 'green-huisheng', color: 'green', name: '회성', zh: '回', stats: { armor: 3.5, mr: 3.5, cdr: 0.75 }, tag: '상황 선택' },
    { id: 'green-bazhe', color: 'green', name: '패자', zh: '霸', stats: { armor: 14 }, tag: '상황 선택' },
    { id: 'green-lingshan', color: 'green', name: '영산', zh: '灵', stats: { mr: 14 }, tag: '상황 선택' },
    { id: 'green-junheng', color: 'green', name: '균형', zh: '均', stats: { armor: 7, mr: 7 }, tag: '상황 선택' },
    { id: 'green-jingwei', color: 'green', name: '경외', zh: '敬', stats: { armor: 7, magicLifesteal: 0.7 }, tag: '다른 역할' },
    { id: 'green-xianji', color: 'green', name: '헌제', zh: '献', stats: { ap: 2.2, cdr: 0.75 }, tag: '법사용' },
    { id: 'green-xinyan', color: 'green', name: '심안', zh: '心', stats: { aspd: 0.6, magicPen: 6.4 }, tag: '법사용' },
    { id: 'green-yingyan', color: 'green', name: '응안', zh: '鹰', stats: { ad: 0.9, armorPenFlat: 6.4 }, tag: '상황 선택' }
  ];

  const RUNE_BY_ID = RUNES.reduce(function (map, rune) { map[rune.id] = rune; return map; }, {});

  const RUNE_PRESETS = [
    { id: 'standard', name: '표준 탱커', badge: '기본 추천', red: 'red-suming', blue: 'blue-tiaohe', green: 'green-xukong' },
    { id: 'maxhp', name: '최대 체력', badge: '체력 계수', red: 'red-suming', blue: 'blue-changsheng', green: 'green-xukong' },
    { id: 'sustain', name: '라인 유지', badge: '견제 대응', red: 'red-suming', blue: 'blue-mingxiang', green: 'green-xukong' },
    { id: 'cdr', name: '쿨감 10%', badge: '스킬 회전', red: 'red-suming', blue: 'blue-tiaohe', green: 'green-lianmin' },
    { id: 'bruiser', name: '반육', badge: '주도권', red: 'red-yibian', blue: 'blue-yinni', green: 'green-yingyan' }
  ];

  const BUILD_PRESETS = [
    { id: 'tank', name: '탱커 중장', badge: '기본 추천', ids: ['1422', '1331', '1328', '13310', '1347', '1332'] },
    { id: 'tank-cdr', name: '쿨감 탱커', badge: '스킬 회전', ids: ['1422', '1331', '1328', '13310', '1336', '1332'] },
    { id: 'fighter', name: '반육 전사', badge: '주도권', ids: ['1422', '1137', '1353', '13310', '1328', '1335'] },
    { id: 'magic', name: '마법 대응', badge: '상대 조정', ids: ['1422', '1335', '1347', '1332', '1331', '1334'] }
  ];

  /* 아이템 고유 효과를 시뮬레이션에 반영하기 위한 보정치.
     shieldMaxHpPct: 한 번의 싸움에서 얻는 보호막(최대 체력 대비, 순증가)
     healMaxHpPct: 한 번의 싸움에서 회복하는 양(최대 체력 대비)
     regenMaxHpPctPerSec: 전투 중 초당 최대 체력 회복 비율
     damageReductionPct: 피해 감소(평균 기대값)
     onHitMaxHpPct: 타격 1회당 최대 체력 비례 추가 피해
     auraMaxHpPctPerSec: 오라 지속 피해(초당 최대 체력 비례) */
  const ITEM_FX = {
    '1328': { name: '혈마지노', shieldMaxHpPct: 0.10, onHitMaxHpPct: 0.015, note: '액티브 보호막(순 +10% 체력) · 기본 공격 최대 체력 1.5% 추가 피해' },
    '1350': { name: '침략·노혼', shieldMaxHpPct: 0.20, auraMaxHpPctPerSec: 0.04, auraSeconds: 4, onHitMaxHpPct: 0.015, note: '액티브 보호막(순 +20% 체력) · 주변 초당 4% 피해 · 기본 공격 1.5% 추가 피해' },
    '1331': { name: '홍련두봉', auraMaxHpPctPerSec: 0.015, auraSeconds: 5, note: '주변 화상 초당 최대 체력 1.5% · 치유 감소' },
    '1332': { name: '패자중장', bonusHpPct: 4, regenMaxHpPctPerSec: 0.005, note: '추가 체력 +4% · 전투 중 초당 0.5% 회복' },
    '1333': { name: '불상징조', survivalUtility: 4, note: '피격 시 공격자 공격 속도·이동 속도 감소' },
    '1334': { name: '불사조지안', healAmpPct: 15, note: '잃은 체력 비례 회복 증폭(회복량 +15% 추정)' },
    '1335': { name: '마녀두봉', shieldFlat: 400, shieldBonusHpPct: 0.07, mysteryArmorPct: 0.15, note: '15초마다 마법 보호막 · 추가 마법 방어의 15%를 물리 방어로 전환' },
    '1336': { name: '극한풍폭', survivalUtility: 5, note: '20% 쿨감 · 피격 시 공격 속도·이동 속도 감소' },
    '1337': { name: '현자지비호', reviveFlatHp: 2500, note: '부활 1회(2000~3000 체력) · 게임당 2회' },
    '1338': { name: '폭렬지갑', adPct: 5, msPct: 5, survivalUtility: 3, note: '피격 시 공격력·이동 속도 중첩' },
    '1341': { name: '빙상충격', shieldMaxHpPct: 0.10, survivalUtility: 5, note: '하드 CC 후 5초간 10% 체력 보호막 · 제어 저항' },
    '1347': { name: '영야수호', healMaxHpPct: 0.20, survivalUtility: 4, note: '큰 피해를 받으면 최대 체력 10% 회복(2회 추정) · 둔화 감소' },
    '1351': { name: '서행·늠동', shieldMaxHpPct: 0.12, survivalUtility: 4, note: '액티브 12% 체력 보호막 · 제어 저항' },
    '1353': { name: '욱일초광', shieldFlat: 500, shieldMaxHpPct: 0.04, note: '자신과 아군에게 500+최대 체력 4% 보호막' },
    '1327': { name: '반상자갑', reflectPct: 0.35, note: '받은 피해의 35%를 고정 피해로 반격' },
    '1127': { name: '명도·사명', reviveFlatHp: 1000, note: '치명적인 피해 1회 무효' },
    '11210': { name: '제재의 칼날', healMaxHpPct: 0.08, onHitHealMaxHpPct: 0.008, note: '저체력 회복 · 타격마다 최대 체력 0.8% 회복' },
    '11311': { name: '순정창궁', damageReductionPct: 18, note: '액티브 피해 30% 감소 + 첫 적중 피해 20% 감소(평균 18% 추정)' },
    '1157': { name: '부동·천궁', damageReductionPct: 20, note: '모든 제어 해제 · 피해 감소 35%(3초)' },
    '1125': { name: '파마도', mrFromAdPct: 0.5, mrFromAdCap: 250, note: '물리 공격력의 50%를 마법 방어로 전환(최대 250)' },
    '1161': { name: '유영수전', healMaxHpPct: 0.05, note: '은신 중 잃은 체력 회복' },
    '1126': { name: '말세', onHitFlat: 220, note: '기본 공격에 추가 물리 피해' },
    '1128': { name: '한상습침', procDamageFlat: 200, procEvery: 3, note: '동상 추가 피해 · 둔화' },
    '1135': { name: '번개 비수', procDamageFlat: 280, procEvery: 3, note: '3회 기본 공격마다 연쇄 번개' },
    '1134': { name: '종사의 힘', procAdPct: 0.8, procCount: 2, note: '스킬 후 강화 기본 공격' },
    '1159': { name: '축풍', adPct: 10, aspdPct: 10, note: '공격 시 공격력·공격 속도·이동 속도 중첩' },
    '1136': { name: '영인', aspdPct: 10, msPct: 5, note: '기본 공격 적중 시 공격 속도·이동 속도 증가' },
    '1131': { name: '성쇄추', armorPenPct: 30, note: '물리 관통 30%' },
    '1137': { name: '암영전부', armorPenFlat: 135, note: '물리 관통 90~180' },
    '1155': { name: '인자파효', armorPenPct: 15, note: '물리 관통 15%' },
    '1133': { name: '무진전인', critDmgBonus: 40, note: '치명타 효과 증가' },
    '1138': { name: '강자파군', executePct: 15, note: '체력 50% 미만 적에게 추가 피해(평균 15% 추정)' },
    '1421': { name: '영인지족', survivalUtility: 7, note: '물리 피해 6~12% 저항' },
    '1422': { name: '저항지화', survivalUtility: 8, note: '제어 저항 25%' },
    '1423': { name: '냉정지화', survivalUtility: 3, note: '소환사 스킬 쿨다운 감소' },
    '1425': { name: '급속전화', survivalUtility: 3, note: '기본 공격 적중 시 체력 회복' },
    '1426': { name: '질보지화', survivalUtility: 4, note: '전투 이탈 시 이동 속도 증가' }
  };

  /* 진화 계열: 기본 장비와 상위 진화 장비는 동시에 장착할 수 없습니다.
     (상위 장비가 기본 장비 + 원초유주를 재료로 사용) */
  const EVOLUTION_LINES = {
    '1328': '1350',   // 혈마지노 → 침략·노혼
    '1341': '1351',   // 빙상충격 → 서행·늠동
    '11311': '1157',  // 순정창궁 → 부동·천궁
    '1141': '1156',   // 축일지궁 → 신질·일연
    '1239': '1242'    // 휘월 → 난지·월신
  };

  /* 액티브 장비: 현재 게임 기준 동시에 2개까지 보유할 수 있습니다. */
  const ACTIVE_IDS = [
    '1328', '1350', '1341', '1351', '11311', '1157', '1327',
    '1161', '1141', '1156', '1239', '1242',
    '1721', '1723', '1724', '1725', '1737', '1747', '1753', '1754'
  ];

  const STAT_KEYS = ['hp', 'ad', 'ap', 'armor', 'mr', 'cdr', 'aspd', 'ms', 'msFlat', 'crit', 'critDmg', 'lifesteal', 'hpRegen5', 'armorPenFlat', 'armorPenPct', 'magicPen', 'magicLifesteal'];

  function zeroStats() {
    const out = {};
    STAT_KEYS.forEach(function (key) { out[key] = 0; });
    return out;
  }

  function addStats(target, source, times) {
    times = times == null ? 1 : times;
    STAT_KEYS.forEach(function (key) {
      if (source && typeof source[key] === 'number') target[key] += source[key] * times;
    });
    return target;
  }

  function toNumber(value) {
    const n = parseFloat(String(value).replace(/,/g, ''));
    return isFinite(n) ? n : 0;
  }

  function parseStatLine(line, patterns) {
    const text = String(line).split(':').pop().trim();
    for (let i = 0; i < patterns.length; i += 1) {
      const match = text.match(patterns[i]);
      if (match) return { value: toNumber(match[1]), percent: match[2] === '%' };
    }
    return null;
  }

  const itemStatCache = {};

  function getItemStat(id) {
    if (itemStatCache[id]) return itemStatCache[id];
    const details = (window.ITEM_DETAILS || {})[id];
    if (!details) return zeroStats();
    const out = zeroStats();
    (details.stats || []).forEach(function (line) {
      if (/^(?:패시브|고유 패시브|고유 지속 효과|지속 효과|액티브|사용 시|유일한 액티브|고유 활성|활성)/.test(String(line)) && !/이동 속도/.test(String(line))) return;

      let parsed;
      parsed = parseStatLine(line, [/^(?:최대\s*)?체력\s*\+\s*([\d,.]+)$/, /^\+([\d,.]+)\s*(?:최대\s*)?체력$/]);
      if (parsed) out.hp += parsed.value;
      parsed = parseStatLine(line, [/^물리 공격력\s*\+\s*([\d,.]+)$/, /^\+([\d,.]+)\s*물리 공격력$/]);
      if (parsed) out.ad += parsed.value;
      parsed = parseStatLine(line, [/^마법 공격력\s*\+\s*([\d,.]+)$/, /^\+([\d,.]+)\s*마법 공격력$/]);
      if (parsed) out.ap += parsed.value;
      parsed = parseStatLine(line, [/^물리 방어력\s*\+\s*([\d,.]+)$/, /^\+([\d,.]+)\s*물리 방어력$/]);
      if (parsed) out.armor += parsed.value;
      parsed = parseStatLine(line, [/^마법 방어력\s*\+\s*([\d,.]+)$/, /^\+([\d,.]+)\s*마법 방어력$/]);
      if (parsed) out.mr += parsed.value;
      parsed = parseStatLine(line, [/^쿨다운 감소\s*\+\s*([\d,.]+)%$/, /^\+([\d,.]+)%\s*쿨다운 감소$/]);
      if (parsed) out.cdr += parsed.value;
      parsed = parseStatLine(line, [/^공격 속도\s*\+\s*([\d,.]+)%$/, /^\+([\d,.]+)%\s*공격 속도$/]);
      if (parsed) out.aspd += parsed.value;
      parsed = parseStatLine(line, [/^이동 속도\s*\+\s*([\d,.]+)(%?)$/, /^\+([\d,.]+)(%?)\s*이동 속도$/]);
      if (parsed) { if (parsed.percent) out.ms += parsed.value; else out.msFlat += parsed.value; }
      parsed = parseStatLine(line, [/^치명타 (?:율|적중률)\s*\+\s*([\d,.]+)%$/, /^\+([\d,.]+)%\s*치명타(?:율|적중률)?$/]);
      if (parsed) out.crit += parsed.value;
      parsed = parseStatLine(line, [/^물리 흡혈\s*\+\s*([\d,.]+)%$/, /^\+([\d,.]+)%\s*물리 흡혈$/]);
      if (parsed) out.lifesteal += parsed.value;
    });
    itemStatCache[id] = out;
    return out;
  }

  function getItem(id) {
    return (window.ITEM_DETAILS || {})[id] || null;
  }

  function itemName(id) {
    const item = getItem(id);
    return item ? item.name : id;
  }

  function validateBuild(ids) {
    const list = (ids || []).filter(Boolean);
    const set = new Set(list);
    const errors = [];
    const warnings = [];

    Object.keys(EVOLUTION_LINES).forEach(function (baseId) {
      const advancedId = EVOLUTION_LINES[baseId];
      if (set.has(baseId) && set.has(advancedId)) {
        errors.push(itemName(baseId) + '와 ' + itemName(advancedId) + '은 같은 진화 계열이라 함께 장착할 수 없습니다. ' + itemName(advancedId) + '은 ' + itemName(baseId) + ' + 원초유주로 만들어집니다.');
      }
      if (set.has(advancedId) && set.has('1349')) {
        errors.push(itemName(advancedId) + '의 재료인 원초유주를 함께 장착할 수 없습니다.');
      }
    });

    const active = list.filter(function (id) { return ACTIVE_IDS.indexOf(id) !== -1; });
    if (active.length > 2) {
      errors.push('액티브 장비는 최대 2개까지 함께 장착할 수 있습니다. 현재: ' + active.map(itemName).join(', '));
    }
    if (set.has('1350') && set.has('1351')) {
      warnings.push('침략·노혼과 서행·늠동은 둘 다 액티브 장비입니다. 액티브 장비 2개까지는 함께 장착할 수 있지만, 원초유주가 2개 필요하고 액티브 스킬 운용이 제한됩니다.');
    }
    return { errors: errors, warnings: warnings, active: active };
  }

  function itemGold(id) {
    const item = getItem(id);
    return item ? (item.total || 0) : 0;
  }

  function itemCat(id) {
    const item = getItem(id);
    return item ? item.cat : '';
  }

  function emptyRuneSlots() {
    return { red: Array(10).fill(null), blue: Array(10).fill(null), green: Array(10).fill(null) };
  }

  function fillRuneSlots(color, runeId) {
    return Array(10).fill(runeId);
  }

  function normalizeRuneArray(list, color) {
    const out = Array(10).fill(null);
    if (!Array.isArray(list)) return out;
    for (let i = 0; i < 10; i += 1) {
      const id = list[i];
      if (id && RUNE_BY_ID[id] && RUNE_BY_ID[id].color === color) out[i] = id;
    }
    return out;
  }

  function findSpell(value) {
    if (!value) return SPELLS[0];
    return SPELLS.find(function (spell) {
      return spell.name === value || spell.id === value || spell.zh === value;
    }) || SPELLS[0];
  }

  function normalizeSummoner(value) {
    return findSpell(value).name;
  }

  function defaultState() {
    return {
      version: 1,
      level: 15,
      flow: 'focus',
      runes: {
        red: fillRuneSlots('red', 'red-suming'),
        blue: fillRuneSlots('blue', 'blue-tiaohe'),
        green: fillRuneSlots('green', 'green-xukong')
      },
      build: ['1422', '1331', '1328', '13310', '1347', '1332'],
      weights: 'balanced',
      requireBoots: true,
      summoner: '점멸',
      enemyPhysPen: 30,
      enemyMagicPen: 15,
      enemyTruePct: 10,
      savedBuilds: []
    };
  }

  function normalizeBuild(list) {
    const out = [];
    if (!Array.isArray(list)) return out;
    list.forEach(function (id) {
      if (id && getItem(id) && out.indexOf(id) === -1 && out.length < 6) out.push(id);
    });
    return out;
  }

  function normalizeSavedBuilds(list) {
    if (!Array.isArray(list)) return [];
    return list.map(function (entry, index) {
      if (!entry || typeof entry !== 'object') return null;
      const build = normalizeBuild(entry.build);
      if (!build.length) return null;
      const runes = entry.runes && typeof entry.runes === 'object' ? {
        red: normalizeRuneArray(entry.runes.red, 'red'),
        blue: normalizeRuneArray(entry.runes.blue, 'blue'),
        green: normalizeRuneArray(entry.runes.green, 'green')
      } : defaultState().runes;
      return {
        id: typeof entry.id === 'string' && entry.id ? entry.id : 'saved-' + index + '-' + Date.now(),
        name: typeof entry.name === 'string' && entry.name.trim() ? entry.name.trim().slice(0, 40) : '빌드 ' + (index + 1),
        build: build,
        runes: runes,
        flow: FLOWS.some(function (flow) { return flow.id === entry.flow; }) ? entry.flow : 'focus',
        level: entry.level >= 1 && entry.level <= 15 ? Math.round(entry.level) : 15,
        weights: entry.weights === 'survival' || entry.weights === 'attack' ? entry.weights : 'balanced',
        requireBoots: typeof entry.requireBoots === 'boolean' ? entry.requireBoots : true,
        summoner: normalizeSummoner(entry.summoner),
        enemyPhysPen: typeof entry.enemyPhysPen === 'number' ? entry.enemyPhysPen : 30,
        enemyMagicPen: typeof entry.enemyMagicPen === 'number' ? entry.enemyMagicPen : 15,
        enemyTruePct: typeof entry.enemyTruePct === 'number' ? entry.enemyTruePct : 10,
        savedAt: typeof entry.savedAt === 'string' ? entry.savedAt : new Date().toISOString()
      };
    }).filter(Boolean).slice(0, 5);
  }

  function normalizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.level >= 1 && raw.level <= 15) base.level = Math.round(raw.level);
    if (FLOWS.some(function (flow) { return flow.id === raw.flow; })) base.flow = raw.flow;
    if (raw.weights === 'balanced' || raw.weights === 'survival' || raw.weights === 'attack') base.weights = raw.weights;
    if (typeof raw.requireBoots === 'boolean') base.requireBoots = raw.requireBoots;
    base.summoner = normalizeSummoner(raw.summoner);
    if (typeof raw.enemyPhysPen === 'number' && raw.enemyPhysPen >= 0 && raw.enemyPhysPen <= 80) base.enemyPhysPen = raw.enemyPhysPen;
    if (typeof raw.enemyMagicPen === 'number' && raw.enemyMagicPen >= 0 && raw.enemyMagicPen <= 80) base.enemyMagicPen = raw.enemyMagicPen;
    if (typeof raw.enemyTruePct === 'number' && raw.enemyTruePct >= 0 && raw.enemyTruePct <= 60) base.enemyTruePct = raw.enemyTruePct;
    if (raw.runes && typeof raw.runes === 'object') {
      base.runes.red = normalizeRuneArray(raw.runes.red, 'red');
      base.runes.blue = normalizeRuneArray(raw.runes.blue, 'blue');
      base.runes.green = normalizeRuneArray(raw.runes.green, 'green');
    }
    if (Array.isArray(raw.build)) base.build = normalizeBuild(raw.build);
    base.savedBuilds = normalizeSavedBuilds(raw.savedBuilds);
    return base;
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return normalizeState(raw);
    } catch (error) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* 저장이 막힌 환경에서는 현재 화면에서만 동작합니다. */
    }
  }

  function runeCounts(state) {
    const counts = {};
    ['red', 'blue', 'green'].forEach(function (color) {
      (state.runes[color] || []).forEach(function (id) {
        if (id && RUNE_BY_ID[id]) counts[id] = (counts[id] || 0) + 1;
      });
    });
    return counts;
  }

  function runeStats(state) {
    const total = zeroStats();
    const counts = runeCounts(state);
    Object.keys(counts).forEach(function (id) {
      const rune = RUNE_BY_ID[id];
      addStats(total, rune.stats, counts[id]);
    });
    return total;
  }

  function runePresetId(state) {
    for (let i = 0; i < RUNE_PRESETS.length; i += 1) {
      const preset = RUNE_PRESETS[i];
      const matches = ['red', 'blue', 'green'].every(function (color) {
        return (state.runes[color] || []).every(function (id) { return id === preset[color]; });
      });
      if (matches) return preset.id;
    }
    return 'custom';
  }

  function applyRunePreset(state, presetId) {
    const preset = RUNE_PRESETS.find(function (item) { return item.id === presetId; });
    if (!preset) return state;
    state.runes = {
      red: fillRuneSlots('red', preset.red),
      blue: fillRuneSlots('blue', preset.blue),
      green: fillRuneSlots('green', preset.green)
    };
    return state;
  }

  function flowById(id) {
    return FLOWS.find(function (flow) { return flow.id === id; }) || FLOWS[3];
  }

  function flowStats(flowId, level) {
    const t = (level - 1) / 14;
    const stats = zeroStats();
    stats.hp = 300 + 300 * t;
    if (flowId === 'vitality') {
      stats.armor = 50 + 50 * t;
      stats.mr = 50 + 50 * t;
    } else if (flowId === 'piercing') {
      stats.ad = 30 + 30 * t;
    } else if (flowId === 'haste') {
      stats.ms = 3.5 + 3.5 * t;
    } else {
      stats.cdr = 5 + 5 * t;
    }
    return stats;
  }

  function skillLevel(level) {
    return Math.min(6, Math.max(1, Math.ceil((level + 1) / 2)));
  }

  function ultLevel(level) {
    if (level < 4) return 0;
    if (level < 8) return 1;
    if (level < 12) return 2;
    return 3;
  }

  function itemFxTotals(build) {
    const fx = {
      shieldMaxHpPct: 0,
      shieldBonusHpPct: 0,
      shieldFlat: 0,
      healMaxHpPct: 0,
      regenMaxHpPctPerSec: 0,
      damageReductionPct: 0,
      onHitMaxHpPct: 0,
      onHitHealMaxHpPct: 0,
      onHitFlat: 0,
      auraMaxHpPctPerSec: 0,
      auraSeconds: 0,
      bonusHpPct: 0,
      healAmpPct: 0,
      reviveFlatHp: 0,
      reflectPct: 0,
      adPct: 0,
      aspdPct: 0,
      msPct: 0,
      armorPenFlat: 0,
      armorPenPct: 0,
      critDmgBonus: 0,
      executePct: 0,
      procDamageFlat: 0,
      procEvery: 3,
      procAdPct: 0,
      procCount: 0,
      mrFromAdPct: 0,
      mrFromAdCap: 0,
      mysteryArmorPct: 0,
      survivalUtility: 0,
      notes: []
    };
    build.forEach(function (id) {
      const effect = ITEM_FX[id];
      if (!effect) return;
      if (effect.note) fx.notes.push({ id: id, name: effect.name || itemName(id), note: effect.note });
      Object.keys(effect).forEach(function (key) {
        if (key === 'name' || key === 'note') return;
        if (key === 'auraSeconds') {
          fx.auraSeconds = Math.max(fx.auraSeconds, effect.auraSeconds);
        } else if (key === 'procEvery') {
          fx.procEvery = Math.min(fx.procEvery, effect.procEvery);
        } else if (key === 'mrFromAdCap') {
          fx.mrFromAdCap = Math.max(fx.mrFromAdCap, effect.mrFromAdCap);
        } else if (typeof effect[key] === 'number') {
          fx[key] += effect[key];
        }
      });
    });
    return fx;
  }

  function computeLevel(state, level) {
    const runes = runeStats(state);
    const flow = flowStats(state.flow, level);
    const build = normalizeBuild(state.build);
    const items = zeroStats();
    build.forEach(function (id) { addStats(items, getItemStat(id)); });
    const fx = itemFxTotals(build);
    const spell = findSpell(state.summoner);
    const spellDr = Math.min(60, spell.damageReductionPct || 0);
    const spellUtility = spell.survivalUtility || 0;
    const spellHealPct = spell.healMaxHpPct || 0;
    const spellDamageAmpPct = spell.damageAmpPct || 0;

    const baseHp = BASE.hp + BASE.hpGrowth * (level - 1);
    const baseAd = BASE.ad + BASE.adGrowth * (level - 1);
    const baseArmor = BASE.armor + BASE.armorGrowth * (level - 1);
    const baseMr = BASE.mr + BASE.mrGrowth * (level - 1);
    const baseRegen = BASE.hpRegen5 + BASE.hpRegenGrowth * (level - 1);

    const bonusHpRaw = runes.hp + flow.hp + items.hp;
    const bonusHp = bonusHpRaw * (1 + fx.bonusHpPct / 100);
    const totalHp = baseHp + bonusHp;

    const bonusAdRaw = runes.ad + flow.ad + items.ad;
    const bonusAd = bonusAdRaw * (1 + fx.adPct / 100);
    const totalAd = baseAd + bonusAd;

    let armor = baseArmor + runes.armor + flow.armor + items.armor;
    let mr = baseMr + runes.mr + flow.mr + items.mr;
    if (fx.mrFromAdPct > 0) mr += Math.min(fx.mrFromAdCap || 999, totalAd * fx.mrFromAdPct);
    if (fx.mysteryArmorPct > 0) armor += (mr - baseMr) * fx.mysteryArmorPct;

    const cdr = Math.min(40, runes.cdr + flow.cdr + items.cdr);
    const aspd = runes.aspd + items.aspd + fx.aspdPct;
    const crit = runes.crit + items.crit;
    const critDmg = 200 + runes.critDmg + (fx.critDmgBonus || 0);
    const hpRegen5 = baseRegen + runes.hpRegen5 + items.hpRegen5;
    const moveSpeedPct = runes.ms + items.ms + flow.ms + fx.msPct;
    const armorPenFlat = runes.armorPenFlat + items.armorPenFlat + fx.armorPenFlat;
    const armorPenPct = Math.min(100, runes.armorPenPct + items.armorPenPct + fx.armorPenPct);

    const sLv = skillLevel(level);
    const uLv = ultLevel(level);
    const shield2 = [350, 420, 490, 560, 630, 700][sLv - 1] + bonusHp * 0.07;
    const heal1 = [150, 180, 210, 240, 270, 300][sLv - 1] + bonusHp * 0.04;
    const enhanced = 200 + (200 * (level - 1)) / 14 + totalAd + bonusHp * 0.04;
    const ult = uLv > 0 ? (400 + 200 * (uLv - 1) + bonusAd * 0.7) * 1.5 + bonusHp * 0.08 : 0;

    const fightSeconds = 10;
    const cd1 = (12.5 - 0.5 * (sLv - 1)) * (1 - cdr / 100);
    const casts1 = Math.max(1, Math.min(2, Math.floor(fightSeconds / cd1) + 1));
    const casts2 = level >= 6 ? 3 : 2;
    const enhancedCount = level >= 6 ? 2 : 1;
    const ultCount = uLv > 0 ? 1 : 0;
    const autoCount = Math.max(3, Math.min(9, 4 + Math.floor(aspd / 25)));

    const normalAuto = totalAd * (1 + (crit / 100) * (critDmg / 100 - 1));
    const skill1Damage = 100 + 20 * (sLv - 1) + bonusHp * 0.02;
    const skill2Damage = 580 + 116 * (sLv - 1) + bonusAd * 1.8;

    let procDamage = 0;
    procDamage += fx.onHitMaxHpPct * totalHp * (autoCount + enhancedCount);
    procDamage += fx.onHitFlat * autoCount;
    procDamage += (fx.auraMaxHpPctPerSec * totalHp) * fx.auraSeconds;
    procDamage += fx.procAdPct * bonusAd * fx.procCount;
    if (fx.procDamageFlat > 0) procDamage += fx.procDamageFlat * Math.floor(autoCount / fx.procEvery);

    let comboDamage =
      skill1Damage * casts1 +
      skill2Damage * casts2 +
      enhanced * enhancedCount +
      ult * ultCount +
      normalAuto * autoCount +
      procDamage;

    const targetArmor = 300 + 20 * (level - 1);
    const effectiveArmor = Math.max(0, (targetArmor - armorPenFlat) * (1 - armorPenPct / 100));
    const armorMultiplier = (602 + targetArmor) / (602 + effectiveArmor);
    comboDamage *= armorMultiplier * (1 + fx.executePct / 100);
    comboDamage *= 1 + spellDamageAmpPct / 100;

    /* 처형: 잃은 체력 16%의 진실 피해. 대상 최대 체력 50% 소실 가정 → 최대 체력 8%. */
    const targetMaxHp = 3200 + 300 * (level - 1);
    const spellTrueDamage = spell.executeMissingHpPct
      ? targetMaxHp * 0.5 * (spell.executeMissingHpPct / 100)
      : 0;
    comboDamage += spellTrueDamage;

    const enemyPhysPen = Math.max(0, Math.min(80, state.enemyPhysPen == null ? 30 : Number(state.enemyPhysPen) || 0));
    const enemyMagicPen = Math.max(0, Math.min(80, state.enemyMagicPen == null ? 15 : Number(state.enemyMagicPen) || 0));
    const enemyTruePct = Math.max(0, Math.min(60, state.enemyTruePct == null ? 10 : Number(state.enemyTruePct) || 0));
    const reducedArmor = Math.max(0, armor * (1 - enemyPhysPen / 100));
    const reducedMr = Math.max(0, mr * (1 - enemyMagicPen / 100));
    const physReduction = reducedArmor / (reducedArmor + 602);
    const magicReduction = reducedMr / (reducedMr + 602);
    const trueShare = enemyTruePct / 100;
    const normalShare = 1 - trueShare;
    const incomingRaw = (2200 + 450 * (level - 1)) * fightSeconds;
    const incomingPhysical = incomingRaw * normalShare * 0.6;
    const incomingMagic = incomingRaw * normalShare * 0.4;
    const incomingTrue = incomingRaw * trueShare;
    const activeDr = Math.min(70, fx.damageReductionPct);
    const spellMultiplier = 1 - spellDr / 100;
    const incomingAfter = (
      incomingPhysical * (1 - physReduction) +
      incomingMagic * (1 - magicReduction) +
      incomingTrue
    ) * (1 - activeDr / 100) * spellMultiplier;
    const mixedReduction = 1 - (incomingAfter / Math.max(1, incomingRaw * (1 - activeDr / 100) * spellMultiplier));

    const shieldFromSkill = shield2 * Math.min(2, casts2);
    const shieldFromItems = totalHp * fx.shieldMaxHpPct + bonusHp * fx.shieldBonusHpPct + fx.shieldFlat;
    const spellHeal = totalHp * spellHealPct / 100;
    const healFromSkill = heal1 * casts1;
    const healFromItems = totalHp * fx.healMaxHpPct;
    const healAmp = 1 + fx.healAmpPct / 100;
    const healTotal = (healFromSkill + healFromItems + spellHeal) * healAmp;
    const regenTotal =
      (hpRegen5 * (fightSeconds / 5) + totalHp * fx.regenMaxHpPctPerSec * fightSeconds) * healAmp;
    const spellAbsorb = Math.min(incomingAfter, totalHp * (spell.absorbMaxHpPct || 0) / 100);
    const sustain = totalHp + shieldFromSkill + shieldFromItems + healTotal + regenTotal + fx.reviveFlatHp + spellAbsorb;
    const utilityFactor = 1 + Math.min(15, fx.survivalUtility) / 200 + spellUtility / 200;
    const effectiveHp = sustain * utilityFactor / spellMultiplier;
    const survivalRate = Math.max(0, Math.min(100, (sustain / incomingAfter) * utilityFactor * 100));
    const survivalSeconds = (sustain * utilityFactor) / (incomingAfter / fightSeconds);

    let attackIndex = comboDamage / 1000;
    if (fx.reflectPct > 0) {
      comboDamage += incomingAfter * fx.reflectPct;
      attackIndex = comboDamage / 1000;
    }

    return {
      level: level,
      baseHp: baseHp,
      bonusHp: bonusHp,
      hp: totalHp,
      baseAd: baseAd,
      bonusAd: bonusAd,
      ad: totalAd,
      armor: armor,
      mr: mr,
      effectiveArmor: reducedArmor,
      effectiveMr: reducedMr,
      physReduction: physReduction,
      magicReduction: magicReduction,
      mixedReduction: mixedReduction,
      enemyPhysPen: enemyPhysPen,
      enemyMagicPen: enemyMagicPen,
      enemyTruePct: enemyTruePct,
      incomingRaw: incomingRaw,
      incomingPhysical: incomingPhysical,
      incomingMagic: incomingMagic,
      incomingTrue: incomingTrue,
      cdr: cdr,
      aspd: aspd,
      crit: crit,
      critDmg: critDmg,
      moveSpeedPct: moveSpeedPct,
      hpRegen5: hpRegen5,
      shield2: shield2,
      heal1: heal1,
      enhanced: enhanced,
      ult: ult,
      comboDamage: comboDamage,
      attackIndex: attackIndex,
      spell: spell.name,
      spellId: spell.id,
      spellZh: spell.zh,
      spellDr: spellDr,
      spellUtility: spellUtility,
      spellHeal: spellHeal,
      spellAbsorb: spellAbsorb,
      spellDamageAmpPct: spellDamageAmpPct,
      spellTrueDamage: spellTrueDamage,
      targetMaxHp: targetMaxHp,
      effectiveHp: effectiveHp,
      survivalRate: survivalRate,
      survivalSeconds: survivalSeconds,
      sustain: sustain,
      incomingAfter: incomingAfter,
      shieldFromItems: shieldFromItems,
      healFromItems: healFromItems,
      regenTotal: regenTotal,
      itemNotes: fx.notes,
      runes: runes,
      flow: flow,
      items: items,
      fx: fx
    };
  }

  function computeAll(state) {
    return LEVELS.map(function (level) { return computeLevel(state, level); });
  }

  function compareSpells(state, level) {
    return SPELLS.map(function (spell) {
      const variant = Object.assign({}, state, { summoner: spell.name });
      return { spell: spell, metrics: computeLevel(variant, level) };
    });
  }

  function weightsFor(id) {
    if (id === 'survival') return { survival: 0.8, attack: 0.2 };
    if (id === 'attack') return { survival: 0.3, attack: 0.7 };
    return { survival: 0.55, attack: 0.45 };
  }

  function buildScore(state, level, weightsId) {
    const metrics = computeLevel(state, level);
    const weights = weightsFor(weightsId);
    const attackBar = Math.min(120, metrics.comboDamage / 300);
    const score = metrics.survivalRate * weights.survival + attackBar * weights.attack;
    return { score: score, metrics: metrics };
  }

  function canAddItem(build, id) {
    if (!getItem(id) || build.indexOf(id) !== -1) return false;
    if (id === '1349') return false; // 20분 이후 구매 제한
    if (itemCat(id) === '이동' && build.some(function (other) { return itemCat(other) === '이동'; })) return false;
    if (validateBuild(build.concat([id])).errors.length) return false;
    return true;
  }

  function optimizerCandidates() {
    const details = window.ITEM_DETAILS || {};
    return Object.keys(details).filter(function (id) {
      const item = details[id];
      const cat = item.cat;
      if (cat !== '공격' && cat !== '방어' && cat !== '이동') return false;
      if (id === '1349' || id === '1156' || id === '1157' || id === '1242') return false;
      /* 완성 아이템 중심으로 탐색하고, 신발은 700골드 이상만 후보로 둡니다. */
      if (cat === '이동') return (item.total || 0) >= 700;
      return (item.total || 0) >= 1900;
    });
  }

  function uniqueBuildKey(ids) {
    return ids.slice().sort(function (a, b) { return Number(a) - Number(b); }).join('-');
  }

  function optimize(state, level, weightsId, options) {
    options = options || {};
    const requireBoots = options.requireBoots !== false;
    const candidates = optimizerCandidates();
    const baseState = normalizeState(JSON.parse(JSON.stringify(state)));
    baseState.level = level;

    function evaluate(ids) {
      baseState.build = ids;
      const result = buildScore(baseState, level, weightsId);
      return result;
    }

    function bootsCount(ids) {
      return ids.filter(function (id) { return itemCat(id) === '이동'; }).length;
    }

    function validBoots(ids) {
      return requireBoots ? bootsCount(ids) === 1 : bootsCount(ids) <= 1;
    }

    const seedScores = candidates.map(function (id) {
      return { id: id, result: evaluate([id]) };
    }).sort(function (a, b) { return b.result.score - a.result.score; });

    const seedItems = requireBoots
      ? candidates.filter(function (id) { return itemCat(id) === '이동'; })
      : seedScores.map(function (entry) { return entry.id; });

    const greedy = [];
    const greedySeen = {};
    seedItems.forEach(function (seed) {
      const build = [seed];
      while (build.length < 6) {
        let best = null;
        candidates.forEach(function (id) {
          if (!canAddItem(build, id)) return;
          const result = evaluate(build.concat([id]));
          if (!best || result.score > best.result.score) best = { id: id, result: result };
        });
        if (!best) break;
        build.push(best.id);
      }
      if (build.length < 6) return;
      const key = uniqueBuildKey(build);
      if (greedySeen[key]) return;
      greedySeen[key] = true;
      const evaluated = evaluate(build);
      greedy.push({ ids: build.slice(), metrics: evaluated.metrics, score: evaluated.score });
    });

    greedy.sort(function (a, b) { return b.score - a.score; });
    const results = [];
    const seen = {};
    greedy.slice(0, 12).forEach(function (entry) {
      const build = entry.ids.slice();
      let current = evaluate(build);
      for (let pass = 0; pass < 3; pass += 1) {
        let improved = false;
        for (let slot = 0; slot < build.length; slot += 1) {
          for (let i = 0; i < candidates.length; i += 1) {
            const id = candidates[i];
            if (build.indexOf(id) !== -1) continue;
            const trial = build.slice();
            trial[slot] = id;
            if (!validBoots(trial)) continue;
            if (validateBuild(trial).errors.length) continue;
            const result = evaluate(trial);
            if (result.score > current.score + 0.0001) {
              build[slot] = id;
              current = result;
              improved = true;
            }
          }
        }
        if (!improved) break;
      }

      const key = uniqueBuildKey(build);
      if (seen[key]) return;
      seen[key] = true;
      results.push({ ids: build.slice(), score: current.score, metrics: current.metrics, gold: build.reduce(function (sum, id) { return sum + itemGold(id); }, 0) });
    });

    results.sort(function (a, b) { return b.score - a.score; });

    /* 상위 결과가 한 가지로 수렴할 때를 대비해 1칸 교체 변형을 함께 제시합니다. */
    if (results.length && results.length < 3) {
      const base = results[0].ids.slice();
      const variants = [];
      const variantSeen = {};
      for (let slot = 0; slot < base.length; slot += 1) {
        candidates.forEach(function (id) {
          if (base.indexOf(id) !== -1) return;
          const trial = base.slice();
          trial[slot] = id;
          if (!validBoots(trial)) return;
          if (validateBuild(trial).errors.length) return;
          const key = uniqueBuildKey(trial);
          if (variantSeen[key] || seen[key]) return;
          variantSeen[key] = true;
          const result = evaluate(trial);
          variants.push({ ids: trial, score: result.score, metrics: result.metrics, gold: trial.reduce(function (sum, itemId) { return sum + itemGold(itemId); }, 0) });
        });
      }
      variants.sort(function (a, b) { return b.score - a.score; });
      variants.forEach(function (variant) {
        if (results.length >= 3) return;
        results.push(variant);
      });
      results.sort(function (a, b) { return b.score - a.score; });
    }

    return results.slice(0, 3);
  }

  function findFlow(id) {
    return FLOWS.find(function (flow) { return flow.id === id; }) || FLOWS[3];
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    LEVELS: LEVELS,
    BASE: BASE,
    FLOWS: FLOWS,
    SPELLS: SPELLS,
    spellById: findSpell,
    normalizeSummoner: normalizeSummoner,
    compareSpells: compareSpells,
    RUNES: RUNES,
    RUNE_BY_ID: RUNE_BY_ID,
    RUNE_PRESETS: RUNE_PRESETS,
    BUILD_PRESETS: BUILD_PRESETS,
    ITEM_FX: ITEM_FX,
    defaultState: defaultState,
    normalizeState: normalizeState,
    loadState: loadState,
    saveState: saveState,
    zeroStats: zeroStats,
    addStats: addStats,
    getItemStat: getItemStat,
    getItem: getItem,
    itemGold: itemGold,
    itemCat: itemCat,
    validateBuild: validateBuild,
    EVOLUTION_LINES: EVOLUTION_LINES,
    ACTIVE_IDS: ACTIVE_IDS,
    runeStats: runeStats,
    runeCounts: runeCounts,
    runePresetId: runePresetId,
    applyRunePreset: applyRunePreset,
    flowById: findFlow,
    flowStats: flowStats,
    computeLevel: computeLevel,
    computeAll: computeAll,
    buildScore: buildScore,
    optimize: optimize,
    itemName: itemName
  };
})();
