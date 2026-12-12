/* Tài khoản đang đăng nhập ở trang chính (PIN) và đồng bộ tiến trình qua Firestore config/game_<hash>,
   dùng chung tài liệu với Kho Game, ở trường data.giuvuon. */
(function () {
  var CFG = { apiKey: 'AIzaSyDDoeCYCxvKuAQ9CnYKPoE1_6s6htBYY04', authDomain: 'ptan2009-92b5a.firebaseapp.com',
    projectId: 'ptan2009-92b5a', storageBucket: 'ptan2009-92b5a.firebasestorage.app',
    messagingSenderId: '745340137438', appId: '1:745340137438:web:ce45b0ed2d7bc22137774f' };
  var SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var pin = '';
  try { if (window.AndroidBridge && AndroidBridge.getSavedPin) pin = String(AndroidBridge.getSavedPin() || ''); } catch (e) {}
  pin = pin || read('love_game_acct') || '';
  if (!/^\d{3,12}$/.test(pin)) pin = '';

  /* mỗi tài khoản một ô lưu riêng; bản lưu cũ (chưa đăng nhập) chuyển cho người đăng nhập đầu tiên */
  var key = pin ? 'giuvuon:' + pin : 'giuvuon';
  try {
    if (pin && !read(key) && read('giuvuon')) { localStorage.setItem(key, read('giuvuon')); localStorage.removeItem('giuvuon'); }
  } catch (e) {}

  var Account = window.Account = { key: key, pin: pin, status: pin ? 'wait' : 'none', onchange: null, profile: profile, start: start, push: push };
  var save = null, ref = null, busy = false, again = false, timer = null;

  function profile() {
    var p = null;
    try { p = JSON.parse(read('love_user_profiles'))[pin]; } catch (e) {}
    return { name: (p && p.name) || (pin ? 'Người chơi' : 'Chưa đăng nhập'), avatar: (p && p.avatar) || '' };
  }
  function set(status) { Account.status = status; if (Account.onchange) Account.onchange(); }

  /* Lấy giá trị cao hơn; nếu một bên vừa "Xóa tiến trình" (reset mới hơn) thì bên đó thắng. */
  function merge(remote) {
    if (!remote) return;
    var a = save.reset || 0, b = remote.reset || 0;
    if (a > b) return;
    if (b > a) { save.reset = b; save.done = 0; save.best = 0; save.stars = {}; }
    save.done = Math.max(save.done, remote.done | 0);
    save.best = Math.max(save.best, remote.best | 0);
    for (var k in remote.stars || {}) save.stars[k] = Math.max(save.stars[k] || 0, remote.stars[k] | 0);
  }

  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = SDK + src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function connect() {
    if (ref) return Promise.resolve(ref);
    var sdk = window.firebase && firebase.firestore ? Promise.resolve()
      : load('firebase-app-compat.js').then(function () { return load('firebase-auth-compat.js'); }).then(function () { return load('firebase-firestore-compat.js'); });
    var hash = crypto.subtle.digest('SHA-256', new TextEncoder().encode('ls-game:' + pin)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
    return Promise.all([hash, sdk]).then(function (r) {
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      var auth = firebase.auth();
      return (auth.currentUser ? Promise.resolve() : auth.signInAnonymously()).then(function () {
        return (ref = firebase.firestore().collection('config').doc('game_' + r[0].slice(0, 24)));
      });
    });
  }

  function sync() {
    if (!pin || !save) return;
    if (!navigator.onLine) return set('offline');
    if (busy) { again = true; return; }
    busy = true; set('wait');
    /* bọc trong then: nếu connect() ném lỗi ngay (vd. không có crypto.subtle trên http) thì thành "chưa đồng bộ", không làm sập game */
    Promise.resolve().then(connect).then(function (doc) {
      /* đọc thẳng máy chủ: bản trong bộ nhớ đệm có thể cũ */
      return doc.get({ source: 'server' }).then(function (snap) {
        merge(snap.exists && snap.data().data && snap.data().data.giuvuon);
        try { localStorage.setItem(key, JSON.stringify(save)); } catch (e) {}
        var part = { done: save.done, best: save.best, stars: save.stars, reset: save.reset || 0 };
        /* mergeFields: thay đúng nhánh giuvuon, giữ nguyên tiến trình các game khác */
        return doc.set({ data: { giuvuon: part }, updated: Date.now(), v: 1 }, { mergeFields: ['data.giuvuon', 'updated', 'v'] });
      });
    }).then(function () { set('ok'); }, function (e) { console.warn('giuvuon sync:', e && e.message); set('offline'); })
      .then(function () { busy = false; if (again) { again = false; push(); } });
  }
  function push() { clearTimeout(timer); timer = setTimeout(sync, 1500); }
  function start(obj) { save = obj; sync(); }
  addEventListener('online', sync);
})();
