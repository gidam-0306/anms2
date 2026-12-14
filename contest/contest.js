/* 공모전판 — 스크롤 등장, 오늘의 배움 단어, 배움 별자리 */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 스크롤하면 차례로 나타남 ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-visible'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- 메뉴: 낮 장면 위에서는 밝은 메뉴 ---------- */
  const nav = document.querySelector('[data-nav]');
  const hero = document.querySelector('[data-nhero]');
  const syncNav = () => {
    if (!nav || !hero) return;
    const overHero = window.scrollY < hero.offsetHeight - nav.offsetHeight;
    nav.classList.add('is-dark');
    nav.classList.toggle('is-day-top', overHero && hero.classList.contains('is-day'));
  };
  window.addEventListener('scroll', syncNav, { passive: true });
  if (hero) new MutationObserver(syncNav).observe(hero, { attributes: true, attributeFilter: ['class'] });
  syncNav();

  /* ---------- 오늘의 배움: 수강 과목이 번갈아 바뀜 (해·달이 이름에 닿는 순간에도 바로 다음 과목) ---------- */
  const WORDS = ['노인복지론', '사회문제론', '사회복지상담', '사회복지정보화', '사회복지행정론'];
  const EVERY = 3200; // 과목이 바뀌는 간격(ms)
  const wordEl = document.querySelector('[data-word]');
  let wi = 0, wordTimer;
  const nextWord = () => {
    wi = (wi + 1) % WORDS.length;
    wordEl.textContent = WORDS[wi];
    wordEl.classList.remove('is-flip'); void wordEl.offsetWidth; wordEl.classList.add('is-flip');
  };
  const loopWords = () => { clearInterval(wordTimer); if (!reduceMotion) wordTimer = setInterval(nextWord, EVERY); };
  if (hero && wordEl) {
    wordEl.textContent = WORDS[0];
    setTimeout(loopWords, 2600); // 첫 화면 글자가 다 나타난 뒤부터
    hero.addEventListener('nhero:shine', () => setTimeout(() => { nextWord(); loopWords(); }, 350)); // 이름이 빛난 직후
  }

  /* ---------- 배움 별자리 ---------- */
  const STARS = [ // 별 이름 = 영상 에피소드 이름 (별이 켜지면 같은 번호의 영상이 재생됨)
    { lbl: '학교 도착', title: '오늘도 헐레벌떡, 강의실 문을 열다', d: [10, 72], m: [22, 76], ep: 0 },
    { lbl: '수업 중', title: '20년 만에 다시 앉은 학생 의자', d: [30, 42], m: [72, 62], ep: 1 },
    { lbl: '발표', title: '다솜손길 팀, 배분신청서를 발표하다', d: [50, 64], m: [28, 46], ep: 2 },
    { lbl: '현장 실습', title: '주간활동센터에서 어르신들과 함께', d: [70, 36], m: [72, 30], ep: 3 },
    { lbl: '졸업을 향해', title: '과목 하나하나가 계단이 되어', d: [89, 20], m: [30, 13], ep: 4 },
  ];
  const sky = document.querySelector('[data-sky]');
  if (!sky) return;
  const svg = sky.querySelector('svg'), lines = sky.querySelector('[data-lines]'), dust = sky.querySelector('[data-dust]');
  const list = sky.querySelector('[data-starlist]'), done = sky.querySelector('[data-done]');
  const NS = 'http://www.w3.org/2000/svg';
  const mobile = window.matchMedia('(max-width: 640px)');
  let lit = 0;           // 지금까지 이어진 별 수
  let curStar = -1;      // 지금 이야기를 보여 주는 별
  // 별이 켜지면 그 시절의 영상을 재생하도록 알림
  const cue = (i, user) => { const ep = STARS[i].ep; if (ep != null) document.dispatchEvent(new CustomEvent('cx:star', { detail: { ep, user } })); };
  const btns = STARS.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'star';
    b.setAttribute('aria-label', `${i + 1}번째 별: ${s.lbl} — ${s.title}`);
    b.innerHTML = `<span class="star__lbl">${s.lbl}</span>`;
    b.addEventListener('click', () => pick(i, true));
    list.appendChild(b);
    return b;
  });
  const pos = (i) => (mobile.matches ? STARS[i].m : STARS[i].d);
  const layout = () => {
    const w = sky.clientWidth, h = sky.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    btns.forEach((b, i) => { const [x, y] = pos(i); b.style.left = `${x}%`; b.style.top = `${y}%`; });
    // 배경의 작은 별 먼지
    dust.innerHTML = '';
    const n = Math.round((w * h) / 2600);
    for (let k = 0; k < n; k++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (Math.random() * w).toFixed(1)); c.setAttribute('cy', (Math.random() * h).toFixed(1));
      c.setAttribute('r', (0.4 + Math.random() * 1.1).toFixed(2)); c.setAttribute('opacity', (0.15 + Math.random() * 0.55).toFixed(2));
      dust.appendChild(c);
    }
    // 이미 이어진 선 다시 그림 (애니메이션 없이)
    lines.innerHTML = '';
    for (let k = 1; k < lit; k++) addLine(k - 1, k, false);
  };
  const addLine = (a, b, animate = true) => {
    const w = sky.clientWidth, h = sky.clientHeight;
    const [x1, y1] = pos(a), [x2, y2] = pos(b);
    const X1 = (x1 / 100) * w, Y1 = (y1 / 100) * h, X2 = (x2 / 100) * w, Y2 = (y2 / 100) * h;
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', X1); l.setAttribute('y1', Y1); l.setAttribute('x2', X2); l.setAttribute('y2', Y2);
    l.style.setProperty('--len', Math.hypot(X2 - X1, Y2 - Y1).toFixed(1));
    if (!animate) l.style.animation = 'none', l.style.strokeDashoffset = '0';
    lines.appendChild(l);
  };
  const show = (i) => {
    const s = STARS[i]; curStar = i;
    btns.forEach((b, k) => b.classList.toggle('is-cur', k === i));
  };
  const mark = () => btns.forEach((b, k) => { b.classList.toggle('is-lit', k < lit); b.classList.toggle('is-next', k === lit); });
  // 별은 지금 재생 중인 영상을 따라 켜짐: 영상 i편이 시작되면 i번째 별까지 이어지고, 1편으로 돌아오면 별자리를 처음부터 다시 그림
  let doneT;
  const setStar = (i) => {
    if (i === 0 && lit > 1) { lit = 0; lines.innerHTML = ''; clearTimeout(doneT); done.hidden = true; }
    while (lit <= i) { lit++; if (lit > 1) addLine(lit - 2, lit - 1); }
    if (lit === STARS.length && done.hidden) { clearTimeout(doneT); doneT = setTimeout(() => { done.hidden = false; }, 900); }
    mark(); show(i);
  };
  document.addEventListener('cx:ep', (e) => setStar(e.detail.ep));
  // 별을 누르면 그 편의 영상으로 바로 이동 (별자리는 영상을 따라 맞춰짐)
  const pick = (i, user = false) => { cue(i, user); };
  mark();
  
  
  layout();
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
  mobile.addEventListener?.('change', layout);
})();

