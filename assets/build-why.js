/* 元流之子 탱커 — 추천 아이템 아코디언 상세 이유 */
const BUILD_WHY = {
  "1422": {
    name: "저항지화",
    why: [
      "제어 저항 25%가 핵심입니다. 2스킬 돌진과 궁극기 착지가 끊기지 않아야 元流之子의 짧은 사거리 콤보가 완성됩니다.",
      "물리 방어 50·마법 방어 100·이동 속도 50으로 라인전 양쪽 피해를 버티고, 이동 속도로 스킬을 피하거나 합류합니다.",
      "상대에 하드 CC가 많을 때 기본 신발입니다. 평타형 상대면 영인지족, CC가 거의 없으면 다른 신발을 고려합니다."
    ]
  },
  "1331": {
    name: "홍련두봉",
    why: [
      "체력 1350이 2스킬 보호막(추가 체력 7%)·강화 평타(4%)·궁극기(8%) 계수를 올리고, 물리 방어 240이 맞딜을 버팁니다.",
      "패시브 화상은 375 범위에 초당 최대 체력 1.5% 마법 피해(미니언·야생 2배)를 넣습니다. 元流之子 탱커의 느린 라인 클리어를 보완합니다.",
      "화상 피해에 치유 감소 35%가 붙어, 회복형 탱커·전사 상대를 라인전부터 눌러줍니다."
    ]
  },
  "1328": {
    name: "혈마지노",
    why: [
      "체력 900이 2스킬 보호막(7%)·강화 평타(4%)·궁극기(8%)에 직접 붙습니다. 탱템이 보호막·딜·회복으로 환산됩니다.",
      "액티브는 현재 체력 30%를 점차 소모하고 최대 체력 40% 보호막을 4초간 얻습니다. 체력 10,000이면 4,000 보호막입니다.",
      "보호막은 치유 감소의 영향을 받지 않아, 상대가 중상을 걸어도 폭딜을 안정적으로 흡수합니다. 맞기 전에 미리 켜는 게 중요합니다.",
      "패시브는 평타에 최대 체력 1.5% 피해를 더하고, 체력 50% 이하에서 25~50% 증폭됩니다. +75 공격력도 2스킬 180%·강화 평타 100%·궁극기 70%에 붙어 낭비가 아닙니다."
    ]
  },
  "13310": {
    name: "빙흔지악",
    why: [
      "물리 방어 300과 쿨감 10%를 한 칸에 주는 핵심 방어템입니다.",
      "스킬 사용 후 다음 평타가 140~280(+추가 공격력 0.4) 광역 피해와 15~30% 둔화를 넣어, 짧은 사거리를 보완합니다.",
      "효과 쿨다운이 1.25초라 2스킬 3연타 사이에 계속 발동합니다. 추격과 이탈 양쪽에 쓸 수 있습니다."
    ]
  },
  "1347": {
    name: "영야수호",
    why: [
      "마법 방어 180·물리 방어 90·체력 900으로 마법과 물리를 동시에 버티는 범용 방어템입니다.",
      "2.5초 안에 최대 체력 25% 이상 피해를 받으면 10% 최대 체력 회복과 둔화 50% 감소를 얻습니다(7초 쿨). 폭딜을 맞고도 다시 붙을 수 있습니다.",
      "이동 속도 7.5%가 붙어 느린 元流之子의 합류와 추격을 보조합니다."
    ]
  },
  "1336": {
    name: "극한풍폭",
    why: [
      "쿨감 20%를 한 칸으로 주는 최고 효율 아이템입니다. 2스킬 3연타와 궁극기 회전이 크게 빨라집니다.",
      "물리 방어 240과 체력 600으로 탱킹도 챙깁니다.",
      "한 번에 현재 체력 10% 이상 피해를 받으면 130~260 마법 피해와 15% 공격 속도/15~30% 이동 속도 감소를 넣습니다(2초 쿨). 돌진 조합을 흘리기 좋습니다."
    ]
  },
  "1137": {
    name: "암영전부",
    why: [
      "공격력 80·쿨감 10%·체력 500으로 반육 빌드의 딜·회전·생존을 한 번에 올립니다.",
      "패시브 관통 90~180이 붙어, 상대가 방어템을 갖추기 전 타이밍에 딜이 그대로 들어갑니다.",
      "元流之子는 2스킬 180% 추가 AD·강화 평타 100%·궁극기 70% 계수라 공격력 효율이 좋습니다. 단, 방어템이 아니므로 욱일초광·빙흔지악과 함께 올립니다."
    ]
  },
  "1353": {
    name: "욱일초광",
    why: [
      "체력 900·물리 방어 210·쿨감 10%로 반육 빌드의 몸을 받쳐주는 핵심 방어템입니다.",
      "적 영웅을 맞히면 자신과 체력이 가장 낮은 아군에게 250~500(+최대 체력 4%) 보호막을 줍니다. 주변에 아군이 없으면 보호막이 50% 커져 1대1에서도 강합니다.",
      "元流之子의 체력 계수와 겹쳐 보호막이 커지고, 아군 딜러를 지키는 탱커 역할까지 가능합니다."
    ]
  },
  "1335": {
    name: "마녀두봉",
    why: [
      "마법 방어 300과 체력 1100으로 마법 폭딜을 버티는 가장 확실한 한 칸입니다.",
      "15초마다 400~800(+추가 체력 7%) 마법 보호막을 얻습니다. 체력이 높은 元流之子에게 보호막이 크게 붙습니다.",
      "추가 마법 방어의 15%를 물리 방어로 전환해, 마법템 하나로 물리 탱킹도 보조합니다."
    ]
  },
  "1332": {
    name: "패자중장",
    why: [
      "체력 1800은 단일 아이템 최대 체력입니다. 2스킬 보호막·강화 평타·궁극기 계수를 크게 올립니다.",
      "패시브 천명으로 추가 체력이 4% 더 증가해, 아이템 체력이 한 번 더 증폭됩니다.",
      "3초간 적 영웅·타워 공격이 없으면 초당 회복이 2배가 됩니다. 긴 한타 후 재진입이 좋습니다. 쿨감이 없는 점은 빙흔지악·극한풍폭으로 보완합니다."
    ]
  },
  "1334": {
    name: "불사조지안",
    why: [
      "마법 방어 180·물리 방어 90·체력 1350으로 마법 대응과 체력 계수를 동시에 챙깁니다.",
      "체력 10%를 잃을 때마다 회복 효과가 6.5% 증가해 최대 65%까지 오릅니다. 元流之子의 1스킬·강화 평타 회복이 후반에 강해집니다.",
      "패자중장의 초당 재생과 겹치면 긴 교전에서 체력이 빠르게 차오릅니다. 치유 감소에는 취약합니다."
    ]
  },
  "1327": {
    name: "반상자갑",
    why: [
      "물리 방어 300·체력 700으로 물리 폭딜과 암살자를 버팁니다.",
      "받은 피해의 35%를 진실 피해로 되돌립니다(60초 쿨). 방어력을 무시하는 진실 피해라 암살자에게도 아픕니다.",
      "공격력 45도 2스킬·강화 평타 계수에 붙습니다. 단, 마법 피해에는 도움이 안 됩니다."
    ]
  },
  "1333": {
    name: "불상징조",
    why: [
      "물리 방어 300·체력 1200으로 평타형 원거리 딜러를 상대할 때 최고 효율입니다.",
      "공격을 받으면 공격자의 공격 속도 20~40%와 이동 속도 7.5~15%를 2.5초 감소시킵니다(대상별 3초 쿨).",
      "元流之子가 맞아주는 동안 아군 딜러가 편하게 딜할 수 있어 팀 단위 효율이 좋습니다."
    ]
  },
  "1341": {
    name: "빙상충격",
    why: [
      "물리 방어 150·체력 950·쿨감 7.5%로 방어와 스킬 회전을 함께 챙깁니다.",
      "액티브는 450 범위에 0.75초 서리 지대를 만들고, 30~60% 둔화 후 100~200 마법 피해와 0.67초 동결을 넣습니다(75초 쿨). 2스킬·궁극기 전에 깔면 제어가 이어집니다.",
      "제어 저항 10%와, 제압을 제외한 하드 CC를 받은 뒤 10% 최대 체력 보호막(15초 쿨)을 얻어 제어 조합에 강합니다."
    ]
  },
  "11311": {
    name: "순정창궁",
    why: [
      "공격력 80·쿨감 10%·물리 방어 150으로 반육 빌드의 딜·회전·방어를 한 번에 올립니다.",
      "액티브는 3초간 피해를 30% 줄입니다(75초 쿨). 吕布의 진실 피해나 폭딜을 버티는 핵심입니다.",
      "스킬로 처음 맞힌 적 영웅에게 10~20% 둔화와 '자신에게 주는 피해 20% 감소'를 겁니다(8초 쿨). 들어가는 대상의 딜을 약화시킵니다. 액티브는 맞기 전에 켜야 합니다."
    ]
  },
  "1421": {
    name: "영인지족",
    why: [
      "물리 방어 120·마법 방어 50·이동 속도 50으로 평타형 대항로 상대에 저항지화보다 단단합니다.",
      "물리 피해를 6~12% 감소시켜 초반 평타 딜교에서 체감이 큽니다.",
      "제어 저항이 없어 하드 CC 조합에는 저항지화가 우선입니다."
    ]
  },
  "1125": {
    name: "파마도",
    why: [
      "공격력 90·마법 방어 150·체력 700으로 마법 피해를 버티면서 딜도 포기하지 않는 반육 아이템입니다.",
      "마법 방어가 부족한 반육 빌드에서 마녀두봉 대신 딜을 유지하며 마법을 대응할 때 좋습니다.",
      "순수 탱킹은 마녀두봉·영야수호가 더 좋으므로, 상대 마법 딜이 한 명 정도일 때 선택합니다."
    ]
  },
  "1325": {
    name: "수호자지개",
    why: [
      "물리 방어 150·체력 450으로 총 800골드에 초반 스파이크를 만듭니다. 첫 귀환 후 라인전을 버티게 합니다.",
      "극한풍폭·불상징조·패자중장의 재료라서 나중에 팔지 않고 그대로 올릴 수 있습니다.",
      "최종 아이템은 아니므로 코어템이 나오면 다른 방어템으로 교체합니다."
    ]
  },
  "1338": {
    name: "폭렬지갑",
    why: [
      "물리 방어 210·체력 1000·공격력 35로 탱킹과 딜을 동시에 챙깁니다.",
      "피해를 받을 때마다 피해량 1%와 이동 속도 1%가 증가합니다(영웅 피해는 2중첩, 3초 지속, 최대 10중첩). 맞으면서 강해지는 싸움에 좋습니다.",
      "폭딜에는 중첩이 쌓이기 전에 죽을 수 있어, 반상자갑·순정창궁이 더 안전합니다."
    ]
  }
};

