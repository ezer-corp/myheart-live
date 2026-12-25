/*
 * 링크별 시청 시간 규칙 (주일 페이지와 금요철야 페이지가 함께 씁니다)
 *
 * 금요철야 시간: 매주 금요일 23:00부터 토요일 05:00 전까지 (한국 시간)
 *   - 금요철야 링크(data-page="friday"): 이 시간에만 시청 가능
 *   - 주일예배 링크(data-page="sunday"): 이 시간에는 시청 불가
 *
 * 암호 해제보다 먼저 실행되어야 하므로 각 페이지 <head>에서 defer/async 없이 불러옵니다.
 * 페이지를 다시 암호화하면 이 연결 줄이 사라지니 <head>에 다시 넣어야 합니다.
 */
(function () {
  var page = document.currentScript.getAttribute("data-page");

  function isFridayVigil(ms) {
    // 시청자 기기의 시간대와 무관하게 한국 시간(UTC+9)으로 계산
    var kst = new Date(ms + 9 * 60 * 60 * 1000);
    var day = kst.getUTCDay();
    var hour = kst.getUTCHours();
    return (day === 5 && hour >= 23) || (day === 6 && hour < 5);
  }

  function isOpen() {
    var vigil = isFridayVigil(Date.now());
    return page === "friday" ? vigil : !vigil;
  }

  var openAtLoad = isOpen();

  // 보는 도중에 시간이 바뀌면 새로 고쳐서 열거나 닫는다
  setInterval(function () {
    if (isOpen() !== openAtLoad) location.reload();
  }, 5000);

  if (openAtLoad) return;

  // 닫힌 시간: 저장된 비밀번호로 자동 입장하는 동작을 막고 안내만 보여 준다
  window.addEventListener("load", function (e) { e.stopImmediatePropagation(); }, true);

  document.addEventListener("DOMContentLoaded", function () {
    var title = page === "friday"
      ? "지금은 금요철야 예배 시간이 아닙니다"
      : "지금은 금요철야 예배 시간입니다";
    var body = page === "friday"
      ? "금요일 오후 11시부터 토요일 오전 5시까지 시청할 수 있습니다."
      : "금요철야 예배는 금요철야 예배 링크에서 시청해 주세요.<br>이 링크는 토요일 오전 5시부터 다시 열립니다.";
    document.body.innerHTML =
      '<div id="gate-closed" style="min-height:100vh;display:flex;flex-direction:column;align-items:center;' +
      'justify-content:center;gap:12px;padding:24px;text-align:center;background:#101418;color:#f2f4f6;' +
      'font-family:\'Apple SD Gothic Neo\',\'Malgun Gothic\',\'Noto Sans KR\',sans-serif;word-break:keep-all">' +
      '<strong style="font-size:1.2rem">' + title + '</strong>' +
      '<span style="font-size:.95rem;line-height:1.7;color:#b8c1ca">' + body + '</span></div>';
  });
})();
