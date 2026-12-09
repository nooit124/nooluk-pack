// 누룩 빌리지 홈페이지
(function () {
  const S = window.SITE, N = window.Notices;
  const $ = id => document.getElementById(id);

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800);
  }

  // ---- 기본 정보 ----
  $('addr').textContent = S.server;
  $('ver').textContent = 'MINECRAFT ' + S.version;
  $('reqVer').textContent = S.version;
  $('copyAddr').onclick = async () => {
    try { await navigator.clipboard.writeText(S.server); toast('서버 주소를 복사했어요'); } catch { toast(S.server); }
  };

  // ---- 다운로드 (깃허브 릴리스의 최신 설치 파일) ----
  const dlUrl = `https://github.com/${S.owner}/${S.repo}/releases/latest/download/${S.installer}`;
  document.querySelectorAll('[data-dl]').forEach(a => { a.href = dlUrl; });
  fetch(`https://api.github.com/repos/${S.owner}/${S.repo}/releases/latest`)
    .then(r => r.ok ? r.json() : null)
    .then(r => {
      if (!r) return;
      // 이름이 달라도 .exe 가 있으면 그걸 받게 함
      const asset = (r.assets || []).find(a => a.name === S.installer) || (r.assets || []).find(a => /\.exe$/i.test(a.name));
      if (asset) document.querySelectorAll('[data-dl]').forEach(a => { a.href = asset.browser_download_url; });
      const mb = asset ? ' · ' + (asset.size / 1048576).toFixed(0) + 'MB' : '';
      $('dlInfo').textContent = `Windows 10 / 11 · 버전 ${r.tag_name}${mb}`;
    }).catch(() => {});

  // ---- 서버 상태 ----
  async function status() {
    const el = $('status');
    try {
      const r = await fetch('https://api.mcsrvstat.us/3/' + encodeURIComponent(S.server));
      const s = await r.json();
      el.className = 'status ' + (s.online ? 'on' : 'off');
      el.querySelector('span').textContent = s.online
        ? `서버 열림 · ${s.players?.online ?? 0} / ${s.players?.max ?? 0}명`
        : '서버 점검 중';
    } catch {
      el.className = 'status';
      el.querySelector('span').textContent = '서버 상태를 알 수 없어요';
    }
  }
  status(); setInterval(status, 60000);

  // ---- 소개 ----
  $('features').innerHTML = (S.features || []).map(f => `
    <div class="panel feature">
      <span class="tag">${N.esc(f.tag)}</span>
      <h3>${N.esc(f.title)}</h3>
      <p>${N.esc(f.text)}</p>
    </div>`).join('');
  if (S.gallery && S.gallery.length) {
    $('gallery').innerHTML = S.gallery.map(src => `<img src="${N.esc(src)}" alt="" loading="lazy">`).join('');
    $('gallery').onclick = e => { if (e.target.tagName === 'IMG') window.open(e.target.src, '_blank'); };
  }

  // ---- 링크 ----
  const L = S.links || {};
  const linkHtml = [];
  if (L.discord) linkHtml.push(`<a href="${N.esc(L.discord)}" target="_blank" rel="noopener">디스코드</a>`);
  if (L.youtube) linkHtml.push(`<a href="${N.esc(L.youtube)}" target="_blank" rel="noopener">유튜브</a>`);
  $('links').innerHTML = linkHtml.join('');

  // ---- 공지 ----
  let notices = [], tab = 'all', limit = 8;
  function render() {
    const list = notices.filter(n => tab === 'all' || (n.tag || '공지') === tab);
    const ul = $('noticeList');
    if (!list.length) { ul.innerHTML = '<li class="empty">새 소식이 없어요</li>'; $('more').hidden = true; return; }
    ul.innerHTML = list.slice(0, limit).map(n => `
      <li data-id="${N.esc(n.id)}">
        <span class="k ${n.tag === '업데이트' ? 'u' : ''}">${N.esc(n.tag || '공지')}</span>
        <span class="t">${N.esc(n.title)}</span>
        <span class="d">${N.esc(n.date || '')}</span>
      </li>`).join('');
    $('more').hidden = list.length <= limit;
  }
  $('more').onclick = () => { limit += 10; render(); };
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    tab = b.dataset.tab; limit = 8; render();
  });
  $('noticeList').onclick = e => {
    const li = e.target.closest('li[data-id]');
    if (li) openNotice(li.dataset.id);
  };

  function openNotice(id) {
    const n = notices.find(x => x.id === id);
    if (!n) return;
    // 본문이 없고 바깥 링크만 있으면 그 링크로
    if (!n.body && !n.image && n.url && !n.url.includes('#n=')) { window.open(n.url, '_blank'); return; }
    $('mMeta').innerHTML = `<span class="notices"><span class="k ${n.tag === '업데이트' ? 'u' : ''}" style="font-size:12px;font-weight:700;padding:2px 9px;border-radius:6px">${N.esc(n.tag || '공지')}</span></span><span>${N.esc(n.date || '')}</span>`;
    $('mTitle').textContent = n.title;
    const img = $('mImg');
    if (n.image) { img.src = n.image; img.hidden = false; } else img.hidden = true;
    let body = n.body ? N.richText(n.body) : '<span style="color:var(--sub)">내용이 없어요.</span>';
    if (n.url && !n.url.includes('#n=')) body += `<p style="margin-top:14px"><a href="${N.esc(n.url)}" target="_blank" rel="noopener">자세히 보기 →</a></p>`;
    $('mBody').innerHTML = body;
    $('modal').classList.add('open');
    history.replaceState(null, '', '#n=' + encodeURIComponent(id));
  }
  function closeModal() {
    $('modal').classList.remove('open');
    history.replaceState(null, '', location.pathname + location.search);
  }
  $('close').onclick = closeModal;
  $('modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  N.loadNotices().then(list => {
    notices = list; render();
    const m = location.hash.match(/^#n=(.+)$/);
    if (m) { openNotice(decodeURIComponent(m[1])); document.getElementById('notice').scrollIntoView(); }
  }).catch(() => { $('noticeList').innerHTML = '<li class="empty">공지를 불러오지 못했어요</li>'; });

  // ---- 스크롤 효과 ----
  function onScroll() {
    const y = scrollY;
    $('top').classList.toggle('scrolled', y > 20);
    const k = Math.min(1, y / (innerHeight * .8));
    $('scrim').style.background = `rgba(14,16,21,${(k * .5).toFixed(3)})`;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
