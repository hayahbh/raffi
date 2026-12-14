  /* ---------- رجّعي الأغلفة من نسخة احتياطية ---------- */
  function refreshCoverUrls(){
    var items = STATE.books.concat(STATE.shoppingList).filter(function(x){ return x._coverPath; });
    if(!items.length) return Promise.resolve();
    var paths = items.map(function(x){ return x._coverPath; }), chunks = [];
    for(var i=0;i<paths.length;i+=100) chunks.push(paths.slice(i,i+100));
    return Promise.all(chunks.map(function(c){ return sb.storage.from('covers').createSignedUrls(c, 60*60*24*30).catch(function(){ return {data:null}; }); })).then(function(rs){
      var urls = {};
      rs.forEach(function(r){ (r.data||[]).forEach(function(u){ if(u.signedUrl) urls[u.path] = u.signedUrl; }); });
      items.forEach(function(x){ if(urls[x._coverPath]){ x.cover = urls[x._coverPath]; x._coverSig = x.cover; delete x._coverPending; } });
    });
  }
  function recoverCoversFromBackup(){
    var input = h('input', {type:'file', accept:'.json,application/json', style:'display:none;'});
    document.body.appendChild(input);
    input.addEventListener('change', function(){
      var file = input.files && input.files[0]; input.remove();
      if(!file) return;
      var rd = new FileReader();
      rd.onload = function(){
        var data;
        try{ data = JSON.parse(rd.result); }catch(e){ toast('الملف مو نسخة احتياطية من رفّي'); return; }
        var pool = (data.books||[]).concat(data.shoppingList||[]).filter(function(x){ return x && x.title && typeof x.cover==='string' && x.cover.indexOf('data:image')===0; });
        var byTitle = {};
        pool.forEach(function(x){ var k = normalizeAr(x.title).toLowerCase(); (byTitle[k] = byTitle[k] || []).push(x); });
        var n = 0, missing = 0;
        mutate(function(){
          STATE.books.concat(STATE.shoppingList).forEach(function(it){
            var has = it.cover && !it._coverPending && (String(it.cover).indexOf('data:')===0 || it._coverSig);
            if(has) return;
            missing++;
            var cands = byTitle[normalizeAr(it.title||'').toLowerCase()];
            if(!cands) return;
            var best = cands.filter(function(c){ return !it.author || !c.author || normalizeAr(c.author)===normalizeAr(it.author); })[0] || cands[0];
            it.cover = best.cover; delete it._coverPending; n++;
          });
        });
        toast(n ? ('رجّعت ' + n + ' غلاف من ' + missing + ' ناقص، وأرفعها الحين ✓') : ('ما لقيت في الملف أغلفة للكتب الناقصة (' + missing + ')'));
      };
      rd.readAsText(file);
    });
    input.click();
  }

