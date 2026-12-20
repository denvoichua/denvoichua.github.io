# Nhà Thờ Việt Nam

베트남 성당·성지 정보 사이트입니다. 서버 없이 GitHub Pages에서 바로 돌아갑니다.

## 페이지

| 파일 | 내용 |
|---|---|
| `index.html` | 메인: 하늘·구름 히어로, 오늘의 말씀 띠, 검색, 성탄 배너, 추천 성당, 지도와 목록, 착한 목자 그림 |
| `nha-tho.html?id=ham-long` | 성당 상세: 다음 미사, 요일별 미사 시간, 고해·성체조배 안내, 연락처, 지도, 길찾기, 공유 |
| `ban-do-hanh-huong.html` | 내 순례 지도: 34개 성·시를 눌러 색칠, 로그인하면 계정에 저장, 이미지로 저장 |
| `dang-nhap.html` | Google로 로그인, 처음 한 번만 세례명 입력 |
| `trang-cua-toi.html` | 마이 페이지: 프로필, 순례 통계, 저장한 성당, 로그아웃, 탈퇴 |

## 데이터

- 구글 시트의 **nha_tho** 탭을 그대로 읽어 옵니다. 시트를 고치면 사이트에 바로 반영돼요.
- 시트를 읽지 못할 때는 `assets/data/fallback.json`(2026-12-20 기준 30곳)을 대신 보여 줍니다.
- 시트는 "링크가 있는 모든 사용자 – 뷰어"로 공유되어 있어야 합니다.
- 열 이름(첫 줄)은 바꾸지 마세요. 사이트가 열 이름으로 데이터를 찾습니다.

## 설정 — `assets/js/config.js`

- `SHEET_ID`, `SHEET_TAB`: 구글 시트 주소와 탭 이름
- `LOI_CHUA`: 오늘의 말씀 띠 문구 (사용 허락을 받은 번역본으로 넣어 주세요)
- `FORM_URL`: 정보 수정 제안용 구글 폼 주소 (비워 두면 링크가 숨겨져요)
- `BANNER`: 메인 배너 문구와 링크

## 로그인 켜기 (Google 로그인 + Firebase, 무료)

1. https://console.firebase.google.com → **프로젝트 추가** (애널리틱스는 꺼도 됨).
2. 프로젝트 홈에서 **`</>` 웹 앱 추가** → 나오는 `firebaseConfig`의 `apiKey`, `authDomain`, `projectId`, `appId`를 `assets/js/config.js`의 `FIREBASE`에 넣기. (공개 값이라 코드에 넣어도 됩니다.)
3. **Authentication → 시작하기 → 로그인 방법 → Google** 사용 설정.
4. **Authentication → 설정 → 승인된 도메인**에 `baoyen1107.github.io` 추가.
5. **Firestore Database → 데이터베이스 만들기** (위치 `asia-southeast1`, 프로덕션 모드) → **규칙** 탭에 `firebase/firestore.rules` 내용을 붙여넣고 **게시**.

설정값을 비워 두면 로그인 메뉴가 숨겨지고, 순례 지도는 브라우저에만 저장됩니다.
무료 요금제(Spark)는 결제 수단 등록이 필요 없어 요금이 청구되지 않습니다.

## GitHub Pages에 올리기 — 주소: https://denvoichua.github.io

1. github.com 오른쪽 위 **+ → New organization → Free**에서 조직 이름을 `denvoichua`로 만들어요.
2. 그 조직에서 **New repository** → 이름을 정확히 `denvoichua.github.io`로 입력 → **Public** → Create.
3. **Add file → Upload files**에서 이 폴더 안의 파일과 폴더를 모두 끌어다 놓고 **Commit changes**.
4. **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main** / **(root)** → Save.
5. 1~2분 뒤 https://denvoichua.github.io 에서 열려요.

나중에 내 도메인을 붙이려면 Settings → Pages → Custom domain에 입력하면 됩니다.

## 사용한 것

- 지도: Leaflet 1.9.4, 배경 지도 © OpenStreetMap (tile.openstreetmap.org)
- 성·시 경계: Free-GIS-Data (nguyenduy1133), 2025년 개편 34개 성·시
- 좌표: OpenStreetMap (ODbL)
- 글꼴: Be Vietnam Pro, Lora (Google Fonts)
- 착한 목자 그림: 사용자 제공. 공개 전 출처·저작권을 확인하세요.
