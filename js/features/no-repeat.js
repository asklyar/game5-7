(function(){
  var PM = window.PM || {};
  if (PM.noRepeat) return;
  var h = [], C = { math: { window: 5 }, en: { window: 2 }, nat: { window: 3 }, ukr: { window: 3 } };
  function id(q, t){
    if (t === "math"){
      var p = q.text.split(" ");
      return [parseInt(p[0], 10), parseInt(p[2], 10)].sort(function(x, y){ return x - y; }).join(",");
    }
    return q.key !== undefined ? q.key : q.en;
  }
  PM.noRepeat = {
    check: function(q, t){
      var x = id(q, t), w = C[t].window;
      for (var i = 0; i < Math.min(h.length, w); i++) if (h[h.length - 1 - i].identity === x) return false;
      return true;
    },
    record: function(q, t){
      h.push({ identity: id(q, t), type: t });
      if (h.length > 50) h.shift();
    }
  };
})();
