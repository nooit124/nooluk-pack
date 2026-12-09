// 깃허브에 올리기 전에 실행: pack 폴더를 훑어서 manifest.json 을 만듦
// 사용: MAKE_MANIFEST.bat 더블클릭 (node 필요)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'pack.config.json'), 'utf8'));
const PACK = path.join(__dirname, 'pack');

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else if (!name.startsWith('.') && !name.endsWith('_넣기.txt')) out.push(full);
  }
  return out;
}

const files = walk(PACK).map(full => {
  const rel = path.relative(PACK, full).split(path.sep).join('/');
  const buf = fs.readFileSync(full);
  return {
    path: rel,
    url: cfg.rawBase + rel.split('/').map(encodeURIComponent).join('/'),
    sha1: crypto.createHash('sha1').update(buf).digest('hex'),
    size: buf.length,
    ...(cfg.once.some(o => rel === o || rel.startsWith(o.replace(/\/?$/, '/'))) ? { once: true } : {})
  };
});

const manifest = {
  minecraft: cfg.minecraft,
  fabricLoader: cfg.fabricLoader || undefined,
  managed: cfg.managed,
  updated: new Date().toISOString(),
  files
};
fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`manifest.json 완료: 파일 ${files.length}개`);
for (const f of files) console.log(' -', f.path, (f.size / 1024).toFixed(0) + 'KB', f.once ? '(처음 한 번만)' : '');
