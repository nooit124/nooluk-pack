// 홈페이지 설정 — 여기만 바꾸면 됨
window.SITE = {
  name: '누룩 빌리지',
  owner: 'nooit124',          // 깃허브 아이디
  repo: 'nooluk-pack',        // 저장소 이름
  branch: 'main',
  server: 'noolook.o-r.kr',   // 마인크래프트 서버 주소
  version: '1.21.1 Fabric',
  installer: 'NoolukVillage-Setup.exe',   // 릴리스에 올린 설치 파일 이름 (고정)
  links: { discord: '', youtube: '' },

  // 서버 소개 카드
  features: [
    { tag: '요리', title: '요리 미니게임', text: '도마·냄비·팬·오븐으로 직접 만드는 요리. 솜씨에 따라 레어부터 레전드리까지 등급이 붙어요.' },
    { tag: '낚시', title: '통발과 낚시', text: '잡을 때마다 크기(cm)가 달라요. 큰 놈일수록, 등급이 높을수록 비싸게 팔려요.' },
    { tag: '도감', title: '선착순 도감', text: '블록·광물·바다·사냥… 카테고리별 도감을 채우고 서버 첫 등록자가 되어 보세요.' },
    { tag: '탈것', title: '탈것 수집', text: '무당벌레, 뛰어다니는 두꺼비, 활공하는 부엉이, 하늘을 나는 그리폰까지.' },
    { tag: '경제', title: '마을 경제', text: '상점 NPC와 거래하고, 행운 복권으로 한 방을 노려 보세요.' },
    { tag: '마을', title: '함께 사는 마을', text: '누룩 빌리지에 집을 짓고 이웃과 함께 살아가요.' }
  ],

  // 스크린샷: docs/gallery 폴더에 이미지를 넣고 파일 이름을 적기 (없으면 숨김)
  gallery: [
    // 'gallery/village.jpg',
  ]
};
