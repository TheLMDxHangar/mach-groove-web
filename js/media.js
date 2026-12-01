/* ==========================================================================
   Mach Groove — Media page (B-0105).
   Two views behind an iOS-style toggle. The first, THE APP, holds the spots
   from the Mach Groove YouTube channel, one shelf per kind. The second stays
   locked (COMING SOON) until `SECOND.live` is set to true.

   To publish a spot, paste its YouTube video ID into `id` (the part after
   "watch?v="). A spot with no id shows as DROPPING SOON. Fill in `length`
   (e.g. '0:30') once a spot is final. Nothing loads from YouTube until a
   visitor taps play, and then it plays through youtube-nocookie.com.
   ========================================================================== */
(function () {
  'use strict';

  var CHANNEL_URL = 'https://www.youtube.com/@mach.groove';   // the Mach Groove channel (@machgroove was taken); empty hides the button

  var FIRST = {
    label: 'THE APP',
    shelves: [
      { title: 'TEASERS', items: [
        { id: 'qqrBkkqIhzw', kind: 'Teaser', length: '0:26', title: 'Do Not Adjust Your Radios', blurb: 'GP goes on the air. Retune your groove.' },
        { id: 'XQi-uNDiKac', kind: 'Teaser', length: '0:25', title: 'What You Know Bout It', blurb: 'Two words, two definitions, one app.' }
      ] },
      { title: 'COMMERCIALS', items: [
        { id: '', kind: 'Commercial', length: '', title: 'Request Line', blurb: 'GP takes requests from the ship and plays every one, five ways.' },
        { id: '', kind: 'Commercial', length: '', title: 'Mach 3',       blurb: 'Mach 1. Mach 2. Then the beat drops.' }
      ] },
      { title: 'HOW-TOS', items: [
        { id: '', kind: 'How-to', length: '', title: 'How Mach Groove Works', blurb: 'Connect, pick, launch: a quick tour of the app.' }
      ] }
    ]
  };

  // Locked: the toggle shows COMING SOON and can't be opened. When it goes
  // live, set live: true, give it its label, and fill in its shelves the same
  // way as FIRST.
  var SECOND = { live: false, label: 'COMING SOON', shelves: [] };

  var tabs = document.getElementById('media-tabs');
  var panel = document.getElementById('media-panel');
  if (!tabs || !panel) return;

  var channel = document.getElementById('media-channel');
  if (channel && CHANNEL_URL) { channel.href = CHANNEL_URL; channel.target = '_blank'; channel.rel = 'noopener'; channel.hidden = false; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  // The 16:9 screen: a YouTube thumbnail with a play button, or a DROPPING SOON card.
  function screen(spot) {
    var box = el('div', 'spot__screen');
    if (!spot.id) {
      box.classList.add('is-soon');
      box.appendChild(el('span', 'spot__soon mono', 'DROPPING SOON'));
      return box;
    }
    var btn = el('button', 'spot__play');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Play ' + spot.title);
    var img = el('img');
    img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(spot.id) + '/hqdefault.jpg';
    img.alt = '';
    img.loading = 'lazy';
    btn.appendChild(img);
    btn.appendChild(el('span', 'spot__icon'));
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(spot.id) + '?autoplay=1&rel=0';
      f.title = spot.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.replaceChild(f, btn);
    });
    box.appendChild(btn);
    return box;
  }

  function card(spot) {
    var a = el('article', 'spot');
    a.appendChild(screen(spot));
    var info = el('div', 'spot__info');
    info.appendChild(el('p', 'spot__meta mono', spot.kind.toUpperCase() + (spot.length ? ' · ' + spot.length : '')));
    info.appendChild(el('h3', 'spot__title', spot.title));
    info.appendChild(el('p', 'spot__blurb', spot.blurb));
    a.appendChild(info);
    return a;
  }

  function render(view) {
    panel.textContent = '';
    view.shelves.forEach(function (shelf) {
      if (!shelf.items.length) return;
      var sec = el('section', 'spot-shelf');
      sec.appendChild(el('h2', 'spot-shelf__title mono', shelf.title));
      var g = el('div', 'spot-grid');
      shelf.items.forEach(function (s) { g.appendChild(card(s)); });
      sec.appendChild(g);
      panel.appendChild(sec);
    });
  }

  // The toggle: two segments, like iOS. A locked segment is shown but can't be picked.
  var views = [FIRST, SECOND];
  var buttons = views.map(function (view, i) {
    var b = el('button', 'seg__btn mono', view.label);
    b.type = 'button';
    b.id = 'media-tab-' + (i + 1);
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', 'media-panel');
    var locked = view === SECOND && !SECOND.live;
    if (locked) {
      b.disabled = true;
      b.setAttribute('aria-disabled', 'true');
      b.classList.add('is-locked');
    }
    tabs.appendChild(b);
    return b;
  });

  function pick(i) {
    buttons.forEach(function (b, j) {
      b.setAttribute('aria-selected', String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    tabs.style.setProperty('--seg-index', i);
    panel.setAttribute('aria-labelledby', buttons[i].id);
    render(views[i]);
  }

  buttons.forEach(function (b, i) {
    b.addEventListener('click', function () { if (!b.disabled) { pick(i); history.replaceState(null, '', i ? '#second' : '#app'); } });
  });
  // Arrow keys move between the segments that can be picked.
  tabs.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var open = buttons.filter(function (b) { return !b.disabled; });
    var at = open.indexOf(document.activeElement);
    if (at < 0) return;
    var next = open[(at + (e.key === 'ArrowRight' ? 1 : open.length - 1)) % open.length];
    next.focus(); next.click();
  });

  pick(location.hash === '#second' && SECOND.live ? 1 : 0);
})();
