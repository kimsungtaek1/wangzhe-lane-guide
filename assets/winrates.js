/* 왕자영요 — 영웅 얼굴·카드 호버 승률 말풍선 (index.html 전용) */
(function () {
  'use strict';

  var DATA = window.HERO_WINRATES || {};
  var HEROES = DATA.heroes || {};
  var META = DATA.meta || {};
  var cards = document.querySelectorAll('.hero-tile, .hard-card');
  if (!cards.length || !Object.keys(HEROES).length) return;

  var tip = document.createElement('div');
  tip.className = 'gtip win-tip';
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

  function pct(v) {
    return (Math.round(v * 100) / 100).toFixed(2) + '%';
  }

  function heroId(card) {
    var href = card.getAttribute('href') || '';
    var m = href.match(/heroes\/(\d+)\.html/);
    return m ? m[1] : null;
  }

  function render(card, hero) {
    tip.textContent = '';

    var row = elem('div', 'gtip-row');
    var img = card.querySelector('img');
    if (img) {
      var ico = elem('img', 'gtip-ico');
      ico.src = img.currentSrc || img.src;
      ico.alt = '';
      ico.width = 44;
      ico.height = 44;
      row.appendChild(ico);
    }
    var body = elem('span', 'gtip-main');
    body.appendChild(elem('span', 'gtip-kicker', '전체 구간 승률 · ' + (META.date || '')));
    var name = elem('strong', 'gtip-name', hero.name);
    name.lang = 'zh-Hans';
    body.appendChild(name);
    row.appendChild(body);
    tip.appendChild(row);

    var rate = elem('div', 'win-tip-rate');
    rate.appendChild(elem('strong', '', pct(hero.winRate)));
    rate.appendChild(elem('span', '', '승률'));
    tip.appendChild(rate);

    tip.appendChild(elem('span', 'gtip-meta', '출전율 ' + pct(hero.pickRate) + ' · 금지율 ' + pct(hero.banRate)));

    if (hero.forms && hero.forms.length) {
      var forms = elem('div', 'win-tip-forms');
      hero.forms.forEach(function (f) {
        var line = elem('span', 'win-tip-form');
        var fname = elem('b', '', f.name);
        fname.lang = 'zh-Hans';
        line.appendChild(fname);
        line.appendChild(document.createTextNode(' ' + pct(f.winRate)));
        forms.appendChild(line);
      });
      tip.appendChild(forms);
    }

    tip.appendChild(elem('span', 'gtip-extra', (META.snapshot || '') + ' · ' + (META.segment || '') + ' 기준'));
  }

  function position(card) {
    var r = card.getBoundingClientRect();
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

  function show(card) {
    var id = heroId(card);
    var hero = id && HEROES[id];
    if (!hero) return;
    render(card, hero);
    active = card;
    tip.hidden = false;
    tip.classList.remove('show');
    position(card);
    requestAnimationFrame(function () { tip.classList.add('show'); });
    clearTimeout(hideTimer);
  }

  function hide() {
    clearTimeout(hideTimer);
    active = null;
    tip.classList.remove('show');
    hideTimer = window.setTimeout(function () {
      if (!active) tip.hidden = true;
    }, 140);
  }

  function attach(card) {
    card.addEventListener('mouseenter', function () { show(card); });
    card.addEventListener('mouseleave', hide);
    card.addEventListener('focus', function () { show(card); });
    card.addEventListener('blur', hide);
  }

  for (var i = 0; i < cards.length; i++) attach(cards[i]);

  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
