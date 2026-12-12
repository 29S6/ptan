/* Nạp hình ảnh vẽ sẵn (PNG trong assets/). Cái nào có ảnh thì game dùng ảnh, chưa có thì dùng hình vẽ bằng code.
   assets/manifest.js khai báo: window.ART_FILES = { id: { src: 'ten.png', h: chiều cao trong game } } */
(function () {
  var A = window.Art, files = window.ART_FILES || {};
  A.hd = {};
  Object.keys(files).forEach(function (id) {
    var f = files[id], img = new Image();
    img.onload = function () {
      img.frames = f.frames;
      img.fw = img.naturalWidth / (f.frames || 1);
      img.hs = f.h ? img.naturalHeight / f.h : 1;   // blit() thu ảnh về đúng cỡ trong game
      A.hd[id] = img;
      // thẻ cây, bách khoa, chó, mặt trời, xẻng, đá... cũng dùng ảnh mới
      var bam = /^bamboo(_(\d))?$/.exec(id);
      if (bam) A.bamboo[bam[2] ? bam[2] - 1 : 0] = img;
      else if (!/^bg_/.test(id)) { A[id] = img; if (id === 'mine') A.potato = A.potatoArmed = img; }
    };
    img.src = 'assets/' + f.src;
  });
})();