(function () {
  const buttons = Array.from(document.querySelectorAll(".build-item[data-why]"));
  if (!buttons.length) return;

  function groupButtons(panel) {
    return Array.from(document.querySelectorAll('.build-item[aria-controls="' + panel.id + '"]'));
  }

  function closePanel(panel) {
    panel.hidden = true;
    panel.innerHTML = "";
    groupButtons(panel).forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function scrollToContext(btn, panel) {
    requestAnimationFrame(function () {
      const buttonRect = btn.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      const pad = 16;
      const top = Math.min(buttonRect.top, panelRect.top) + window.scrollY - pad;
      const bottom = Math.max(buttonRect.bottom, panelRect.bottom) + window.scrollY + pad;
      const height = bottom - top;
      let target;
      if (height <= window.innerHeight) {
        target = top - (window.innerHeight - height) / 2;
      } else {
        target = panelRect.top + window.scrollY - 74;
      }
      window.scrollTo({
        top: Math.max(0, target),
        behavior: "auto"
      });
    });
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const item = BUILD_WHY[btn.dataset.why];
      if (!panel || !item) return;

      const wasOpen = btn.getAttribute("aria-expanded") === "true";

      document.querySelectorAll(".why-panel:not([hidden])").forEach(function (openPanel) {
        if (openPanel !== panel) closePanel(openPanel);
      });

      groupButtons(panel).forEach(function (other) {
        other.setAttribute("aria-expanded", "false");
      });

      if (wasOpen) {
        closePanel(panel);
        return;
      }

      panel.innerHTML =
        '<div class="why-panel-head">' +
          '<h4>' + item.name + ' — 왜 좋은가</h4>' +
          '<button class="why-close" type="button" aria-label="상세 이유 닫기">×</button>' +
        '</div>' +
        '<ul class="dot-list">' +
          item.why.map(function (line) { return "<li>" + line + "</li>"; }).join("") +
        '</ul>' +
        '<a class="why-link" href="items.html#item-' + btn.dataset.why + '">아이템 도감에서 수치 보기 →</a>';

      panel.hidden = false;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-label", item.name + " 상세 이유");
      btn.setAttribute("aria-expanded", "true");

      panel.querySelector(".why-close").addEventListener("click", function () {
        closePanel(panel);
        btn.focus();
      });

      scrollToContext(btn, panel);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    const openPanel = document.querySelector(".why-panel:not([hidden])");
    if (!openPanel) return;
    const activeButton = document.querySelector(
      '.build-item[aria-controls="' + openPanel.id + '"][aria-expanded="true"]'
    );
    closePanel(openPanel);
    if (activeButton) activeButton.focus();
  });
})();
