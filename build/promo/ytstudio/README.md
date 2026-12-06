# Studio 설정 스크립트

쇼츠를 올린 뒤 YouTube Studio 의 동영상 편집 화면(`https://studio.youtube.com/video/<id>/edit`)에서 Claude in Chrome 의 javascript_tool 로 붙여 넣어 돌리는 스크립트다. 사용자가 2026-12-06 에 쇼츠마다 맞추라고 한 항목을 넣는다: 유료 프로모션 아니요, AI 사용(변경된 콘텐츠) 아니요, 태그, 동영상 언어, 제목 및 설명 언어, 카테고리 과학기술, 썸네일.

- `settings.js`: `LANGNAME` 을 언어 이름(한국어, 영어, 일본어, 중국어(간체))으로 바꿔 돌린다. "자세히 보기"를 열고 두 언어 칸, 카테고리, 두 라디오를 맞춘 뒤 태그 칸에 커서를 둔다.
- 이어서 computer 의 type 으로 태그를 쉼표로 이어 친다(끝에도 쉼표). 태그는 `build/promo/shorts-tags.json` 의 `common[언어]` 와 `sets[쇼츠 이름][언어]` 를 잇는다. JS 로 글을 넣으면 태그 칩이 생기지 않아 직접 친다.
- `check.js`: 두 언어, 카테고리, 두 라디오, 태그를 돌려준다.
- 썸네일: find 로 썸네일 업로더의 숨은 file-input 을 찾아 file_upload 로 jpg 를 넣는다. 썸네일은 영상에서 제목이 다 뜬 프레임(2초, 예전 네 세트는 1초)을 1080x1920 jpg 로 뽑은 것이다.
- `save.js`: 저장을 누르고 "변경사항이 저장됨" 알림을 기다린다.
