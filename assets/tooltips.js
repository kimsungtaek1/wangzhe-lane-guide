/* 왕자영요 — 영웅·아이템·스킬·효과 호버 말풍선 (heroes/*.html 전용) */
(function () {
  'use strict';

  var DATA = window.GAME_TIPS || { heroes: {}, items: {} };
  var HEROES = DATA.heroes || {};
  var ITEMS = DATA.items || {};

  var script = document.currentScript;
  var root = script && script.src ? new URL('../', script.src).href : new URL('../', location.href).href;
  function asset(path) { return new URL(path, root).href; }

  var pageHeroId = (location.pathname.match(/\/heroes\/(\d+)\.html$/) || [])[1] || null;
  var pageHero = pageHeroId ? HEROES[pageHeroId] : null;

  /* ── 이 페이지의 스킬 목록 ───────────────────────────── */
  var PAGE_SKILLS = [];
  var skillRows = document.querySelectorAll('#content .skill-list .skill-row');
  for (var si = 0; si < skillRows.length; si++) {
    var row = skillRows[si];
    var nameEl = row.querySelector('h3');
    if (!nameEl) continue;
    var tags = [];
    var tagEls = row.querySelectorAll('.skill-tags span');
    for (var ti = 0; ti < tagEls.length; ti++) tags.push(tagEls[ti].textContent.trim());
    PAGE_SKILLS.push({
      key: (row.querySelector('.skill-key') || {}).textContent ? row.querySelector('.skill-key').textContent.trim() : '',
      name: nameEl.textContent.trim(),
      meta: (row.querySelector('.skill-meta') || {}).textContent ? row.querySelector('.skill-meta').textContent.trim() : '',
      desc: (row.querySelector('.skill-desc') || {}).textContent ? row.querySelector('.skill-desc').textContent.trim() : '',
      tags: tags,
      icon: pageHeroId ? asset('images/skills/' + pageHeroId + '/' + si + '.webp') : ''
    });
  }

  /* ── 검색어 사전 ─────────────────────────────────────── */
  var terms = new Map();
  var tokens = [];

  function addTerm(text, info) {
    if (!text) return;
    if (terms.has(text)) return;
    terms.set(text, info);
    tokens.push(text);
  }

  function isCJK(ch) {
    return /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(ch || '');
  }
  function isHangul(ch) {
    return /[\uAC00-\uD7A3\u1100-\u11FF]/.test(ch || '');
  }
  function isParticle(ch) {
    return /^[은는이가의을를과와도만에로으라나보다]$/.test(ch || '');
  }

  /* 영웅: 元流之子 다섯 유형은 이 페이지의 유형으로 연결 */
  Object.keys(HEROES).forEach(function (id) {
    var hero = HEROES[id];
    if (id !== '581' && hero.variant) return; // 582~585는 元流之子 하나로 처리
    var resolved = id;
    if (id === '581' && pageHero && pageHero.variant) resolved = pageHeroId;
    addTerm(hero.name, { type: 'hero', id: resolved, lang: hero.name.length === 1 ? 'cjk1' : 'cjk' });
  });

  /* 元流之子의 한국어 표기 */
  var yuanId = (pageHero && pageHero.variant) ? pageHeroId : '581';
  addTerm('원류지자', { type: 'hero', id: yuanId, lang: 'ko' });

  /* 이 페이지 영웅의 한국어 별칭 (예: 东皇太一 → 동황태일) */
  if (pageHero && pageHero.ko) {
    addTerm(pageHero.ko, {
      type: 'hero',
      id: pageHeroId,
      lang: pageHero.ko.length === 1 ? 'ko1' : 'ko'
    });
  }

  /* 아이템 */
  Object.keys(ITEMS).forEach(function (id) {
    var item = ITEMS[id];
    if (item.name === '운석') return; // 스킬 설명의 '운석(유성)'과 혼동 방지
    addTerm(item.name, { type: 'item', id: id, lang: item.name.length === 1 ? 'ko1' : 'ko' });
  });

  /* 스킬: 이 페이지 영웅의 스킬만. 너무 흔한 단어는 제외. */
  var SKILL_STOP = new Set([
    '목표', '짧은', '처형', '암살', '탈출', '사냥', '분노', '회전', '달빛',
    '나비', '사고', '무적의', '횡포한', '깃발', '노래하다', '무심코', '천둥'
  ]);
  PAGE_SKILLS.forEach(function (skill, index) {
    if (!skill.name) return;
    addTerm(skill.name, { type: 'skill', id: index, lang: 'ko', stop: SKILL_STOP.has(skill.name) });
  });

  /* 효과: 이름에 마우스를 올리면 설명과 이 페이지 스킬의 실제 수치를 보여줌 */
  var EFFECTS = {
    slow: { name: '느려지는 효과', surfaces: ['느려지는 효과', '느려지게 하기', '느려집니다', '느려지게 합니다', '느려지게 만듭니다', '느려집니다'], desc: '맞은 사람의 이동 속도를 줄여요. 스킬은 그대로 쓸 수 있어요.', detail: '몇 %·몇 초인지는 스킬마다 달라요. 아래 이 영웅의 실제 수치를 보세요.' },
    control: { name: '움직임을 막는 효과', surfaces: ['움직임을 막는 효과', '움직임을 막는 기술', '움직임 막기'], desc: '기절·띄우기·스킬 금지처럼 행동을 막는 효과를 통틀어 부르는 말이에요.', detail: '막는 방식에 따라 움직임만, 스킬만, 둘 다 막을 수 있어요.' },
    knockup: { name: '공중에 띄우는 공격', surfaces: ['공중에 띄우는 공격', '띄워 올립니다', '띄워 올린', '공중으로 띄워', '띄워 올리게', '공중으로 띄우는'], desc: '상대를 공중에 띄워서 그 동안은 움직이거나 스킬을 못 쓰게 해요.', detail: '떨어진 뒤 아주 짧게 멈추는 시간이 남는 경우가 많아요.' },
    charm: { name: '홀리는 효과', surfaces: ['홀리는 효과', '매혹'], desc: '홀려서 멋대로 움직이게 하거나 행동을 제한해요.' },
    silence: { name: '스킬 금지', surfaces: ['스킬 금지', '침묵'], desc: '스킬만 못 쓰게 해요. 이동과 평타는 가능해요.', detail: '몇 초인지는 스킬마다 달라요.' },
    suppress: { name: '붙잡기', surfaces: ['붙잡기', '제압'], desc: '움직임·스킬·평타를 전부 막고, 보통 풀어버리는 효과로는 풀리지 않아요.', detail: '몇 초인지는 스킬마다 달라요. 아래 실제 수치를 보세요.' },
    petri: { name: '돌 굳히기', surfaces: ['돌로 굳히기', '돌 굳히기', '돌 굳히기시킵니다', '돌 굳히기됩니다'], desc: '돌로 굳혀서 움직임과 스킬을 막아요.' },
    taunt: { name: '나를 때리게 하기', surfaces: ['나를 때리게 하는', '나를 때리게 하기', '도발'], desc: '강제로 이 영웅을 공격하게 만들어요.' },
    blind: { name: '앞 못 보기', surfaces: ['앞 못 보기', '실명'], desc: '평타가 피해를 주지 못하고, 스킬 투사체가 엉뚱한 데로 빗나가기도 해요.' },
    root: { name: '묶기', surfaces: ['묶기', '묶어', '묶입니다', '묶는 효과'], desc: '이동만 못 하게 묶는 효과예요. 스킬과 평타는 쓸 수 있어요.' },
    freeze: { name: '얼어붙음', surfaces: ['얼어붙음', '얼어붙은', '얼어붙습니다', '빙결', '동결'], desc: '얼려서 움직임과 스킬을 막아요.', detail: '얼음 표시가 쌓여서 발동하는 경우가 많아요.' },
    immune: { name: '안 통하는 상태', surfaces: ['안 통하는 상태', '면역'], desc: '특정 피해나 효과를 무시해요.', detail: '예: 어떤 스킬은 2초간 물리 피해를 아예 받지 않기도 해요.' },
    cleanse: { name: '안 통하거나 풀기', surfaces: ['안 통하거나 풀기', '해제합니다', '해제됩니다', '해제하고', '해제', '정화'], desc: '효과가 통하지 않거나, 걸린 방해 효과를 풀어버리는 능력을 묶은 말이에요.' },
    mark: { name: '표시', surfaces: ['표시 남기기', '표시된', '표시', '표식', '마크', '인장'], desc: '공격·스킬로 적에게 남는 표시예요. 조건이 쌓이면 터져서 추가 피해나 방해 효과를 줘요.', detail: '몇 번 쌓이면 터지는지는 스킬마다 달라요. 아래 실제 수치를 보세요.' },
    stack: { name: '쌓기', surfaces: ['쌓아서 강해지기', '쌓이는 효과', '쌓입니다', '쌓이면', '쌓기', '중첩됩니다', '중첩되어', '중첩된', '중첩'], desc: '같은 효과를 여러 번 쌓는 거예요. 정해진 횟수에 닿으면 강해져요.', detail: '예: 3번, 4번, 5번 쌓이면 강해지는 스킬이 많아요.' },
    shield: { name: '보호막', surfaces: ['피해 막기', '보호막', '방패'], desc: '피해를 대신 막아주는 임시 체력이에요. 보호막이 다 닳으면 그 뒤부터는 체력이 줄어요.', detail: '양은 스킬마다 달라요. 아래 이 영웅의 실제 수치를 보세요.' },
    heal: { name: '회복', surfaces: ['체력 회복', '회복합니다', '회복됩니다', '회복', '치유'], desc: '잃은 체력을 되돌리는 효과예요.', detail: '흡혈은 입힌 피해에 비례해서 회복해요.' },
    aoe: { name: '넓은 범위', surfaces: ['넓은 범위'], desc: '한 사람만이 아니라 넓은 범위의 적에게 피해나 효과를 주는 공격이에요.' },
    mobility: { name: '빠른 이동', surfaces: ['빠른 이동', '이동 스킬'], desc: '순간적으로 거리를 좁히거나 벌리는 이동 스킬이에요.' },
    attackSpeed: { name: '평타 속도', surfaces: ['평타 속도', '공격 속도'], desc: '평타를 치는 속도가 빨라지는 효과예요.', detail: '몇 % 빨라지는지는 스킬마다 달라요. 아래 실제 수치를 보세요.' },
    hpScale: { name: '체력 비례', surfaces: ['체력 많을수록 세짐', '최대 체력 비례'], desc: '피해나 회복이 체력에 비례해서 커지는 효과예요. 최대 체력이 높을수록 세져요.' },
    hpScaleLow: { name: '잃은 체력 비례', surfaces: ['잃은 체력 비례', '잃은 체력'], desc: '대상의 체력이 낮을수록 피해가 커져요. 마무리 피해라고 생각하면 쉬워요.' },
    trueDamage: { name: '방어 무시 피해', surfaces: ['방어 무시 피해', '진실 피해', '고정 피해', '고정(진실) 피해'], desc: '방어력과 마법 방어를 무시하는 피해예요. 방어만 믿으면 아파요.' },
    formChange: { name: '모습 바꾸기', surfaces: ['모습 바꾸기', '형태 전환'], desc: '스킬로 공격 방식이나 모습이 바뀌는 거예요.' },
    summon: { name: '부르기·갈라지기', surfaces: ['부르기·갈라지기', '갈라진 몸', '소환물', '분신'], desc: '본체가 아닌 소환물이나 갈라진 몸이 공격하거나 대신 맞아줘요. 본체를 찾는 게 핵심이에요.' },
    stiff: { name: '짧게 멈추는 상태', surfaces: ['짧게 멈추는 상태'], desc: '아주 짧게 행동이 멈추는 상태예요. 눈에 잘 안 보이지만, 그 틈이 잡을 타이밍인 경우가 많아요.' },
    disarm: { name: '무장 해제', surfaces: ['무장 해제'], desc: '평타만 못 치게 해요. 스킬은 쓸 수 있어요.', detail: '盘古는 2스킬·궁극기 모두 2초예요.' },
    stun: { name: '기절', surfaces: ['기절', '기절시킵니다', '기절시키고', '기절합니다', '기절하고'], desc: '움직임과 스킬을 전부 막아요. 맞는 동안은 아무것도 못 해요.', detail: '보통 0.5~1초 동안이에요. 이 영웅의 실제 시간은 아래를 보세요.' },
    empowered: { name: '강한 평타', surfaces: ['강한 평타', '강화 평타', '강화 기본 공격', '강화되는 기본 공격'], desc: '다음 평타 한 대가 강해지는 효과예요.' },
    damageReduction: { name: '받는 피해 줄이기', surfaces: ['받는 피해 줄이기', '피해 감소', '피해량 감소'], desc: '받는 피해를 일정 비율로 줄여요. 방어력과는 별도로 계산돼요.' },
    invincible: { name: '무적', surfaces: ['무적'], desc: '피해 자체를 받지 않아요.' },
    lifesteal: { name: '흡혈', surfaces: ['흡혈'], desc: '입힌 피해에 비례해서 체력을 회복해요.' },
    penetration: { name: '관통', surfaces: ['관통', '관통력'], desc: '방어력·마법 방어의 일부를 무시해요.' },
    execute: { name: '처형', surfaces: ['처형'], desc: '체력이 낮은 적을 마무리하는 피해·효과예요. 체력이 낮을 때는 싸우지 말고 빠져요.' },
    crit: { name: '치명타', surfaces: ['큰 피해 확률', '치명타율', '치명타 확률', '치명타'], desc: '일정 확률로 피해가 크게 커지는 효과예요.' },
    pull: { name: '끌어당기기', surfaces: ['끌어당기기', '끌어당깁니다', '끌어당겨', '끌어당기는', '끌기', '당기기'], desc: '적을 강제로 이쪽이나 지정한 위치로 당겨요.' },
    knockback: { name: '밀치기', surfaces: ['밀치기', '밀어내기', '밀치고', '밀어냅니다', '밀어내고', '밀어낸', '밀쳐냅니다', '밀쳐내고'], desc: '적을 강제로 밀어내요. 벽에 부딪히면 추가 효과가 붙기도 해요.' }
  };
  Object.keys(EFFECTS).forEach(function (id) {
    EFFECTS[id].surfaces.forEach(function (text) {
      addTerm(text, { type: 'effect', id: id, lang: 'ko' });
    });
  });

  function heroAllowed(def) {
    if (def.hero547 && pageHeroId !== '547') return false;
    if (def.hero) {
      var list = Array.isArray(def.hero) ? def.hero : [def.hero];
      if (list.indexOf(pageHeroId) < 0) return false;
    }
    return true;
  }

  /* ── 영웅 전용 용어: 해당 영웅 페이지에서만 씁니다 ─────── */
  /* 공통 용어보다 먼저 등록해, 에너지·마나처럼 영웅마다 뜻이 다른 말은 전용 설명이 우선합니다. */
  var HERO_TERMS = {
    fightingSpirit105: { name: '투지', surfaces: ['투지'], hero: '105', desc: '전투에 들어가면 쌓이는 투지예요. 높을수록 받는 피해가 줄고, 넘치면 공격 속도가 올라가요. 전투에서 벗어나면 서서히 줄어요.' },
    mechPanda114: { name: '메커니즘 팬더', surfaces: ['메커니즘 팬더'], hero: '114', desc: '2스킬·궁극기에서 조종하는 기계 팬더예요. 발톱으로 때리거나 팔을 벌려 회전하며 공격해요.' },
    shadowServant121: { name: '그림자 하인', surfaces: ['그림자 하인', '섀도우 서번트', '그림자 서번트'], hero: '121', desc: '芈月가 부르는 그림자 하인이에요. 근처 적을 공격하며 체력을 회복해줘요.' },
    shadowPower121: { name: '그림자 힘', surfaces: ['그림자 힘', '섀도우 파워'], hero: '121', desc: '그림자 하인을 부르면 얻는 힘예요. 이동 속도와 치유 효과가 올라가요.' },
    fangtian123: { name: '방천화극', surfaces: ['방천화극'], hero: '123', values: true, limit: 1, desc: '吕布의 무기예요. 스킬이 적 영웅을 맞히면 무기에 마법이 부여돼 고정 피해를 주고, 맞힐 때마다 체력을 회복해요.' },
    enchant123: { name: '마법 부여', surfaces: ['마법에 걸린', '마법 부여'], hero: '123', desc: '무기에 마법이 걸린 상태예요. 이때 공격은 고정 피해를 주고 맞힐 때마다 체력을 회복해요.' },
    puppet125: { name: '인형', surfaces: ['인형'], hero: '125', desc: '본체처럼 장비 효과를 이어받는 꼭두각시 인형이에요. 인형을 조종해 싸우므로 본체를 찾는 게 핵심이에요.' },
    heavyForce130: { name: '헤비 포스', surfaces: ['헤비 포스'], hero: '130', desc: '스킬을 쓰면 쌓이는 힘이에요. 다음 평타를 쓸 때 소모해 강화된 공격이 돼요.' },
    duel130: { name: '삶과 죽음의 대결', surfaces: ['삶과 죽음의 대결'], hero: '130', desc: '궁극기로 지정한 대상과의 대결 표식이에요. 대결이 끝날 때까지 회복이 미뤄져요.' },
    agility133: { name: '민첩', surfaces: ['민첩성', '민첩 효과', '민첩'], hero: '133', desc: '평타를 맞힐 때마다 쌓이는 단계예요. 쌓일수록 공격 속도와 이동 속도가 올라가요. 최대 5개까지 쌓여요.' },
    tokens133: { name: '토큰', surfaces: ['토큰'], hero: '133', desc: '1·2스킬로 던지는 동전 모양 공격체예요. 파란색 토큰은 느려지는 효과를 줘요.' },
    cards133: { name: '파란색·빨간색 카드', surfaces: ['파란색 카드', '빨간색 카드'], hero: '133', desc: '세 번째 평타에서 무작위로 쓰는 카드 공격이에요.' },
    energy137: { name: '에너지', surfaces: ['에너지'], hero: '137', desc: '기본 80포인트를 갖고 시작하는 에너지예요. 스킬 범위 안에서 스킬을 쓰거나 적·몬스터를 처치하면 회복해요.' },
    shadowFang137: { name: '그림자 송곳니', surfaces: ['그림자 송곳니'], hero: '137', desc: '스킬을 해제하면 활성화되는 그림자 상태예요. 이동 속도가 올라가요.' },
    rebuke139: { name: '질책', surfaces: ['질책'], hero: '139', desc: '평타를 맞힐 때마다 쌓이는 수치예요. 가득 차면 이동·공격 속도가 오르고 고정 피해가 붙어요.' },
    chargeStance140: { name: '돌격 자세', surfaces: ['돌격 자세'], hero: '140', desc: '계속 이동하면 들어가는 자세예요. 평타와 스킬이 밀쳐내는 돌격 공격으로 바뀌어요.' },
    swordForms154: { name: '중검·경검', surfaces: ['중검', '경검'], hero: '154', desc: '무거운 검과 가벼운 검 형태예요. 스킬을 쓰면 형태가 바뀌어요.' },
    laurel155: { name: '월계수 표식', surfaces: ['월계수 표시', '월계수 무늬', '월계수 마크', '월계수'], hero: '155', desc: '적중하면 쌓이는 월계수 표식이에요. 쌓이면 에너지가 차고 강화 평타·잎사귀 공격이 돼요.' },
    energy155: { name: '에너지', surfaces: ['에너지'], hero: '155', desc: '평타를 맞히면 쌓이는 에너지예요. 가득 차면 빠르게 날며 강화 평타를 얻어요.' },
    instinct170: { name: '전투 본능', surfaces: ['전투 본능'], hero: '170', desc: '탄환을 맞힐 때마다 쌓이는 본능 수치예요. 쌓일수록 물리 관통력이 올라가요. 최대 12개까지 쌓여요.' },
    flywheel173: { name: '플라이휠', surfaces: ['플라이휠'], hero: '173', desc: '던졌다가 유령처럼 나타나 잡는 날아다니는 바퀴예요. 궁극기에서는 지정 위치를 굴러다니며 칼날 폭풍을 만들어요.' },
    flyingSword182: { name: '비검', surfaces: ['비검', '날아오는 검'], hero: '182', desc: '1·3스킬로 날리는 두 자루의 검(남검·여검)이에요. 두 검 다 맞히면 검 에너지가 쌓여요.' },
    swordEnergy182: { name: '검 에너지', surfaces: ['검 에너지'], hero: '182', desc: '남검·여검이 맞힐 때마다 쌓이는 에너지예요. 쌓인 검 에너지 하나마다 추가 마법 피해를 줘요.' },
    swordPile182: { name: '검무덤', surfaces: ['검무덤', '검 무덤', '검무더기'], hero: '182', desc: '2스킬로 미는 검 더미 구역이에요. 그 구역에 맞은 적은 뒤로 밀리고 마법 방어가 줄어요.' },
    darkOrb187: { name: '암흑 에너지체', surfaces: ['암흑 에너지체', '암흑 에너지 몸체', '에너지체'], hero: '187', desc: '주변에 만들어 두는 검은 에너지 덩어리예요. 닿은 적에게 피해를 주고 회복해줘요. 최대 3개까지 둘 수 있어요.' },
    obsidianDragon187: { name: '흑요석 드래곤', surfaces: ['흑요석 드래곤'], hero: '187', desc: '암흑 에너지체를 모두 써서 부르는 궁극기 충격파예요.' },
    weakState194: { name: '약한 상태', surfaces: ['약한 상태'], hero: '194', desc: '죽을 뻔하다 회복한 뒤 잠깐 약해진 상태예요. 방어력이 줄고, 주변 비콘 3개를 모아 회복해야 해요.' },
    beacon194: { name: '비콘', surfaces: ['비콘'], hero: '194', desc: '주변에 생기는 회복 표식이에요. 아군이 닿으면 체력을 회복해요.' },
    charge194: { name: '충전', surfaces: ['충전', '차징'], hero: '194', desc: '기둥을 들어 올려 힘을 모으는 순간이에요. 다 모으면 땅에 내리쳐 피해를 줘요.' },
    visionDevice196: { name: '비전 장치', surfaces: ['비전 장치'], hero: '196', desc: '바닥에 박는 시야 장치예요. 최대 3개까지 둘 수 있고 적 위치 확인을 줘요.' },
    ambush196: { name: '매복', surfaces: ['매복'], hero: '196', desc: '가만히 있으면 쌓이는 매복 효과예요. 쌓일수록 물리 관통력이 올라가요. 최대 5개까지 쌓여요.' },
    snipe196: { name: '저격', surfaces: ['저격'], hero: '196', desc: '멀리서 조준해 한 발을 쏘는 공격이에요. 조준하는 2초 동안 방향을 틀 수 있어요.' },
    chess197: { name: '체스', surfaces: ['체스 말', '체스판', '체스 배열', '체스 대형', '체스'], hero: '197', desc: '바둑판처럼 놓는 체스 말과 판이에요. 가까이 있는 체스 말끼리 모여 적을 끌어당겨요.' },
    umbrella199: { name: '종이우산', surfaces: ['종이우산', '우산'], hero: '199', desc: '던져 둔 종이우산 위치로 다시 스킬을 쓰면 되돌아가는 우산이에요. 우산이 없는 동안 이동 속도와 평타 속도가 올라가요.' },
    maple199: { name: '메이플 표시', surfaces: ['메이플의 표시', '메이플 표시'], hero: '199', desc: '평타로 쌓는 단풍 표식이에요. 4겹이 쌓이면 주변 적에게 폭발해요.' },
    link501: { name: '연결·소울 체인', surfaces: ['연결', '소울 체인'], hero: '501', desc: '마법 무기로 아군·적과 연결하는 효과예요. 아군은 강화·회복, 적은 약화·피해로 달라져요.' },
    forms502: { name: '호랑이·인간 형태', surfaces: ['호랑이 형태', '인간 형태'], hero: '502', desc: '호랑이 자세와 인간 자세예요. 자세에 따라 물어뜯는 근접 공격과 기공 파동 원거리 공격으로 바뀌어요.' },
    energy502: { name: '에너지', surfaces: ['에너지'], hero: '502', desc: '평타와 스킬 적중으로 회복되는 스킬 자원이에요.' },
    energy503: { name: '에너지', surfaces: ['에너지'], hero: '503', desc: '평타·스킬을 맞힐 때마다 쌓이는 에너지예요. 최대 90까지 모을 수 있어요.', detail: '30 이상이면 강화 스킬을 쓸 수 있고, 쓸 때 30을 써요. 강화하면 피해와 회복이 강해져요.' },
    attach505: { name: '소유·빙의', surfaces: ['소유', '빙의', '부착'], hero: '505', desc: '아군 영웅 몸에 붙는 빙의 상태예요. 붙은 아군에게 방패를 주고 강화해요. 방패가 부서지면 떨어져 나와요.' },
    deer505: { name: '사슴 정령', surfaces: ['사슴 정령', '사슴령', '사슴 정신'], hero: '505', desc: '방해 효과를 맞으면 변하는 사슴 상태예요. 공격할 수 없지만 스킬 대기 시간이 초기화돼요.' },
    forms507: { name: '광신·암신', surfaces: ['광신', '암신'], hero: '507', desc: '빛 형태와 어둠 형태 이름이에요. 궁극기로 형태가 바뀌며 스킬이 달라져요.' },
    stoneShield509: { name: '돌 방패', surfaces: ['돌 방패', '돌방패'], hero: '509', desc: '앞에 세우는 돌 방패예요. 날아오는 공격을 막고 맞을 때마다 내구도가 닳아요.' },
    durability509: { name: '내구도', surfaces: ['내구도'], hero: '509', desc: '방패가 버티는 양이에요. 피해를 막을 때마다 닳고, 다 닳으면 방패가 없어져요.' },
    energy509: { name: '에너지', surfaces: ['에너지'], hero: '509', desc: '스킬을 맞히면 회복되는 방패 자원이에요.' },
    unyielding510: { name: '불굴', surfaces: ['불굴'], hero: '510', desc: '피해를 받거나 스킬을 맞힐 때마다 쌓이는 효과예요. 쌓일수록 방어력이 올라가요. 최대 10겹까지 쌓여요.' },
    ship510: { name: '배·항해', surfaces: ['배', '항해'], hero: '510', desc: '궁극기로 올라타는 배예요. 벽이나 적에게 부딪힐 때까지 앞으로 항해하고 폭발해요.' },
    mana515: { name: '마나', surfaces: ['마나'], hero: '515', desc: '받는 피해의 60%를 먼저 막는 자원예요. 마나가 높을수록 피해가 세지고, 가득 차면 피해가 2배까지 올라가요.' },
    coldSpear518: { name: '콜드 라이트 건', surfaces: ['콜드 라이트 건', '콜드휘포', '냉화창', '콜드 파이어 건', '창을 회수'], hero: '518', desc: '던져서 땅에 꽂아 두는 창이에요. 가까이 가면 다시 집어 들고 다음 평타를 강화해요. 창을 주우면 이동 속도가 오르고 스킬 대기 시간이 줄어요.' },
    dragonSoul519: { name: '드래곤 소울·백룡', surfaces: ['드래곤 소울', '용의 영혼', '화룡혼', '수룡혼', '풍룡혼', '백룡', '진룡설검'], hero: '519', desc: '스킬을 쓰면 검지에 쌓이는 용의 영혼 표식이에요. 다음 강화 평타에서 소모해 추가 공격·회복·이동 속도를 줘요. 궁극기로는 백룡 모습이 돼 하늘을 날아다녀요.' },
    realm521: { name: '차원·환상', surfaces: ['환상', '차원', '격리'], hero: '521', desc: '궁극기로 들어가는 1대1 공간이에요. 그 안에서는 스킬 대기 시간이 50% 줄어요.' },
    moonDisc521: { name: '디스크', surfaces: ['디스크'], hero: '521', desc: '뒤에 떠 있는 달 디스크예요. 스킬을 쓰면 하나씩 쓰고, 다 쓰면 스킬이 초기화돼요.' },
    starPower522: { name: '별의 힘', surfaces: ['별의 힘', '스타컷', '별 컷'], hero: '522', desc: '스킬을 맞히면 쌓이는 별의 힘이에요. 발현되면 다음 스킬이 강화되고, 다 쓰면 강화 평타가 돼요.' },
    timeReturn522: { name: '되돌아가기', surfaces: ['2초 전 위치로 돌아오고', '되돌아가기', '회귀'], hero: '522', desc: '궁극기를 쓰면 2초 전 위치로 되돌아가는 이동이에요. 600 거리까지만 돌아갈 수 있어요.' },
    rage524: { name: '분노·흥분 상태', surfaces: ['분노 수치', '분노 값', '퓨리 포인트', '흥분 상태'], hero: '524', desc: '평타·스킬을 맞히면 쌓이는 분노예요. 최대치에 도달하면 흥분 상태가 돼 스킬이 강화돼요.' },
    troops527: { name: '병력', surfaces: ['병력', '병사'], hero: '527', desc: '스킬을 맞히거나 방어 자세를 취하면 쌓이는 병력 힘예요. 궁극기로는 병사 4명을 불러요.' },
    defenseStance527: { name: '방어태세', surfaces: ['방어태세', '방어 자세'], hero: '527', desc: '방패를 올리고 서는 자세예요. 정면에서 받는 피해가 줄고, 평타가 병력을 소모한 충전 강타가 돼요.' },
    prey528: { name: '먹이', surfaces: ['영웅 먹잇감', '먹이'], hero: '528', desc: '체력이 30% 미만인 적을 가리키는 표식이에요. 먹이에게는 추가로 고정 피해를 줘요.' },
    dive528: { name: '잠수', surfaces: ['잠수', '물에 잠긴'], hero: '528', desc: '물속에 잠긴 상태예요. 강 지역에서는 제한 없이 오래 가고, 이동 속도가 올라가요.' },
    mirror531: { name: '거울상·거울 공간', surfaces: ['거울상', '거울 공간', '파편화'], hero: '531', desc: '본체와 함께 싸우는 거울 분신이에요. 본체 동작을 복사하고, 궁극기 거울 공간에서는 본체와 위치를 바꿔요. 두 종류 표식을 동시에 맞힌 적에게는 파편화가 발동해요.' },
    companion533: { name: '동물 동료', surfaces: ['동물 동료'], hero: '533', desc: '함께 다니며 같이 공격하는 동물 친구예요. 공격할 때마다 이동 속도가 오르고 함께 때려요.' },
    mount533: { name: '탈것·추추', surfaces: ['탈것', '추추'], hero: '533', desc: '굴러다니는 공 형태의 탈것이에요. 궁극기로 따로 굴려 보내 싸우게 하고 다시 불러올 수 있어요.' },
    fireflyPower534: { name: '반딧불의 힘', surfaces: ['반딧불의 힘'], hero: '534', desc: '시간이 지나며 쌓이는 힘 층수예요. 최대 9층까지 쌓이고, 이 힘으로 스킬 범위와 치유가 커져요.' },
    firefly534: { name: '반딧불이·빛의 풀', surfaces: ['반딧불이', '빛의 풀', '광초', '가벼운 풀'], hero: '534', desc: '날려 보내 적에게 마법 피해를 주거나 아군을 회복하는 벌레예요. 빛의 풀은 반딧불이를 쏘고 밟은 적 위치를 드러내요.' },
    thunder537: { name: '천둥 파워·천둥왕', surfaces: ['천둥 파워', '천둥왕'], hero: '537', desc: '평타를 맞힐 때마다 쌓이는 천둥 힘이에요. 최대 6포인트가 되면 발동해 스킬이 강화돼요. 궁극기로는 천둥왕으로 변신해요.' },
    spearIntent538: { name: '창 의도', surfaces: ['창 의도', '창의향', '스피어 인텐트'], hero: '538', desc: '스킬을 쓰면 쌓이는 창 의도예요. 평타할 때 모두 소모해 다음 스킬을 강화해요.' },
    rebirthSeal540: { name: '환생의 인장', surfaces: ['환생의 인장'], hero: '540', desc: '큰 피해를 막아 주는 인장이에요. 최대 체력 5%를 넘는 단일 피해는 40% 줄어요.' },
    parry544: { name: '패링·흡수 자세', surfaces: ['패링', '흡수 자세'], hero: '544', desc: '날아오는 공격을 받아내는 자세예요. 첫 방해 효과를 막아 반격하고, 궁극기 회오리바람은 피해를 흡수해 돌려줘요.' },
    energy544: { name: '에너지·기운', surfaces: ['에너지', '기운'], hero: '544', desc: '평타를 쓸 때마다 차오르는 에너지예요. 가득 차면 회진(돌진 강화)이 나가요.' },
    smoke545: { name: '연막', surfaces: ['연막탄', '연막'], hero: '545', desc: '연기를 뿌려 그 안에 있는 아군을 투명하게 숨기는 폭탄이에요.' },
    sandBoat548: { name: '모래배', surfaces: ['모래배', '모래 보트', '샌드 보트'], hero: '548', desc: '타고 다니며 공격하는 모래 배예요. 평타를 길게 누르면 빠르게 출발하고, 탭하면 표류하며 쏴요.' },
    sandstorm548: { name: '모래폭풍', surfaces: ['모래폭풍'], hero: '548', desc: '궁극기로 만든 모래 회오리 구역이에요. 적을 중심으로 끌어당기고 강화 평타로 폭발시켜요.' },
    slyHand550: { name: '교활한 손', surfaces: ['교활한 손', '스니키 핸드', '슬라이 핸드'], hero: '550', desc: '에너지가 가득 차면 얻는 강한 평타예요. 맞힌 적의 장비를 잠시 훔쳐 아군에게 나눠줄 수 있어요.' },
    flyingBlade558: { name: '날아오는 칼날', surfaces: ['날아오는 칼날', '플라잉 블레이드'], hero: '558', desc: '멀리 있을 때 던지는 칼날이에요. 되돌아오면 잡아 다시 던지거나 앞으로 가속해요.' },
    feather558: { name: '깃털 칼날·광란 상태', surfaces: ['깃털 칼날', '광란 상태'], hero: '558', desc: '주변 적에게 무작위로 날리는 깃털 칼날이에요. 맞으면 표시가 쌓이고, 마지막 깃털이 끝나면 광란 상태로 속도가 올라가요.' },
    undying558: { name: '불굴', surfaces: ['불굴'], hero: '558', desc: '궁극기로 얻는 임시 체력 상태예요. 임시 체력이 다하기 전에는 죽지 않아요.' },
    stance563: { name: '원격·근접 상태', surfaces: ['원격 상태', '근접 상태'], hero: '563', desc: '가까운 적이 있으면 근접, 없으면 원격으로 싸우는 상태예요. 상태마다 공격 방식이 바뀌어요.' },
    timeRecord563: { name: '기록 지점', surfaces: ['기록 지점', '5초 전 상태'], hero: '563', desc: '궁극기로 남겨 둔 기록 지점이에요. 자기 타워가 있는 구역이면 5초 전 상태로 되돌아가요.' },
    strength564: { name: '근력', surfaces: ['근력'], hero: '564', desc: '스킬을 쓸 때 소모하는 힘 수치예요. 다 쓰면 앉아서 낚시하며 회복 속도가 빨라져요.' },
    serious564: { name: '심각한 상태', surfaces: ['심각한 상태'], hero: '564', desc: '궁극기로 힘을 회복한 상태예요. 근력 저장 상한이 3블록으로 늘고 가속을 얻어요.' },
    fate577: { name: '운명·금화', surfaces: ['운명', '금화'], hero: '577', desc: '좋은 운명·불운 표식을 맞히면 얻는 금화 보상이에요. 얻으면 강화 평타 준비가 빨라져요.' },
    flow581: { name: '흐름', surfaces: ['"흐름"', '플로우'], hero: ['581', '582', '583', '584', '585'], desc: '유세의 다른 표기예요. 1스킬로 모아 강화 평타와 2스킬·궁극기 재사용에 써요.' },
    harvest646: { name: '수확', surfaces: ['수확'], hero: '646', desc: '표시 대상을 처치해 마무리하는 궁극기예요. 대상이 죽으면 궁극기가 초기화돼요.' },
    ballista111: { name: '발리스타', surfaces: ['발리스타'], hero: '111', desc: '궁극기로 발사하는 대형 석궁 포탄이에요. 적에게 닿거나 먼 거리에 닿으면 폭발해요.' },
    ignite124: { name: '점화', surfaces: ['점화'], hero: '124', desc: '불꽃 표식을 4겹 쌓으면 붙는 점화예요. 4초 동안 계속 불타며 이동 속도가 줄어요.' },
    fireZone124: { name: '화재 지역', surfaces: ['화재 지역', '화재 구역', '불 지역'], hero: '124', desc: '바닥에 남는 불꽃 구역이에요. 안에 있으면 계속 피해를 받고, 바람 지역과 만나면 넓게 퍼져요.' },
    mantra134: { name: '만트라', surfaces: ['만트라'], hero: '134', desc: '스킬을 쓸 때마다 얻는 보호 효과예요. 겹마다 물리 방어가 오르고 최대 3겹까지 쌓여요.' },
    flowerOrb141: { name: '꽃구슬', surfaces: ['꽃구슬'], hero: '141', desc: '휘두르면 날아갔다가 손으로 돌아오는 꽃구슬 투사체예요. 맞히면 스킬 대기 시간이 줄어요.' },
    shockwave148: { name: '충격파', surfaces: ['충격파'], hero: '148', desc: '궁극기로 앞으로 발사하는 충격파예요. 오래 충전할수록 멀리까지 나아가요.' },
    deify148: { name: '신성한 힘 부여', surfaces: ['신성한 힘 부여', '신의 힘 부여', '신격화'], hero: '148', desc: '15레벨에 얻는 일회성 스킬이에요. 팀원을 선택해 신으로 부여하고 레벨 제한을 25까지 뚫어요.' },
    cold152: { name: '냉기', surfaces: ['냉기'], hero: '152', desc: '이동·공격 속도를 줄이는 얼음 효과예요. 얼음 방패를 때리거나 스킬을 맞으면 걸려요.' },
    iceShield152: { name: '얼음 방패', surfaces: ['얼음 방패', '얼음 보호막'], hero: '152', desc: '전투가 끝나면 얻는 얼음 보호막이에요. 때린 적은 냉기를 맞고, 방패가 터지면 주변에 피해를 줘요.' },
    ninjaBee157: { name: '닌자 꿀벌', surfaces: ['닌자 꿀벌'], hero: '157', desc: '5초마다 첫 평타가 날리는 꿀벌 투사체예요. 맞히면 에너지를 회복하고 적을 뒤로 밀어내요.' },
    drawSlash163: { name: '드로우', surfaces: ['드로우 슬래시', '드로우소드', '드로우'], hero: '163', desc: '전투에서 벗어나면 준비되는 뽑은 칼 강화 평타예요. 사거리가 길고 느려지는 효과를 줘요.' },
    madness171: { name: '광기·마종진신', surfaces: ['광기', '마종진신'], hero: '171', desc: '평타·스킬을 쓸 때마다 쌓이는 광기 수치예요. 궁극기로 얻는 마종진신 상태에서는 평타에 추가 피해를 얻어요.' },
    fightingSpirit172: { name: '투혼·무기 형태', surfaces: ['투혼', '방어 상태', '공격 상태', '초살상 상태'], hero: '172', desc: '마법 무기를 맞힐 때마다 쌓이는 투혼이에요. 쌓일수록 공격 속도가 올라가고 상한에 걸리지 않아요. 검·창·활 무기에 따라 형태와 스킬 효과가 바뀌어요.' },
    spearThrust183: { name: '창 찌르기', surfaces: ['창 찌르기'], hero: '183', desc: '다음 평타가 되는 창 찌르기예요. 3번 연속으로 맞히면 관통해 잃은 체력 비례 피해를 줘요.' },
    tripod188: { name: '삼각대·가마솥', surfaces: ['삼각대', '가마솥'], hero: '188', desc: '땅에 부르는 가마솥 삼각대예요. 근처 아군을 회복하고, 궁극기 뒤에는 원하는 삼각대로 순간이동할 수 있어요.' },
    turret192: { name: '포탑 형태', surfaces: ['포탑 형태', '포탑'], hero: '192', desc: '땅에 설치하는 포탑 형태예요. 움직일 수 없지만 방어력이 오르고 평타마다 주변에 폭발 피해를 줘요. 5~7번 평타 뒤에 형태가 풀려요.' },
    mine192: { name: '지뢰', surfaces: ['지뢰'], hero: '192', desc: '바닥에 두는 지뢰예요. 밟으면 피해를 주고 느려지게 해요. 최대 2개까지 둘 수 있어요.' },
    quality198: { name: '품질', surfaces: ['품질', '퀄리티'], hero: '198', desc: '스킬을 쓸 때 얻는 품질 수치예요. 10포인트마다 공격력·방어력이 오르고, 계속 소모돼요.' },
    dreamBubble198: { name: '드림파워버블', surfaces: ['드림파워버블'], hero: '198', desc: '던졌다가 돌아오면 다시 때리는 꿈 거품이에요. 회수하면 품질을 얻고 꿈 폭탄으로 바뀌어요.' },
    catBomb312: { name: '고양이 폭탄', surfaces: ['고양이 폭탄', '폭탄'], hero: '312', desc: '던져 터뜨리는 고양이 폭탄이에요. 총 10개를 갖고 연속으로 던질 수 있고, 시간이 지나며 다시 얻어요.' },
    breath506: { name: '호흡 포인트', surfaces: ['호흡'], hero: '506', desc: '비행과 스킬에 쓰는 호흡 포인트예요. 스킬을 맞히거나 피하면 회복돼요.' },
    wings506: { name: '날개', surfaces: ['날개'], hero: '506', desc: '날개를 펼쳐 나는 비행 상태예요. 날지 않을 때는 1스킬을 쓸 수 없어요.' },
    claw506: { name: '발톱 자국', surfaces: ['발톱 자국'], hero: '506', desc: '맞힐 때마다 쌓이는 발톱 자국 표식이에요. 5겹이 쌓이면 대상이 찢어져요.' },
    longBow508: { name: '장궁', surfaces: ['장궁'], hero: '508', desc: '펼치면 사거리와 공격 간격이 늘어나는 긴 활 자세예요. 쏠 때마다 마나를 씁니다.' },
    residualBlood511: { name: '남은 혈액', surfaces: ['잔여 혈액', '남은 혈액', '혈액량'], hero: '511', desc: '잃은 체력이 잠시 저장되는 혈액이에요. 피해를 입히면 실제 체력으로 바뀌고, 시간이 지나면 줄어들어요.' },
    penInk513: { name: '펜·잉크', surfaces: ['펜', '잉크'], hero: '513', desc: '휘두른 펜 자국이에요. 닿은 적은 피해를 받고, 펜 힘을 건드리면 체력 회복과 강화 평타를 얻어요.' },
    soulChain517: { name: '소울 체인', surfaces: ['소울 체인', '소울체인'], hero: '517', desc: '적의 영혼과 3초 연결되는 사슬이에요. 연결 동안 계속 피해를 주고, 끝나면 추가 마법 피해를 줘요.' },
    deathPath517: { name: '죽음의 길', surfaces: ['죽음으로 가는 길', '생명으로 가는 길', '죽음의 길'], hero: '517', desc: '스킬이 지나간 길이에요. 자신은 그 길을 따라 지형을 무시하고 빠르게 이동할 수 있어요.' },
    veil523: { name: '베일·실', surfaces: ['팬텀 베일', '베일', '실이', '실은'], hero: '523', desc: '1스킬로 던지는 베일과 실이에요. 실로 묶은 적을 스킬을 다시 쓰면 끌어당겨요.' },
    link525: { name: '연결·기계 팔', surfaces: ['연결', '기계 팔'], hero: '525', desc: '기계 팔로 아군·적을 연결하는 효과예요. 아군은 위치 교환으로 이동하고, 적은 팔에 끌려와요.' },
    axe529: { name: '판구도끼·에너지 팔', surfaces: ['판구도끼', '에너지팔', '에너지 팔'], hero: '529', desc: '평타로 쌓아 부수는 도끼예요. 부서지면 에너지 팔 형태로 바뀌어 사거리가 넓어져요.' },
    bleed529: { name: '출혈', surfaces: ['출혈'], hero: '529', desc: '도끼로 때리면 걸리는 출혈이에요. 최대 체력 비례 물리 피해를 계속 줘요.' },
    jadeBlade542: { name: '옥날·답옥비첨', surfaces: ['옥날', '옥검', '비취 칼날', '답옥비첨'], hero: '542', desc: '던졌다가 돌아오는 비취 칼날이에요. 벽을 타고 넘을 때는 답옥비첨으로 옆 벽으로 옮겨가요.' }
  };
  Object.keys(HERO_TERMS).forEach(function (id) {
    var def = HERO_TERMS[id];
    if (!heroAllowed(def)) return;
    def.surfaces.forEach(function (text) {
      addTerm(text, { type: 'term', id: id, lang: 'ko' });
    });
  });

  /* ── 용어: 링 블레이드처럼 설명에서 처음 만나는 말 ─────── */
  /* hero547 항목은 卢雅那 페이지에서만 씁니다. 나머지는 전 영웅 페이지 공통입니다. */
  var TERMS = {
    ringBlade: { name: '링 블레이드', surfaces: ['링 블레이드'], hero547: true, desc: '卢雅那 전용 무기 효과예요. 보유하면 일반 공격으로 방출돼 적이 6초간 절단 상태가 되며 물리 피해를 계속 받아요.', detail: '최대 2개까지 보유해요. 1스킬과 궁극기로 얻고 6초 지속돼요. 노란 게이지로 활성화 상태를 확인해요.' },
    cutting: { name: '절단', surfaces: ['절단'], hero547: true, desc: '링 블레이드가 적을 계속 베는 지속 효과예요. 6초 동안 물리 피해를 줘요.', detail: '적중할 때마다 1스킬 재사용 대기 시간이 0.15초 줄어요. 절단 3회는 일반 공격 1회로 간주돼 절단 대상의 시야를 확보해요. 주변 2차 대상에게는 50% 피해예요.' },
    fireSnake: { name: '불뱀', surfaces: ['불뱀'], hero547: true, desc: '卢雅那가 부르는 불꽃 뱀 형태의 공격이에요. 2스킬에서는 지정 위치에서 卢雅那 쪽으로, 궁극기에서는 지정 방향으로 나아가요.', detail: '경로상의 적에게 마법 피해를 줘요. 2스킬은 느려지는 효과, 궁극기는 앞 못 보기를 붙여요.' },
    fireRain: { name: '불비', surfaces: ['불비'], hero547: true, values: true, desc: '궁극기로 강화된 동안 에너지가 가득 찰 때 주변 무작위 적에게 내리는 불꽃 공격이에요.', detail: '범위 마법 피해와 0.5초 공중에 띄우는 공격을 줘요.' },
    yellowGauge: { name: '노란 게이지', surfaces: ['노란 게이지'], hero547: true, desc: '링 블레이드가 돌고 있을 때 보이는 표시예요.', detail: '게이지가 보이면 절단이 이어지고 있어요. 6초 지속이 끝난 뒤를 노리면 평타 싸움을 피할 수 있어요.' },
    accel: { name: '가속', surfaces: ['가속'], desc: '이동 속도가 빨라지는 효과예요.', detail: '빨라진 동안 거리를 벌리거나 좁히기 쉬워요.' },
    energy547: { name: '에너지', surfaces: ['에너지'], hero547: true, desc: '궁극기로 강화된 동안 절단하거나 공격을 받으면 쌓이는 자원이에요.', detail: '가득 찰 때마다 주변 무작위 적에게 불비가 내려요.' },
    summonPoint: { name: '부르기 지점', surfaces: ['부르기 지점'], hero547: true, desc: '불뱀을 불러낸 지점이에요. 불뱀이 여기서부터 卢雅那 쪽으로 돌아와요.' },
    wallCross: { name: '벽 넘기', surfaces: ['벽 넘기', '벽을 넘어', '벽을 넘을', '벽을 기어'], values: true, limit: 1, desc: '벽을 넘어 이동하는 효과예요. 벽 뒤로 빠져나가거나 반대로 벽 너머로 들어가요.', detail: '벽을 넘을 수 있으면 벽 뒤에 숨어도 안전하지 않아요.' },
    plainAttack: { name: '평타 · 일반 공격', surfaces: ['일반 공격', '기본 공격', '평타'], desc: '스킬이 아닌 기본 공격이에요. 화면에서는 평타, 스킬 설명에서는 일반 공격·기본 공격으로 자주 써요.', detail: '앞 못 보기 상태에서는 일반 공격으로 피해를 줄 수 없어요.' },
    ultimate: { name: '궁극기', surfaces: ['궁극기'], desc: '레벨이 오르면 열리는 최종 스킬이에요. 재사용 대기 시간이 길어 한 번 쓰면 오래 기다려요.' },
    skill1: { name: '1스킬', surfaces: ['1스킬'], desc: '영웅의 첫 번째 스킬이에요. 이름과 수치는 이 페이지 상세 스킬에서 확인할 수 있어요.' },
    skill2: { name: '2스킬', surfaces: ['2스킬'], desc: '영웅의 두 번째 스킬이에요. 이름과 수치는 이 페이지 상세 스킬에서 확인할 수 있어요.' },
    skill3: { name: '3스킬', surfaces: ['3스킬'], desc: '영웅의 세 번째 스킬이에요. 궁극기로 부르기도 해요.' },
    cooldown: { name: '재사용 대기 시간', surfaces: ['재사용 대기 시간', '쿨다운', '재발동'], values: true, limit: 2, desc: '스킬을 다시 쓸 수 있게 될 때까지 기다리는 시간이에요.', detail: '핵심 스킬이 빠진 뒤가 잡을 타이밍인 경우가 많아요.' },
    physDamage: { name: '물리 피해', surfaces: ['물리 피해'], values: true, desc: '물리 공격으로 주는 피해예요. 물리 방어로 줄일 수 있어요.' },
    magicDamage: { name: '마법 피해', surfaces: ['마법 피해'], values: true, desc: '마법 공격으로 주는 피해예요. 마법 방어(마법 저항)로 줄일 수 있어요.' },
    physDefense: { name: '물리 방어', surfaces: ['물리 방어력', '물리 방어'], desc: '물리 피해를 줄이는 방어 수치예요.' },
    magicDefense: { name: '마법 방어 · 마법 저항', surfaces: ['마법 방어력', '마법 방어', '마법 저항'], desc: '마법 피해를 줄이는 방어 수치예요. 이 사이트에서는 마법 저항이라고도 써요.' },
    moveSpeed: { name: '이동 속도', surfaces: ['이동 속도'], values: true, desc: '움직이는 속도예요. 빨라지면 거리를 벌리거나 좁히기 쉬워요.' },
    castSpeed: { name: '시전 속도', surfaces: ['시전 속도'], values: true, desc: '스킬을 쓰는 동작이 빨라지는 정도예요.', detail: '시전 속도가 빠르면 스킬을 먼저 맞히기 쉬워요.' },
    projectile: { name: '투사체', surfaces: ['투사체'], desc: '스킬이나 공격으로 날아가는 공격체예요. 날아가는 동안은 피할 수 있는 경우가 많아요.', detail: '앞 못 보기 상태의 적은 스킬로 만든 투사체가 무작위 방향으로 빗나가요.' },
    rangeDamage: { name: '범위 피해', surfaces: ['범위 마법 피해', '범위 피해'], values: true, desc: '한 대상만이 아니라 넓은 범위의 여러 적에게 주는 피해예요.' },
    minion: { name: '미니언', surfaces: ['미니언', '하수인'], desc: '라인을 따라 전진하는 병사 유닛이에요. 경험치·골드를 주고 타워를 미는 힘도 돼요.', detail: '타워 앞에서 받아 먹으면 상대 공격을 덜 맞으며 라인을 묶어둘 수 있어요.' },
    tower: { name: '타워', surfaces: ['타워', '포탑'], desc: '라인 끝에 있는 방어 구조물이에요. 타워 아래에서는 함부로 들어가기 어려워요.' },
    vision: { name: '시야', surfaces: ['시야 확보', '시야를 확보', '시야'], desc: '적의 위치를 볼 수 있는 상태예요. 시야가 확보되면 상대 위치를 미리 알 수 있어요.' },
    bush: { name: '수풀', surfaces: ['수풀'], desc: '시야가 가려지는 숲 지형이에요. 숨어서 기습하거나 몸을 숨길 때 써요.' },
    jungle: { name: '정글 · 정글 지원', surfaces: ['정글 지원', '정글'], desc: '맵 사이 야생 구역이에요. 정글러가 야생 몬스터를 잡아 자라고, 다른 라인으로 지원해 압박해요.' },
    recall: { name: '귀환', surfaces: ['귀환'], desc: '기지(샘물)로 돌아가는 동작이에요. 체력을 회복하고 아이템을 사러 갈 때 써요.' },
    joinFight: { name: '합류', surfaces: ['합류'], desc: '싸움이나 목표물에 늦지 않게 아군과 합쳐지는 거예요.' },
    river: { name: '강가', surfaces: ['강가'], desc: '맵 가운데 강이 흐르는 지역이에요. 강가 싸움에서는 시야와 기습이 중요해요.' },
    attackRange: { name: '사거리', surfaces: ['사거리'], desc: '공격이나 스킬이 닿는 거리예요. 사거리 밖에서는 맞지 않아요.' },
    laneControl: { name: '주도권', surfaces: ['주도권'], desc: '미니언과 레벨을 유리하게 가져가 싸움을 원하는 타이밍에 여는 힘이에요.' },
    lanePhase: { name: '라인전', surfaces: ['라인전'], desc: '같은 라인에서 영웅끼리 벌이는 초반 싸움이에요. 레벨·미니언·타워를 두고 견제해요.' },
    lane: { name: '라인', surfaces: ['라인'], desc: '미니언이 전진하는 길이에요. 대항로·중간 라인·원거리 공격 담당 라인처럼 나누어 불러요.' },
    topLane: { name: '대항로', surfaces: ['대항로'], desc: '이 사이트에서 다루는 라인 이름이에요. 元流之子 탱커가 주로 가는 라인으로 설명해요.' },
    ranged: { name: '원거리', surfaces: ['원거리'], desc: '붙지 않고 멀리서 때리는 거리예요.' },
    marksmanSeries: { name: '연속 사수', surfaces: ['원거리 연속 사수', '연속 사수'], desc: '평타를 계속 때려 피해를 넣는 원거리 공격 담당 계열이에요. 한 방보다 계속 때리는 싸움에 강해요.' },
    rangedRole: { name: '원거리 공격 담당', surfaces: ['원거리 공격 담당'], desc: '멀리서 평타와 스킬로 피해를 넣는 역할군이에요. 이 사이트에서는 이 표현을 써요.' },
    midRole: { name: '중간 라인 담당', surfaces: ['중간 라인 담당'], desc: '가운데 라인을 담당하는 영웅이에요. 중간 라인과 강가를 오가며 다른 라인을 지원해요.' },
    attackRole: { name: '공격 담당', surfaces: ['아군 공격 담당', '공격 담당'], desc: '아군에서 피해를 맡은 딜러들이에요.' },
    yuSe: { name: '유세', surfaces: ['유세'], values: true, limit: 1, desc: '元流之子 전용 자원이에요. 1스킬로 모으고 강화 평타와 2스킬·궁극기 재사용에 써요.', detail: '탱커 기준으로는 4개로 2스킬 재사용, 5개로 궁극기 재사용을 노려요.' },
    level: { name: '레벨', surfaces: ['레벨'], desc: '경험치를 쌓아 오르는 성장 단계예요. 레벨이 오르면 스킬이 열리고 강해져요.' },
    duration: { name: '지속', surfaces: ['지속'], desc: '효과가 일정 시간 동안 이어지는 거예요. 지속이 끝나면 효과가 사라져요.' },
    enhance: { name: '강화', surfaces: ['강화'], values: true, desc: '스킬 효과가 일시적으로 강해지는 상태예요.', detail: '강화 중에는 평소와 다른 추가 효과가 붙는 경우가 많아요.' },
    randomTarget: { name: '무작위', surfaces: ['무작위'], desc: '정해진 대상이 아니라 후보 중 하나로 정해지는 거예요.' },
    path: { name: '경로', surfaces: ['경로상', '경로'], desc: '스킬이나 소환체가 지나가는 길이에요. 그 길에 서면 피해를 받아요.' },
    delay: { name: '지연', surfaces: ['지연'], desc: '스킬이 바로 발동하지 않고 잠깐 뒤에 터지는 시간이에요.' },
    dash: { name: '돌진', surfaces: ['돌진'], desc: '한 방향으로 빠르게 달려드는 이동이에요. 거리 좁히기와 추격에 써요.' },
    designatedPos: { name: '지정 위치', surfaces: ['지정 위치'], desc: '스킬을 쓰는 사람이 위치를 정해 쓰는 방식이에요. 그 위치에서 효과가 시작돼요.' },
    designatedDir: { name: '지정 방향', surfaces: ['지정 방향'], desc: '스킬을 쓰는 사람이 방향을 정해 쓰는 방식이에요. 그 방향으로 효과가 나아가요.' },
    target: { name: '대상', surfaces: ['대상'], desc: '공격이나 스킬 효과를 받는 영웅·유닛을 가리키는 말이에요.' },
    hit: { name: '적중', surfaces: ['적중'], desc: '공격이나 스킬이 대상에게 맞았다는 뜻이에요.' },
    release: { name: '방출', surfaces: ['방출'], desc: '몸 밖으로 내보낸다는 뜻이에요.' },
    hold: { name: '보유', surfaces: ['보유'], desc: '가지고 있다는 뜻이에요.' },
    deemed: { name: '간주', surfaces: ['간주'], desc: '그렇게 취급한다는 뜻이에요.' },
    proportional: { name: '비례', surfaces: ['비례'], desc: '다른 수치가 커지면 같이 커지거나 빨라진다는 뜻이에요.' },
    patch: { name: '패치', surfaces: ['패치'], desc: '게임 업데이트예요. 패치로 스킬 수치나 규칙이 바뀔 수 있어 최신 설명을 확인해요.' },
    cost: { name: '소모', surfaces: ['소모'], desc: '스킬을 쓰는 데 드는 자원 양이에요. 숫자가 클수록 많이 써요.' },
    secondTarget: { name: '2차 대상', surfaces: ['2차 대상'], desc: '직접 맞은 대상이 아니라 옆에 있어 같이 맞는 주변 대상이에요.' },
    straightLine: { name: '직선', surfaces: ['직선'], desc: '한 줄로 나란히 서 있는 위치예요. 직선 공격에 여러 명이 같이 맞기 쉬워요.' },
    mainBody: { name: '본체', surfaces: ['본체'], desc: '소환물이나 분신이 아닌 실제 영웅 몸통을 가리키는 말이에요.' },
    focusFire: { name: '집중 공격', surfaces: ['집중 공격'], desc: '여러 공격을 한 대상에게 몰아 넣는 거예요.' },
    shortTrade: { name: '짧게 싸우기', surfaces: ['짧게 싸울', '짧게 싸우는'], desc: '길게 때려붙지 않고 짧게 피해를 넣고 물러서는 싸움이에요. 핵심 스킬이 빠진 순간을 노려요.' },
    farmUnderTower: { name: '받아 먹기', surfaces: ['받아 먹는다', '받아 먹기'], desc: '타워 앞에서 다가오는 미니언을 맞아 정리하는 거예요.' },
    freezeLane: { name: '미니언 묶기(프리즈)', surfaces: ['미니언을 타워 앞에 묶', '미니언 묶기'], desc: '미니언을 아군 타워 앞에 멈춰 세워 두는 운영이에요. 상대를 타워 밖으로 끌어내 유리한 자리에서 싸워요.' },
    lanePush: { name: '라인 밀기', surfaces: ['라인을 밀', '라인 밀기'], desc: '미니언을 밀어 라인을 적 타워 쪽으로 전진시키는 거예요.' },
    ambush: { name: '기습', surfaces: ['기습'], desc: '상대가 모르는 타이밍에 갑자기 들어가는 공격이에요.' },
    timing: { name: '타이밍', surfaces: ['타이밍'], desc: '스킬을 쓰거나 싸움을 시작하기 좋은 순간이에요.' },
    sustain: { name: '유지력', surfaces: ['유지력'], desc: '오래 버티며 체력·보호막을 유지하는 힘이에요.' },
    superArmor: { name: '지배적인 상태', surfaces: ['지배적인 상태', '지배적 상태', '슈퍼아머', '지배해'], values: true, limit: 1, desc: '방해 효과에 통하지 않고 스킬을 계속 쓰는 상태예요. 기절·띄우기에도 흔들리지 않아요.' },
    cooldownReset: { name: '초기화', surfaces: ['초기화'], desc: '스킬 재사용 대기 시간이 0으로 돌아가 바로 다시 쓸 수 있게 돼요.' },
    skillRelease: { name: '스킬 해방', surfaces: ['스킬 해방'], desc: '스킬을 쓴다는 뜻이에요. "해방 시"는 "사용했을 때"로 읽으면 돼요.' },
    basicPassive: { name: '기본 효과·패시브', surfaces: ['기본 효과', '패시브'], desc: '스킬 설명과 별개로 항상 적용되는 영웅 고유 효과예요.' },
    stealth: { name: '은신', surfaces: ['은신', '스텔스'], desc: '적에게 보이지 않는 상태예요. 모습이 드러나거나 공격하면 풀려요.' },
    camouflage: { name: '위장', surfaces: ['위장'], desc: '주변에 섞여 보이지 않는 상태예요. 공격하거나 방해 효과를 받으면 풀려요.' },
    revive: { name: '부활', surfaces: ['부활'], values: true, limit: 1, desc: '죽은 뒤 다시 살아나는 효과예요. 한 번 더 잡아야 하므로 킬각 계산이 달라져요.' },
    healReduce: { name: '치유 감소', surfaces: ['치유 감소'], desc: '회복량을 줄여요. 회복 탱커와 흡혈 영웅을 상대할 때 필수예요.' },
    transform: { name: '변신', surfaces: ['변신'], desc: '스킬로 모습이나 공격 방식이 완전히 바뀌는 거예요.' },
    hardControl: { name: '하드 컨트롤', surfaces: ['하드 컨트롤'], desc: '기절·띄우기처럼 행동을 강하게 막는 방해 효과예요. 일반적인 해제로는 풀리지 않는 경우도 있어요.' },
    channeling: { name: '채널링', surfaces: ['채널링'], desc: '스킬을 쓰는 동안 계속 준비하는 상태예요. 중간에 끊기면 취소돼요.' },
    castAction: { name: '시전', surfaces: ['시전'], desc: '스킬을 쓰는 동작이에요. 시전 중에는 끊기지 않도록 주의해요.' },
    triggerAction: { name: '발동', surfaces: ['발동'], desc: '효과가 터지거나 시작된다는 뜻이에요.' },
    engageStart: { name: '개시·역개시', surfaces: ['역개시', '개시'], desc: '싸움을 먼저 시작하는 거예요. 역개시는 상대가 먼저 시작한 싸움을 뒤집어 다시 시작하는 거예요.' },
    pingSignal: { name: '핑', surfaces: ['핑'], desc: '아군에게 위치나 신호를 알리는 표시예요. 핑을 찍으면 상대·목표 위치를 공유할 수 있어요.' },
    unitTerm: { name: '유닛', surfaces: ['유닛'], desc: '영웅이 아닌 몬스터·미니언·소환수 등을 가리키는 말이에요.' },
    monsterTerm: { name: '몬스터', surfaces: ['야생 몬스터', '몬스터'], desc: '정글에 사는 중립 몬스터예요. 잡으면 골드와 경험치를 얻어요.' },
    objectiveTerm: { name: '목표물', surfaces: ['목표물'], desc: '용·폭군 같은 대형 중립 몬스터예요. 팀이 함께 노리는 싸움 자리예요.' },
    fountainTerm: { name: '샘물', surfaces: ['샘물'], desc: '기지에서 체력과 마나가 회복되는 곳이에요. 귀환하면 여기서 회복해요.' },
    assistTerm: { name: '어시스트', surfaces: ['어시스트'], desc: '막타를 넣진 않았지만 처치에 기여한 것으로 인정받는 거예요.' },
    physAtk: { name: '물리 공격력', surfaces: ['물리 공격력'], desc: '물리 피해를 키우는 공격 수치예요.' },
    magicAtk: { name: '마법 공격력', surfaces: ['마법 공격력'], desc: '마법 피해를 키우는 공격 수치예요.' },
    maxHp: { name: '최대 체력', surfaces: ['최대 체력'], desc: '체력 게이지 최대치예요. 높을수록 버티는 힘이 커져요.' },
    bonusHp: { name: '추가 체력', surfaces: ['추가 체력'], desc: '아이템·룬·유세 등으로 더해진 체력이에요.' },
    scalingCoef: { name: '계수', surfaces: ['물리 계수', '마법 계수', '계수'], desc: '스킬 피해가 공격력에 얼마나 붙는지 나타내는 비율이에요. (+65% 물리 공격력)처럼 써요.' },
    areaRange: { name: '범위', surfaces: ['범위 내', '범위에서', '범위'], desc: '스킬 효과가 닿는 구역이에요. 그 안에 있는 여러 적에게 닿아요.' },
    areaZone: { name: '지역', surfaces: ['지역'], desc: '스킬 효과가 적용되는 일정 구역이에요. 범위와 같은 뜻으로 쓰여요.' },
    zoneControl: { name: '장판', surfaces: ['장판'], desc: '바닥에 깔아 두는 구역이에요. 장판 안에서는 피해를 받고, 밖에서 싸우는 게 유리해요.' },
    magicCircle: { name: '마법진', surfaces: ['마법진'], desc: '바닥에 그려지는 원형 구역이에요. 그 안에 들어가면 피해를 받거나 효과가 발동해요.' },
    chainTerm: { name: '사슬', surfaces: ['사슬'], desc: '적을 묶거나 끌어당기는 긴 사슬 공격이에요. 걸리면 거리를 벌리기 어려워요.' },
    poisonTerm: { name: '독', surfaces: ['독'], desc: '시간이 지나며 계속 피해를 주는 효과예요. 쌓이면 강해지거나 터지는 경우가 많아요.' },
    rapidFire: { name: '연사', surfaces: ['연사'], desc: '평타를 빠르게 연속으로 쏘는 공격이에요. 쌓이면 더 빨라지는 경우가 많아요.' },
    teleportTerm: { name: '텔레포트·순간이동', surfaces: ['텔레포트', '순간이동'], desc: '다른 위치로 순간적으로 이동하는 거예요.' },
    flashSpell: { name: '점멸', surfaces: ['점멸'], desc: '소환사 스킬로 짧은 거리를 순간이동하는 주문이에요. 진입과 탈출에 써요.' },
    experienceTerm: { name: '경험치', surfaces: ['경험치'], desc: '레벨을 올리는 데 쌓는 성장량이에요.' },
    cloneTerm: { name: '클론', surfaces: ['클론'], desc: '본체처럼 움직이는 분신이에요. 본체를 찾는 게 핵심이에요.' },
    hookTerm: { name: '갈고리', surfaces: ['갈고리'], desc: '적을 끌어오는 갈고리 공격이에요. 맞으면 끌려가니 벽 뒤나 옆으로 피하세요.' },
    trapTerm: { name: '함정', surfaces: ['함정'], desc: '바닥에 깔아 두는 장치예요. 밟은 적에게 피해나 느려지는 효과를 줘요.' },
    rageTerm: { name: '분노', surfaces: ['분노'], desc: '스킬을 쓰거나 피해를 받을 때 쌓이는 분노 게이지예요. 영웅마다 쓰는 방식이 달라요.', values: true, limit: 1 },
    energyTerm: { name: '에너지', surfaces: ['에너지'], values: true, limit: 1, desc: '스킬을 쓰거나 맞히면서 쌓거나 쓰는 자원 게이지예요.', detail: '몇 개까지 쌓이고 언제 쓰는지는 영웅마다 달라요. 아래 스킬 설명을 보세요.' },
    manaTerm: { name: '마나', surfaces: ['마나'], desc: '스킬을 쓰는 데 드는 자원이에요. 없으면 스킬을 못 써요.' },
    soundWave: { name: '음파', surfaces: ['음파'], desc: '소리로 나가는 파동이에요. 적에게 피해를 주거나 아군을 회복해요.' },
    skillWord: { name: '스킬', surfaces: ['스킬'], desc: '영웅이 쓰는 기술이에요. 스킬마다 재사용 대기 시간과 효과가 있어요.' },
    fieldZone: { name: '역장', surfaces: ['역장'], desc: '펼쳐지는 구역 효과예요. 안에 있는 적에게 피해나 방해 효과를 줘요.' }
  };
  Object.keys(TERMS).forEach(function (id) {
    var termDef = TERMS[id];
    if (!heroAllowed(termDef)) return;
    termDef.surfaces.forEach(function (text) {
      addTerm(text, { type: 'term', id: id, lang: 'ko' });
    });
  });

  if (!tokens.length) return;

  /* 긴 단어 우선 */
  tokens.sort(function (a, b) { return b.length - a.length; });
  var termRe;
  try {
    termRe = new RegExp(tokens.map(function (t) {
      return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('|'), 'g');
  } catch (e) {
    return;
  }

  function validMatch(text, match, term, inSkillTitle) {
    var start = match.index;
    var end = start + match[0].length;
    var prev = text.charAt(start - 1);
    var next = text.charAt(end);
    if (term.stop && !inSkillTitle) return false;
    if (term.lang === 'ko' || term.lang === 'ko1') {
      if (isHangul(prev)) return false;
    }
    if (term.type === 'effect') {
      if (isHangul(next) && !isParticle(next)) return false;
      if (term.id === 'root' && /미니언\s$/.test(text.slice(Math.max(0, start - 5), start))) return false;
    }
    if (term.lang === 'cjk1') {
      if (isCJK(prev) || isCJK(next)) return false;
    }
    if (term.lang === 'ko1') {
      if (!isParticle(next)) return false;
    }
    return true;
  }

  /* ── 텍스트 노드 순회 및 감싸기 ──────────────────────── */
  var SKIP = [
    'a', 'button', 'h1', 'h2', 'script', 'style', 'noscript', 'textarea',
    'input', 'select', 'option', 'label', '.topbar', '.breadcrumb', '.pager',
    '.skip', '.gtip', '.no-tip'
  ].join(',');
  var scope = document.getElementById('content') || document.querySelector('main') || document.body;
  var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode: function (node) {
      var parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if (parent.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  var textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  var wrapped = 0;
  textNodes.forEach(function (node) {
    var text = node.nodeValue;
    var inSkillTitle = !!(node.parentElement && node.parentElement.closest('.skill-title'));
    var matches = [];
    var m;
    termRe.lastIndex = 0;
    while ((m = termRe.exec(text)) !== null) {
      var term = terms.get(m[0]);
      if (term && validMatch(text, m, term, inSkillTitle)) matches.push({ start: m.index, end: m.index + m[0].length, text: m[0], term: term });
    }
    if (!matches.length) return;

    var frag = document.createDocumentFragment();
    var last = 0;
    matches.forEach(function (hit) {
      if (hit.start < last) return;
      if (hit.start > last) frag.appendChild(document.createTextNode(text.slice(last, hit.start)));
      var span = document.createElement('span');
      span.className = 'gtip-term' + (hit.term.type === 'hero' ? ' is-hero' : '');
      if (hit.term.type === 'hero' && hit.term.lang !== 'ko' && hit.term.lang !== 'ko1') span.lang = 'zh-Hans';
      span.setAttribute('data-gtip', hit.term.type + ':' + hit.term.id);
      span.textContent = hit.text;
      attach(span);
      frag.appendChild(span);
      last = hit.end;
      wrapped++;
    });
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  });

  if (!wrapped) return;

  /* ── 말풍선 ─────────────────────────────────────────── */
  var tip = document.createElement('div');
  tip.className = 'gtip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);

  var active = null;
  var hideTimer = 0;

  function elem(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function kicker(text) { return elem('span', 'gtip-kicker', text); }

  function heroCard(id) {
    var hero = HEROES[id];
    if (!hero) return;
    var row = elem('div', 'gtip-row');
    var img = elem('img', 'gtip-ico hero');
    img.src = asset(hero.icon);
    img.alt = '';
    img.width = 44; img.height = 44;
    img.decoding = 'async';
    var body = elem('span', 'gtip-main');
    body.appendChild(kicker('영웅'));
    var nameEl = elem('strong', 'gtip-name');
    nameEl.appendChild(document.createTextNode(hero.ko || hero.name));
    if (hero.ko) {
      nameEl.appendChild(document.createTextNode(' '));
      var hanja = elem('span', 'gtip-hanja', '(' + hero.name + ')');
      hanja.lang = 'zh-Hans';
      nameEl.appendChild(hanja);
    }
    body.appendChild(nameEl);
    if (hero.variant) body.appendChild(elem('span', 'gtip-sub', hero.variant));
    row.appendChild(img);
    row.appendChild(body);
    tip.appendChild(row);
  }

  function itemCard(id) {
    var item = ITEMS[id];
    if (!item) return;
    var row = elem('div', 'gtip-row');
    var img = elem('img', 'gtip-ico item');
    img.src = asset('images/items/' + id + '.png');
    img.alt = '';
    img.width = 44; img.height = 44;
    img.decoding = 'async';
    img.onerror = function () { img.style.display = 'none'; };
    var body = elem('span', 'gtip-main');
    body.appendChild(kicker('아이템 · ' + item.cat + ' · ' + Number(item.total).toLocaleString('ko-KR') + '골드'));
    body.appendChild(elem('strong', 'gtip-name', item.name));
    row.appendChild(img);
    row.appendChild(body);
    tip.appendChild(row);

    if (item.stats && item.stats.length) {
      tip.appendChild(elem('p', 'gtip-desc', item.stats.join(' · ')));
    }
    if (item.passive) tip.appendChild(elem('p', 'gtip-extra', item.passive));
  }

  function skillCard(index) {
    var skill = PAGE_SKILLS[index];
    if (!skill) return;
    var heroLabel = '스킬';
    if (pageHero) {
      heroLabel = pageHero.ko || pageHero.name;
      if (pageHero.ko) heroLabel += ' (' + pageHero.name + ')';
      if (pageHero.variant) heroLabel += ' ' + pageHero.variant;
    }
    var row = elem('div', 'gtip-row');
    var img = elem('img', 'gtip-ico skill');
    img.src = skill.icon;
    img.alt = '';
    img.width = 44; img.height = 44;
    img.decoding = 'async';
    img.onerror = function () {
      if (pageHero) { img.src = asset(pageHero.icon); img.className = 'gtip-ico hero'; }
      else img.style.display = 'none';
    };
    var body = elem('span', 'gtip-main');
    body.appendChild(kicker(heroLabel + ' · ' + skill.key));
    body.appendChild(elem('strong', 'gtip-name', skill.name));
    if (skill.meta) body.appendChild(elem('span', 'gtip-meta', skill.meta));
    row.appendChild(img);
    row.appendChild(body);
    tip.appendChild(row);

    if (skill.desc) tip.appendChild(elem('p', 'gtip-desc', skill.desc));
    if (skill.tags.length) {
      var tagWrap = elem('div', 'gtip-tags');
      skill.tags.forEach(function (t) { tagWrap.appendChild(elem('span', '', t)); });
      tip.appendChild(tagWrap);
    }
  }

  function effectValues(fx) {
    var found = [];
    var seen = {};
    PAGE_SKILLS.forEach(function (skill) {
      var hay = skill.desc || '';
      var bestIdx = -1;
      var bestLen = 0;
      fx.surfaces.forEach(function (surface) {
        var idx = hay.indexOf(surface);
        if (idx >= 0 && (bestIdx < 0 || idx < bestIdx || (idx === bestIdx && surface.length > bestLen))) {
          bestIdx = idx;
          bestLen = surface.length;
        }
      });
      if (bestIdx < 0) return;
      var from = Math.max(0, bestIdx - 42);
      var to = Math.min(hay.length, bestIdx + bestLen + 68);
      var snippet = hay.slice(from, to).replace(/\s+/g, ' ').trim();
      if (from > 0) snippet = '…' + snippet;
      if (to < hay.length) snippet += '…';
      var label = (skill.key ? skill.key + ' ' : '') + skill.name + ': ' + snippet;
      if (seen[label]) return;
      seen[label] = true;
      found.push(label);
    });
    return found.slice(0, fx.limit || 3);
  }

  function termCard(id) {
    var fx = TERMS[id] || HERO_TERMS[id];
    if (!fx) return;
    var row = elem('div', 'gtip-row');
    var body = elem('span', 'gtip-main');
    body.appendChild(kicker('용어'));
    body.appendChild(elem('strong', 'gtip-name', fx.name));
    row.appendChild(body);
    tip.appendChild(row);
    if (fx.desc) tip.appendChild(elem('p', 'gtip-desc', fx.desc));
    if (fx.detail) tip.appendChild(elem('p', 'gtip-extra', fx.detail));
    if (fx.values) {
      var values = effectValues(fx);
      if (values.length) {
        tip.appendChild(elem('p', 'gtip-fxhead', '이 영웅 스킬에서 이렇게 나와요.'));
        values.forEach(function (v) { tip.appendChild(elem('p', 'gtip-extra', v)); });
      }
    }
  }

  function effectCard(id) {
    var fx = EFFECTS[id];
    if (!fx) return;
    var row = elem('div', 'gtip-row');
    var body = elem('span', 'gtip-main');
    body.appendChild(kicker('효과'));
    body.appendChild(elem('strong', 'gtip-name', fx.name));
    row.appendChild(body);
    tip.appendChild(row);
    if (fx.desc) tip.appendChild(elem('p', 'gtip-desc', fx.desc));
    if (fx.detail) tip.appendChild(elem('p', 'gtip-extra', fx.detail));
    var values = effectValues(fx);
    if (values.length) {
      tip.appendChild(elem('p', 'gtip-fxhead', '이 영웅 스킬의 실제 수치예요.'));
      values.forEach(function (v) { tip.appendChild(elem('p', 'gtip-extra', v)); });
    }
  }

  function show(span) {
    var ref = (span.getAttribute('data-gtip') || '').split(':');
    var kind = ref[0];
    var id = ref[1];
    tip.textContent = '';
    if (kind === 'hero') heroCard(id);
    else if (kind === 'item') itemCard(id);
    else if (kind === 'skill') skillCard(Number(id));
    else if (kind === 'effect') effectCard(id);
    else if (kind === 'term') termCard(id);
    if (!tip.firstChild) return;

    active = span;
    tip.hidden = false;
    tip.classList.remove('show');
    position(span);
    requestAnimationFrame(function () { tip.classList.add('show'); });
    clearTimeout(hideTimer);
  }

  function position(span) {
    var r = span.getBoundingClientRect();
    var margin = 10;
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var cx = r.left + r.width / 2;
    var left = Math.max(margin, Math.min(cx - tw / 2, window.innerWidth - tw - margin));
    var top = r.top - th - 9;
    var place = 'top';
    if (top < margin) {
      top = r.bottom + 9;
      place = 'bottom';
    }
    if (top + th > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - th - margin);
    }
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
    tip.setAttribute('data-place', place);
    tip.style.setProperty('--ax', Math.round(Math.max(16, Math.min(tw - 16, cx - left))) + 'px');
  }

  function hide() {
    clearTimeout(hideTimer);
    active = null;
    tip.classList.remove('show');
    hideTimer = window.setTimeout(function () {
      if (!active) tip.hidden = true;
    }, 140);
  }

  function attach(span) {
    span.addEventListener('mouseenter', function () { show(span); });
    span.addEventListener('mouseleave', hide);
    span.addEventListener('click', function (e) {
      if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
        e.stopPropagation();
        show(span);
        clearTimeout(hideTimer);
        hideTimer = window.setTimeout(hide, 4200);
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.gtip-term')) hide();
  });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
