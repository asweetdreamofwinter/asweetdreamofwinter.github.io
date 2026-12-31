// ★ 여기만 고치면 목록·이전/다음 버튼이 전부 자동으로 바뀝니다.

const BOOK = {
  title: "한 겨울밤의 꿈",
  subtitle: ": a sweet dream of winter"
};

// part  : "글", "그림", "영상" 중 하나. 위에서부터 읽는 순서입니다.
// warn  : 경고 표기. 없으면 "" 로 비워 두세요.
// thumb : 목록에 보일 작은 그림 파일 이름. 없으면 "" 로 비워 두세요.
// view  : 그림 작품만 씁니다. "scroll" = 아래로 내려 보기, "slide" = 옆으로 넘겨 보기
const WORKS = [
  { part: "글",   file: "text-01.html",  title: "첫 번째 글",   author: "필명 A", warn: "", thumb: "" },
  { part: "글",   file: "text-02.html",  title: "두 번째 글",   author: "필명 B", warn: "경고 문구 예시", thumb: "" },
  { part: "그림", file: "art-01.html",   title: "스크롤 방식 그림", author: "필명 C", warn: "", thumb: "", view: "scroll" },
  { part: "그림", file: "art-02.html",   title: "슬라이드 방식 그림", author: "필명 D", warn: "", thumb: "", view: "slide" },
  { part: "영상", file: "video-01.html", title: "유튜브로 넣은 영상", author: "필명 E", warn: "소리 있음", thumb: "" },
  { part: "영상", file: "video-02.html", title: "파일로 넣은 영상", author: "필명 F", warn: "", thumb: "" }
];
