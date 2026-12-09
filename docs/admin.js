// 공지 관리: notices.json 을 깃허브에 바로 저장
(function () {
  const S = window.SITE, N = window.Notices;
  const $ = id => document.getElementById(id);
  const SITE_URL = `https://${S.owner.toLowerCase()}.github.io/${S.repo}/`;
  const KEY = 'nooluk_admin_token';

  let token = '', sha = null, items = [], sel = -1, dirty = false;
  let pendingImg = null;   // { blob, ext, dataUrl } 아직 안 올린 사진
  let formImage = '';      // 이미 올라간 사진 주소

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200);
  }
  function setDirty(v) { dirty = v; $('dirty').textContent = v ? '● 저장 안 됨' : ''; }
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  // ---------- 로그인 ----------
  async function login(t) {
    $('loginMsg').textContent = '확인 중…';
    try {
      const f = await N.readFile(t, 'notices.json');
      token = t; sha = f.sha;
      items = JSON.parse(f.text || '[]');
      if (!Array.isArray(items)) items = [];
      items.forEach((n, i) => { if (!n.id) n.id = 'n' + (Date.now() - i * 1000); });
      try { localStorage.setItem(KEY, t); } catch {}
      $('login').hidden = true; $('editor').hidden = false;
      renderList(); newForm(); setDirty(false);
    } catch (e) {
      $('loginMsg').textContent =
        e.status === 401 ? '토큰이 틀렸거나 만료됐어요.' :
        e.status === 404 ? '저장소나 notices.json 을 못 찾았어요. 토큰에 이 저장소 권한이 있는지 확인해 주세요.' :
        e.status === 403 ? '권한이 부족해요. Contents: Read and write 로 만들어 주세요.' :
        '로그인 실패: ' + e.message;
    }
  }
  $('loginBtn').onclick = () => { const t = $('token').value.trim(); if (t) login(t); };
  $('token').onkeydown = e => { if (e.key === 'Enter') $('loginBtn').click(); };
  $('logoutBtn').onclick = () => {
    if (dirty && !confirm('저장 안 한 내용이 있어요. 그래도 로그아웃할까요?')) return;
    try { localStorage.removeItem(KEY); } catch {}
    location.reload();
  };
  try { const saved = localStorage.getItem(KEY); if (saved) { $('token').value = saved; login(saved); } } catch {}

  // ---------- 목록 ----------
  function renderList() {
    const ul = $('list');
    if (!items.length) { ul.innerHTML = '<li style="color:var(--sub);justify-content:center">공지가 없어요</li>'; return; }
    ul.innerHTML = items.map((n, i) => `
      <li class="${i === sel ? 'sel' : ''}" data-i="${i}">
        <span class="k ${n.tag === '업데이트' ? 'u' : ''}">${N.esc(n.tag || '공지')}</span>
        <span class="t" data-act="edit">${N.esc(n.title)}${n.image ? ' 🖼' : ''}</span>
        <span class="d">${N.esc(n.date || '')}</span>
        <button class="mini" data-act="up" title="위로">▲</button>
        <button class="mini" data-act="down" title="아래로">▼</button>
      </li>`).join('');
  }
  $('list').onclick = e => {
    const li = e.target.closest('li[data-i]'); if (!li) return;
    const i = +li.dataset.i, act = e.target.dataset.act || 'edit';
    if (act === 'up' && i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; if (sel === i) sel--; else if (sel === i - 1) sel++; setDirty(true); renderList(); }
    else if (act === 'down' && i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; if (sel === i) sel++; else if (sel === i + 1) sel--; setDirty(true); renderList(); }
    else if (act === 'edit') editForm(i);
  };

  // ---------- 입력 폼 ----------
  function today() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  // 저장 형식: "12-10" (접속기 표시용) + dateFull
  function toShort(iso) { return iso ? iso.slice(5) : ''; }
  function toIso(n) {
    if (n.dateFull) return n.dateFull;
    const m = /^(\d{1,2})-(\d{1,2})$/.exec(n.date || '');
    return m ? `${new Date().getFullYear()}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : today();
  }

  function fillForm(n) {
    $('fTag').value = n.tag || '공지';
    $('fDate').value = n ? toIso(n) : today();
    $('fTitle').value = n.title || '';
    $('fBody').value = n.body || '';
    $('fUrl').value = (n.url && !n.url.startsWith(SITE_URL)) ? n.url : '';
    $('fFile').value = '';
    pendingImg = null; formImage = n.image || '';
    showImg(formImage);
    preview();
  }
  function newForm() {
    sel = -1; renderList();
    $('formTitle').textContent = '새 공지'; $('delBtn').hidden = true;
    fillForm({ tag: '공지', dateFull: today() });
  }
  function editForm(i) {
    sel = i; renderList();
    $('formTitle').textContent = '공지 수정'; $('delBtn').hidden = false;
    fillForm(items[i]);
  }
  $('newBtn').onclick = newForm;

  function showImg(src) {
    const im = $('fImgPrev');
    if (src) { im.src = src; im.hidden = false; $('removeImg').hidden = false; }
    else { im.hidden = true; $('removeImg').hidden = true; }
  }
  $('removeImg').onclick = () => { pendingImg = null; formImage = ''; $('fFile').value = ''; showImg(''); };

  // 사진은 가로 1280 이하 JPG 로 줄여서 올림
  $('fFile').onchange = async () => {
    const f = $('fFile').files[0]; if (!f) return;
    if (f.type === 'image/gif') {
      if (f.size > 8 * 1048576) { toast('GIF 는 8MB 이하로 넣어 주세요'); return; }
      const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
      pendingImg = { b64: dataUrl.split(',')[1], ext: 'gif', dataUrl }; showImg(dataUrl); return;
    }
    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(f); });
    const scale = Math.min(1, 1280 / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.86);
    pendingImg = { b64: dataUrl.split(',')[1], ext: 'jpg', dataUrl };
    showImg(dataUrl);
  };

  function preview() {
    $('pTitle').textContent = $('fTitle').value || '(제목)';
    $('pBody').innerHTML = N.richText($('fBody').value) || '<span style="color:var(--sub)">(내용)</span>';
  }
  ['fTitle', 'fBody'].forEach(id => $(id).addEventListener('input', preview));

  $('applyBtn').onclick = () => {
    const title = $('fTitle').value.trim();
    if (!title) { toast('제목을 써 주세요'); return; }
    const iso = $('fDate').value || today();
    const base = sel >= 0 ? items[sel] : { id: 'n' + Date.now() };
    const n = {
      id: base.id,
      tag: $('fTag').value,
      title,
      date: toShort(iso),
      dateFull: iso,
      body: $('fBody').value.replace(/\s+$/, ''),
      image: formImage,
      url: $('fUrl').value.trim()
    };
    if (pendingImg) n._img = pendingImg;
    else if (base._img && formImage === base.image) n._img = base._img;
    if (n._img) n.image = n._img.dataUrl;  // 미리보기용 (저장할 때 실제 주소로 바뀜)
    if (sel >= 0) items[sel] = n; else { items.unshift(n); sel = 0; }
    setDirty(true); renderList();
    $('formTitle').textContent = '공지 수정'; $('delBtn').hidden = false;
    toast('목록에 반영했어요. "저장하고 올리기"를 눌러 주세요');
  };

  $('delBtn').onclick = () => {
    if (sel < 0) return;
    if (!confirm(`"${items[sel].title}" 공지를 지울까요?`)) return;
    items.splice(sel, 1); setDirty(true); newForm();
  };

  // ---------- 저장 ----------
  $('saveBtn').onclick = async () => {
    const btn = $('saveBtn'); btn.disabled = true;
    const msg = t => { $('saveMsg').textContent = t; };
    try {
      // 1) 새 사진 올리기
      for (const n of items) {
        if (!n._img) continue;
        msg(`사진 올리는 중… (${n.title})`);
        const path = `notice-images/${Date.now()}.${n._img.ext}`;
        await N.writeFile(token, path, n._img.b64, `공지 사진: ${n.title}`);
        n.image = `https://raw.githubusercontent.com/${S.owner}/${S.repo}/${S.branch}/${path}`;
        delete n._img;
      }
      // 2) notices.json 저장 (링크가 없으면 홈페이지 공지로)
      const out = items.map(n => {
        const o = { id: n.id, tag: n.tag || '공지', title: n.title, date: n.date || '' };
        if (n.dateFull) o.dateFull = n.dateFull;
        if (n.body) o.body = n.body;
        if (n.image) o.image = n.image;
        o.url = n.url && !n.url.startsWith(SITE_URL) ? n.url : SITE_URL + '#n=' + encodeURIComponent(n.id);
        return o;
      });
      msg('공지 저장 중…');
      const text = JSON.stringify(out, null, 2) + '\n';
      const r = await N.writeFile(token, 'notices.json', N.b64encode(text), '공지 수정 (홈페이지 관리자)', sha);
      sha = r.content.sha;
      items = out.map(o => ({ ...o }));
      setDirty(false); renderList();
      msg('올렸어요! 홈페이지는 바로, 접속기에는 최대 5분 뒤에 보여요.');
      toast('저장 완료');
    } catch (e) {
      if (e.status === 409 || e.status === 422) msg('다른 곳에서 notices.json 이 바뀌었어요. 새로고침 후 다시 해 주세요. (깃허브 데스크톱으로 올렸다면 Pull 도 해 주세요)');
      else msg('저장 실패: ' + e.message);
    } finally { btn.disabled = false; }
  };
})();
