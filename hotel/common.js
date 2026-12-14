/* 두 시안이 같이 쓰는 카드·링크 */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const won = p => p ? (p >= 10000 ? "₩" + (Math.round(p / 1000) / 10).toLocaleString() + "만" : "₩" + p.toLocaleString()) : "";
const CITY_EN = "Bangkok, Thailand";
const q = h => h.name + ", " + CITY_EN;
const stay = (() => { try { return JSON.parse(localStorage.getItem("hotelmap-stay")) || {}; } catch { return {}; } })();
function saveStay() { localStorage.setItem("hotelmap-stay", JSON.stringify(stay)); }
function addDays(d, n) { const t = new Date(d + "T00:00:00"); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); }
function links(h) {
  const enc = encodeURIComponent, nights = +stay.nights || 2, ad = +stay.adults || 2;
  const L = {
    map: "https://www.google.com/maps/search/?api=1&query=" + enc(q(h)),
    travel: "https://www.google.com/travel/search?q=" + enc(q(h)) + "&hl=ko",
    agoda: "https://www.agoda.com/ko-kr/search?textToSearch=" + enc(h.name),
    booking: "https://www.booking.com/searchresults.ko.html?ss=" + enc(q(h)),
  };
  if (stay.cin) {
    L.agoda += "&checkIn=" + stay.cin + "&los=" + nights + "&adults=" + ad + "&rooms=1";
    L.booking += "&checkin=" + stay.cin + "&checkout=" + addDays(stay.cin, nights) + "&group_adults=" + ad + "&no_rooms=1";
  }
  return L;
}
function cardHTML(h) {
  const L = links(h);
  const kind = [h.star ? h.star + "성급" : "", h.kind && !/성급/.test(h.kind) ? h.kind : (h.star ? "" : h.kind)].filter(Boolean).join(" ");
  return `
  <button class="x" aria-label="닫기">×</button>
  <div class="badges">${h.kr ? '<span class="kr">🇰🇷 구글 지도 표시: 한국 여행객에게 인기</span>' : ""}<span class="ar">📍 ${esc(h.area)}</span></div>
  <h2>${esc(h.name)}</h2>
  <div class="facts">
    ${kind ? `<span>🏨 ${esc(kind)}</span>` : ""}
    <span>★ ${h.r} <small>(리뷰 ${h.n.toLocaleString()})</small></span>
    ${h.price ? `<span class="pr">💵 1박 ${won(h.price)}부터</span>` : ""}
    ${h.walk ? `<span class="st">🚇 ${esc(h.st)} 도보 약 ${h.walk}분</span>` : `<span>🚇 가까운 역: ${esc(h.st)} (도보 20분 넘음)</span>`}
  </div>
  ${h.am.length ? `<div class="am">${h.am.map(a => `<span>${esc(a)}</span>`).join("")}</div>` : ""}
  ${h.desc ? `<p class="desc">“${esc(h.desc)}” <small>— 구글 지도 소개</small></p>` : ""}
  <p class="note">요금은 ${DATA_COLLECTED.slice(5).replace("-", "월 ")}일 구글 지도에 표시된 최저가예요. 날짜·객실에 따라 달라요. 도보 시간은 직선거리로 계산한 대략치예요.</p>
  <div class="btns">
    <a href="${L.map}" target="_blank" rel="noopener">🗺️ 구글 지도</a>
    <a href="${L.travel}" target="_blank" rel="noopener" class="main">🏨 숙소·요금 검색</a>
  </div>
  <div class="dates">
    <label>체크인 <input type="date" class="cin" value="${stay.cin || ""}"></label>
    <label>숙박 <select class="nights">${[1,2,3,4,5,6,7].map(n => `<option ${n == (stay.nights || 2) ? "selected" : ""}>${n}</option>`).join("")}</select>박</label>
    <label>인원 <select class="adults">${[1,2,3,4,5,6].map(n => `<option ${n == (stay.adults || 2) ? "selected" : ""}>${n}</option>`).join("")}</select>명</label>
  </div>
  <div class="btns">
    <a href="${L.agoda}" target="_blank" rel="noopener" class="ag">아고다에서 보기</a>
    <a href="${L.booking}" target="_blank" rel="noopener" class="bk">부킹닷컴에서 보기</a>
  </div>`;
}
function bindCard(el, h, rerender) {
  el.querySelector(".x").onclick = () => el.classList.remove("on");
  const upd = () => {
    stay.cin = el.querySelector(".cin").value; stay.nights = el.querySelector(".nights").value; stay.adults = el.querySelector(".adults").value;
    saveStay(); rerender();
  };
  el.querySelectorAll(".cin,.nights,.adults").forEach(i => i.onchange = upd);
}
