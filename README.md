# IRB 커맨드 센터 (v5)

S&R Lab · 권찬영 연구자의 IRB 과제·심의 이력을 한 화면에서 관리하는 웹앱입니다.

- **화면(정적)**: 이 저장소의 `index.html` — GitHub Pages
- **데이터·API**: Google Apps Script `doPost` JSON API + Google 시트 `IRB_Master_DB`
- **문서 편집**: 랩 이음오피스(`https://beanalogue.github.io/hwp-web/`) — `?open=`/`?folder=` 딥링크로 연결

## 구조

```
브라우저(GitHub Pages)  --POST JSON-->  Apps Script /exec  -->  IRB_Master_DB
        |                                     |
        └─ 변경대비표 생성·모순 스캔은 브라우저 안에서만 계산(서버 전송 없음)
```

- `credentials: 'omit'` 으로 호출해 Google 로그인 쿠키를 보내지 않습니다(다중 계정 충돌 없음).
- 모든 API는 로그인 세션 토큰이 없으면 데이터를 반환하지 않습니다(`{"ok":false,"code":"AUTH"}`). `apiLogin`·`apiPing`만 예외입니다.
- 이 파일에는 연구명·시트 ID·이메일·전화번호·PIN이 들어 있지 않습니다.

## v4 기능

1. **교육 수료증 (Certificates 탭)** — 연구자별 교육명·이수일·만료일, 남은 D-day, 상태(유효/만료임박 30일/만료/미기재), 상단 경고 배지.
2. **변경대비표 생성기** — `1.변경대비표.hwp` 양식과 같은 5열 3단 비교표. 변경 전(붉은색)·변경 후 추가 문장(푸른색) 표시, 실시간 미리보기, 표 복사 / HTML / DOCX 내보내기.
3. **지속심의 D-day** — 승인일·지속심의 예정일·승인 만료일 기준 카운트다운, D-60/D-30 배지, 대시보드 타임라인.
4. **문서 모순 스캔** — 규칙 기반(비용 0원). 연락처·이메일 혼용, 연구기간, 연구비 합계, 취약 피험자, 동의 방식, 대상자 수, 수료증 만료/미등록을 즉시 점검. 등록 과제 전체 스캔도 지원.

## v5 기능 (2026-12-04)

5. **이음오피스 연동 (제출 검사 탭)** — 문서실 바로 열기, 과제 드라이브 폴더를 `?folder=`로, 드라이브 파일 링크를 `?open=`으로 이음오피스에 넘겨 브라우저에서 편집·서명. 공유문서함(S&R_HWP_공유문서함) 밖 문서는 열지 않고 안내로 대신한다.
6. **자동 비교 (Diff)** — 수정 전·후 글자를 붙여넣으면 문장 단위 LCS로 견주어 변경대비표 항목을 자동 생성. 추가 토큰은 `{+ … +}`로 표시(푸른색), 변경 전후 목록 요약 제공.
7. **제출 서류 무결성 검사** — 과제 메타(승인일·만료일·지속심의·연구진 수료증) + 문서 글자(연구과제명·책임연구자·승인번호·버전·승인일) + 폴더 파일명(필수 서류 누락·버전 혼재)을 제출 전 대조. 전부 브라우저 안에서 계산.
8. **심의의견 2단 답변서** — 심의결과 통지서 의견을 붙여넣어 번호·빈 줄 기준으로 나누고, `심의의견 | 답변 및 수정내용(+수정 위치)` 표를 미리보기·표 복사·DOCX로 내보낸다. 변경대비표의 [시정 사항]·[연구자 의견]에서 그대로 가져오기도 지원.

## API 동작 목록

`apiPing` `apiLogin` `apiLogout` `apiChangePin` `apiBoot`
`apiSaveStudy` `apiSetStatus` `apiAddReview` `apiToggleReview`
`apiListUsers` `apiSaveUser` `apiResetPin`
`apiListCerts` `apiSaveCert` `apiDeleteCert`
`apiChatSettings` `apiChatSave` `apiChatClearKey` `apiChatSend`

## 시트

| 탭 | 내용 |
|---|---|
| Studies | 연구 1건 = 1행 (`cr_due_date`, `researchers` 열은 v4에서 자동 추가) |
| Reviews | 심의·보완 이력 1건 = 1행 |
| Users | 역할·허용 연구·PIN 해시(salt+SHA-256) |
| Certificates | 수료증 1건 = 1행 (없으면 첫 실행 시 자동 생성) |