/* ---------- 영상 3부작: 화면에 보이면 1 → 2 → 3 이어서 재생, 끝나면 처음부터 ---------- */
(() => {
  const root = document.querySelector('[data-film]');
  if (!root) return;
  const vids = [...root.querySelectorAll('.film__vid')];
  const eps = [...root.querySelectorAll('[data-go-ep]')];
  const bars = eps.map((e) => e.querySelector('[data-bar]'));
  const cap = root.querySelector('.film__cap'), capNo = root.querySelector('[data-cap-no]'), capT = root.querySelector('[data-cap-t]');
  const playBtn = root.querySelector('[data-play]'), sndBtn = root.querySelector('[data-sound]'), sndT = root.querySelector('[data-sound-t]');
  const TITLES = ['학교 도착', '수업 중', '발표', '현장 실습', '졸업을 향해'];
  let cur = 0, inView = false, paused = false, muted = true;

  const setPlayIcon = () => {
    const ico = playBtn.querySelector('.film__ico');
    ico.className = `film__ico film__ico--${paused ? 'play' : 'pause'}`;
    playBtn.setAttribute('aria-label', paused ? '재생' : '일시정지');
  };
  const run = () => {
    const v = vids[cur];
    if (inView && !paused) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
  };
  const go = (i, fromStart = true) => {
    vids.forEach((v, k) => { if (k !== i) { v.pause(); } v.classList.toggle('is-on', k === i); });
    eps.forEach((e, k) => { e.classList.toggle('is-on', k === i); e.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    bars.forEach((b, k) => { b.style.width = k < i ? '100%' : '0%'; });
    cur = i;
    if (fromStart) vids[i].currentTime = 0;
    vids[i].muted = muted;
    if (i + 1 < vids.length) vids[i + 1].preload = 'auto'; // 다음 편을 미리 받아 둠
    capNo.textContent = `EPISODE 0${i + 1}`; capT.textContent = TITLES[i];
    cap.classList.remove('is-swap'); void cap.offsetWidth; cap.classList.add('is-swap');
    document.dispatchEvent(new CustomEvent('cx:ep', { detail: { ep: i } })); // 별자리도 같은 편으로
    run();
  };
  vids.forEach((v, k) => {
    v.addEventListener('timeupdate', () => { if (k === cur && v.duration) bars[k].style.width = `${(v.currentTime / v.duration) * 100}%`; });
    v.addEventListener('ended', () => { if (k === cur) go((k + 1) % vids.length); });
  });
  eps.forEach((e, k) => e.addEventListener('click', () => { paused = false; setPlayIcon(); go(k); }));
  document.addEventListener('cx:star', (e) => { const { ep, user } = e.detail; if (user) { paused = false; setPlayIcon(); } if (user || ep !== cur) go(ep); });
  playBtn.addEventListener('click', () => { paused = !paused; setPlayIcon(); run(); });
  sndBtn.addEventListener('click', () => {
    muted = !muted; vids.forEach((v) => { v.muted = muted; });
    sndBtn.setAttribute('aria-pressed', String(!muted)); sndT.textContent = muted ? '소리 켜기' : '소리 끄기';
    if (!muted && paused) { paused = false; setPlayIcon(); run(); }
  });
  // 동작 줄이기 설정이면 자동 재생하지 않음 (재생 버튼을 눌러야 시작)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) paused = true;
  setPlayIcon();
  document.dispatchEvent(new CustomEvent('cx:ep', { detail: { ep: cur } }));
  new IntersectionObserver((es) => { inView = es[0].isIntersecting; run(); }, { threshold: 0.35 }).observe(root.querySelector('.film__screen'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) vids[cur].pause(); else run(); });
})();

/* ---------- 뮤직 카페: 5곡 플레이리스트 (차례로 재생, 끝나면 처음부터) ---------- */
(() => {
  const root = document.querySelector('[data-cafe]');
  if (!root) return;
  const TRACKS = [
    { t: 'Whispered Fields', src: 'cafe-1.mp3', art: 'cafe-1.jpg', d: 279 },
    { t: 'Whispered Fields II', src: 'cafe-2.mp3', art: 'cafe-2.jpg', d: 241 },
    { t: '달빛 서재', src: 'cafe-3.mp3', art: 'cafe-3.jpg', d: 239 },
    { t: '창가의 첼로', src: 'cafe-4.mp3', art: 'cafe-4.jpg', d: 253 },
    { t: '내일의 도시', src: 'cafe-5.mp3', art: 'cafe-5.jpg', d: 248 },
  ];
  const au = root.querySelector('[data-audio]'), deck = root.querySelector('[data-deck]');
  const label = root.querySelector('[data-label]'), title = root.querySelector('[data-title]'), no = root.querySelector('[data-no]');
  const state = root.querySelector('[data-state]'), seek = root.querySelector('[data-seek]');
  const cur = root.querySelector('[data-cur]'), dur = root.querySelector('[data-dur]');
  const tog = root.querySelector('[data-toggle]'), pico = root.querySelector('[data-pico]'), plist = root.querySelector('[data-plist]');
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let i = 0, dragging = false;
  const rows = TRACKS.map((tr, k) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="trk"><span class="trk__art" style="background-image:url(${tr.art})"></span><span class="trk__t"><b>${tr.t}</b><span>TRACK 0${k + 1}</span></span><span class="trk__d">${fmt(tr.d)}</span></button>`;
    const b = li.firstChild;
    b.addEventListener('click', () => { if (k === i && !au.paused) au.pause(); else { load(k); play(); } });
    plist.appendChild(li);
    return b;
  });
  const load = (k) => {
    i = (k + TRACKS.length) % TRACKS.length;
    const tr = TRACKS[i];
    au.src = tr.src; au.load();
    label.style.backgroundImage = `url(${tr.art})`;
    title.textContent = tr.t; no.textContent = `Track 0${i + 1}`;
    dur.textContent = fmt(tr.d); cur.textContent = '0:00'; seek.value = 0; seek.style.setProperty('--p', '0%');
    rows.forEach((r, n) => { r.classList.toggle('is-on', n === i); r.setAttribute('aria-current', n === i ? 'true' : 'false'); });
  };
  const play = () => { const p = au.play(); if (p) p.catch(() => {}); };
  const sync = () => {
    const on = !au.paused;
    deck.classList.toggle('is-playing', on); root.classList.toggle('is-playing', on);
    pico.className = `pico pico--${on ? 'pause' : 'play'}`;
    tog.setAttribute('aria-label', on ? '일시정지' : '재생');
    state.textContent = on ? 'NOW PLAYING' : 'PAUSED';
  };
  au.addEventListener('play', sync); au.addEventListener('pause', sync);
  au.addEventListener('loadedmetadata', () => { if (isFinite(au.duration)) dur.textContent = fmt(au.duration); });
  au.addEventListener('timeupdate', () => {
    if (dragging || !au.duration) return;
    const p = au.currentTime / au.duration;
    seek.value = Math.round(p * 1000); seek.style.setProperty('--p', `${p * 100}%`); cur.textContent = fmt(au.currentTime);
  });
  au.addEventListener('ended', () => { load(i + 1); play(); }); // 다음 곡으로, 마지막 곡 뒤에는 처음부터
  seek.addEventListener('input', () => { dragging = true; seek.style.setProperty('--p', `${seek.value / 10}%`); if (au.duration) cur.textContent = fmt((seek.value / 1000) * au.duration); });
  seek.addEventListener('change', () => { if (au.duration) au.currentTime = (seek.value / 1000) * au.duration; dragging = false; });
  tog.addEventListener('click', () => (au.paused ? play() : au.pause()));
  root.querySelector('[data-prev]').addEventListener('click', () => { const was = !au.paused; if (au.currentTime > 3) au.currentTime = 0; else { load(i - 1); } if (was) play(); });
  root.querySelector('[data-next]').addEventListener('click', () => { const was = !au.paused; load(i + 1); if (was) play(); });
  // 영상 소리를 켠 채로 음악을 틀면 영상 소리는 끔 (두 소리가 겹치지 않게)
  au.addEventListener('play', () => { const b = document.querySelector('[data-sound][aria-pressed="true"]'); if (b) b.click(); });
  // 상단바 '뮤직카페'의 ON AIR 표시: 음악이 흐르는 동안 불이 켜지고 깜박임
  const onair = document.querySelector('[data-onair]');
  const air = () => {
    if (!onair) return;
    const on = !au.paused;
    onair.classList.toggle('is-live', on);
    onair.setAttribute('aria-pressed', String(on));
    onair.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기');
  };
  au.addEventListener('play', air); au.addEventListener('pause', air);
  load(4); sync(); air(); // 기본으로 5번 트랙(내일의 도시)이 올라가 있음

  /* ---------- 홈 라디오: 첫 화면이 열리면 항상 5번 트랙으로 ON AIR ----------
   * - 페이지를 열면 바로 5번 트랙 재생을 시도
   * - 브라우저가 소리 자동 재생을 막으면, 방문자가 처음 화면을 누르거나 키를 누르는 순간 시작
   * - 뮤직 카페에서 다른 곡을 고르면 그 곡이 재생되지만, 홈(첫 화면)으로 돌아오면 다시 5번 트랙 */
  const HOME = 4;
  const heroEl = document.querySelector('[data-nhero]');
  let started = false;
  let radioOff = false; // ON AIR 버튼으로 끈 상태: 홈으로 돌아와도 다시 켜지지 않음
  const homeAir = () => {
    if (radioOff) return;
    if (i !== HOME) load(HOME);
    const p = au.play();
    if (p) p.then(() => { started = true; }).catch(() => {});
    else started = true;
  };
  au.addEventListener('play', () => { started = true; });
  // 처음 한 번의 터치·클릭·키 입력으로 소리 시작 (뮤직 카페의 버튼을 누른 경우는 그 버튼의 동작을 따름)
  const firstGesture = (e) => {
    if (started) return off();
    if (e.target.closest && e.target.closest('[data-cafe] button, [data-cafe] input, [data-onair]')) return off();
    homeAir(); off();
  };
  const off = () => ['pointerdown', 'keydown', 'touchend'].forEach((t) => document.removeEventListener(t, firstGesture, true));
  ['pointerdown', 'keydown', 'touchend'].forEach((t) => document.addEventListener(t, firstGesture, true));
  // 상단바 ON AIR 버튼: 누르면 끄고, 한 번 더 누르면 다시 켬
  if (onair) onair.addEventListener('click', () => {
    if (!au.paused) { radioOff = true; au.pause(); }
    else { radioOff = false; if (!started) load(HOME); play(); }
  });
  // 뮤직 카페에서 직접 재생하면 ON AIR도 다시 켜진 상태로
  root.addEventListener('click', (e) => { if (e.target.closest('button')) radioOff = false; });
  homeAir();
  // 홈으로 돌아오면(첫 화면이 다시 보이면) 5번 트랙으로
  if (heroEl) {
    let wasAway = false;
    new IntersectionObserver((es) => {
      const e = es[0];
      if (e.intersectionRatio < 0.2) wasAway = true;
      else if (e.intersectionRatio >= 0.6 && wasAway) {
        wasAway = false;
        if (i !== HOME || au.paused) homeAir();
      }
    }, { threshold: [0, 0.2, 0.6] }).observe(heroEl);
  }
})();
