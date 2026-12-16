// 공지 읽기·쓰기 공용 (깃허브 API)
(function () {
  const S = window.SITE;
  const API = `https://api.github.com/repos/${S.owner}/${S.repo}/contents/`;

  function b64encode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64decode(b64) {
    const bin = atob(b64.replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // 공지 목록 읽기: API(바로 반영) → 실패하면 raw 주소
  async function loadNotices() {
    try {
      const r = await fetch(API + 'notices.json?ref=' + S.branch + '&t=' + Date.now(), { headers: { Accept: 'application/vnd.github.raw+json' } });
      if (r.ok) return normalize(await r.json());
    } catch {}
    const r = await fetch(`https://raw.githubusercontent.com/${S.owner}/${S.repo}/${S.branch}/notices.json?t=${Date.now()}`);
    return normalize(await r.json());
  }

  function normalize(list) {
    return (Array.isArray(list) ? list : []).map((n, i) => ({ ...n, id: n.id || 'n' + i }));
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  // 본문: 줄바꿈 + 주소 자동 링크 + **굵게**
  function richText(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
      .replace(/\n/g, '<br>');
  }

  // ---- 관리자용 ----
  async function gh(token, path, opts = {}) {
    const r = await fetch(API + path, {
      ...opts,
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', ...(opts.headers || {}) }
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error(body.message || ('HTTP ' + r.status));
      e.status = r.status;
      throw e;
    }
    return body;
  }

  async function readFile(token, path) {
    const f = await gh(token, path + '?ref=' + S.branch + '&t=' + Date.now());
    return { sha: f.sha, text: b64decode(f.content) };
  }

  async function writeFile(token, path, base64, message, sha) {
    return gh(token, path, {
      method: 'PUT',
      body: JSON.stringify({ message, content: base64, branch: S.branch, ...(sha ? { sha } : {}) })
    });
  }

  window.Notices = { loadNotices, normalize, esc, richText, readFile, writeFile, b64encode, gh };
})();


// 배경: 저장소 launcher/bg.jpg (접속기 배경과 같은 그림) — 받아지면 바꿔 끼움, 아니면 assets/bg.jpg 그대로
(function () {
  try {
    const S = window.SITE;
    if (!S || !S.owner) return;
    const url = `https://raw.githubusercontent.com/${S.owner}/${S.repo}/${S.branch || 'main'}/launcher/bg.jpg?t=${Math.floor(Date.now() / 300000)}`;
    const img = new Image();
    img.onload = () => document.querySelectorAll('.bg').forEach(el => { el.style.backgroundImage = `url("${url}")`; });
    img.src = url;
  } catch (e) {}
})();
