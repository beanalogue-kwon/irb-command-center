# irb-command-center

S&R Lab **IRB 커맨드 센터** 앱을 GitHub Pages에서 전체 화면으로 여는 **정적 로더**입니다.

- 배포 주소: <https://beanalogue-kwon.github.io/irb-command-center/>
- 구성: `index.html` 하나. Google Apps Script 웹앱(`/exec`)을 `iframe`으로 전체 화면에 띄우고,
  로딩 표시와 "새 창/시크릿 창으로 열기" 보조 버튼을 제공합니다.
- 이유: 브라우저에 여러 구글 계정이 로그인된 상태에서 구글 사이트/드라이브 임베드가
  `현재 파일을 열 수 없습니다`로 가려지는 문제를 피하기 위해, 중립 도메인에서 앱만 띄웁니다.

## 이 저장소에 없는 것

연구명·참여자 정보·연락처·PIN·시트 ID·이메일 등 **어떤 민감 데이터도 저장하지 않습니다.**
앱의 데이터는 모두 Apps Script와 연결된 비공개 스프레드시트에 있고,
이 페이지는 그 앱의 공개 주소만 불러옵니다. 접근 통제는 앱 자체의 잠금 화면이 담당합니다.

## 수정 방법

`index.html`의 iframe `src`만 앱 배포 주소(`/exec`)입니다. 앱을 새로 배포해 주소가 바뀌면
`src`, `#openNew`, `#rescue`, `noscript` 안의 주소 4곳을 함께 바꿔 주세요.

GitHub Pages: `main` 브랜치 루트(`/`)에서 제공됩니다.
