# irb-command-center

S&R Lab **IRB 커맨드 센터** 앱의 화면(UI)만 GitHub Pages에서 정적으로 제공하는 저장소입니다.

- 배포 주소: <https://beanalogue-kwon.github.io/irb-command-center/>
- 구성: `index.html` 하나. 잠금화면·대시보드·이력·권한관리·스파크 챗봇 UI를 정적 HTML/CSS/JS로 담고 있습니다.

## 구조 — 왜 iframe이 아니라 JSON API인가

브라우저에 여러 구글 계정이 로그인된 상태에서 `script.google.com/macros/s/.../exec`를 프레임/창으로 열면,
브라우저가 함께 보내는 구글 쿠키 때문에 Google이 세션을 섞어 **"현재 파일을 열 수 없습니다"** 화면을 띄웁니다.

그래서 이 페이지는 Apps Script를 **화면으로 열지 않고, 데이터 API로만** 호출합니다.

```
[GitHub Pages index.html]  --POST (credentials: 'omit')-->  [Apps Script doPost]  -->  [IRB_Master_DB 시트]
        화면만 담당                  JSON {action, args}              인증·권한·데이터        정본 데이터
```

- 요청: `POST <EXEC_URL>`, `Content-Type: text/plain;charset=utf-8`, 본문 `{"action":"apiBoot","args":["<세션토큰>"]}`
- 응답: `{"ok":true,...}` 또는 `{"ok":false,"error":"...","needLogin":true}`
- `credentials: 'omit'` 이므로 구글 로그인 쿠키를 아예 보내지 않습니다. 계정이 몇 개 로그인돼 있든 결과가 같습니다.
- 로그인은 앱 자체 잠금화면(이름/이메일 + 접속코드)이 담당하고, 서버는 `apiLogin`을 뺀 모든 동작에 유효한 세션 토큰을 요구합니다.

## 이 저장소에 없는 것

연구명·참여자 정보·연락처·PIN·시트 ID·이메일 등 **어떤 민감 데이터도 저장하지 않습니다.**
데이터는 모두 Apps Script와 연결된 비공개 스프레드시트에 있고, 이 페이지는 공개 API 주소만 알고 있습니다.

## 수정 방법

- 앱 배포 주소(`/exec`)를 바꾸면 `index.html`의 `EXEC_URL` 상수 **한 곳만** 고치면 됩니다.
- UI를 고칠 때도 서버 코드(`Code.gs`)는 건드리지 않습니다.
- GitHub Pages: `main` 브랜치 루트(`/`)에서 제공됩니다.
