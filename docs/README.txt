누룩 빌리지 홈페이지 (깃허브 페이지)

[처음 한 번]
1. 이 docs 폴더를 깃허브 저장소 폴더(nooluk-pack) 맨 위에 그대로 넣기
   nooluk-pack/
     docs/        ← 여기
     pack/
     manifest.json
     notices.json
2. 깃허브 데스크톱에서 Commit → Push
3. 깃허브 웹사이트 → 저장소 → Settings → Pages
   Source: Deploy from a branch / Branch: main, 폴더: /docs → Save
4. 1~2분 뒤 https://nooit124.github.io/nooluk-pack/ 접속

[접속기 설치 파일 올리기 (다운로드 버튼)]
- 저장소 → Releases → Create a new release
- Tag: v1.0.2 같은 버전 / 파일: dist 폴더의 NoolukVillage-Setup.exe 끌어다 놓기 → Publish
- 홈페이지 다운로드 버튼은 항상 "가장 최근 릴리스"의 NoolukVillage-Setup.exe 를 받음
  (파일 이름을 바꾸면 안 됨)

[공지 쓰기]
- https://nooit124.github.io/nooluk-pack/admin.html
- 처음에 깃허브 토큰으로 로그인 (만드는 법은 페이지에 적혀 있음)
- 저장하면 홈페이지에는 바로, 접속기에는 최대 5분 뒤 반영
- 웹에서 공지를 올린 뒤 깃허브 데스크톱을 쓸 땐 먼저 Fetch origin → Pull origin 하기

[소개 글·스크린샷 바꾸기]
- docs/config.js 를 메모장으로 열어서 수정
- 스크린샷은 docs/gallery 폴더에 넣고 config.js 의 gallery 에 파일 이름 적기
