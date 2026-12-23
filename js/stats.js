/* 瀏覽人次統計：使用免費、免帳號的 Abacus 計數服務（abacus.jasoncameron.dev）。
   同一台裝置同一天只算一次；服務連不上時，數字自動隱藏，不影響閱讀。 */
(function () {
  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'drjimchin12.com';
  var host = location.hostname;
  var live = host === 'drjimchin12.com' || host === 'www.drjimchin12.com' || host === 'jimchin12.github.io';
  if (!live || !window.fetch) return;            /* 本機預覽不計數 */

  var today = new Date().toISOString().slice(0, 10);
  function counted(key) {                         /* 今天這台裝置已算過？ */
    try {
      if (localStorage.getItem('vc_' + key) === today) return true;
      localStorage.setItem('vc_' + key, today);
    } catch (e) {}
    return false;
  }
  function call(op, key) {
    return fetch(API + '/' + op + '/' + NS + '/' + key, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && typeof j.value === 'number' ? j.value : null; })
      .catch(function () { return null; });
  }
  function show(key, v) {
    if (v == null) return;
    var els = document.querySelectorAll('[data-count="' + key + '"]');
    for (var i = 0; i < els.length; i++) {
      var b = els[i].querySelector('b') || els[i];
      b.textContent = v.toLocaleString('zh-TW');
      els[i].hidden = false;
    }
  }
  function hitOrGet(key) {
    return call(counted(key) ? 'get' : 'hit', key).then(function (v) { show(key, v); });
  }

  /* 1. 本頁（或首頁）瀏覽人次 */
  var page = document.body.getAttribute('data-page');
  if (page) hitOrGet(page);

  /* 2. 頁面上其他要顯示的數字（例如首頁各篇文章、各支影片），只讀不加 */
  var seen = {};
  if (page) seen[page] = 1;
  var vids = document.querySelectorAll('video[data-video]');
  for (var i = 0; i < vids.length; i++) seen[vids[i].getAttribute('data-video')] = 1;
  var all = document.querySelectorAll('[data-count]');
  for (var j = 0; j < all.length; j++) {
    var k = all[j].getAttribute('data-count');
    if (!seen[k]) { seen[k] = 1; (function (key) { call('get', key).then(function (v) { show(key, v); }); })(k); }
  }

  /* 3. 影片：顯示目前觀看人次，按下播放時才計一次 */
  for (var n = 0; n < vids.length; n++) {
    (function (video) {
      var key = video.getAttribute('data-video');
      call('get', key).then(function (v) { show(key, v); });
      var done = false;
      video.addEventListener('play', function () {
        if (done) return;
        done = true;
        if (!counted(key)) call('hit', key).then(function (v) { show(key, v); });
      });
    })(vids[n]);
  }
})();
