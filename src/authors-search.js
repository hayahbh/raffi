  /* ---------- الكاتب نفسه بالعربي والإنجليزي = شخص واحد ---------- */
  var AR2LAT = {'ب':'b','ت':'t','ث':'t','ج':'j','ح':'','خ':'k','د':'d','ذ':'d','ر':'r','ز':'z','س':'s','ش':'s','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'','غ':'g','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n','ه':'','ة':'','و':'','ي':'','ى':'','ا':'','أ':'','إ':'','آ':'','ء':'','ئ':'','ؤ':'','پ':'b','چ':'t','ڤ':'f','گ':'g'};
  function skelWord(w){
    w = String(w||'').toLowerCase();
    var out = '';
    if(/[؀-ۿ]/.test(w)){
      w = w.replace(/[ً-ْٰـ]/g, '');
      for(var i=0;i<w.length;i++){ var c = w[i]; out += (c in AR2LAT) ? AR2LAT[c] : (/[a-z0-9]/.test(c) ? c : ''); }
    } else {
      out = w.normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/ti(?=on|an)/g, 's').replace(/ph/g, 'f').replace(/th/g, 't').replace(/sh/g, 's').replace(/ch/g, 'k').replace(/ck/g, 'k')
        .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/v/g, 'f').replace(/p/g, 'b')
        .replace(/[^a-z0-9]/g, '').replace(/[aeiouyhw]/g, '');
    }
    out = out.replace(/p/g, 'b').replace(/v/g, 'f').replace(/j/g, 'g').replace(/(.)\1+/g, '$1');
    return out;
  }
  function skel(s){
    return String(s||'').replace(/\b(dr|mr|mrs|ms)\.?\s/gi, ' ').replace(/(^|\s)د\.\s*/g, ' ')
      .split(/[\s\-–.,،:;'’"()]+/).map(skelWord).filter(Boolean).join(' ');
  }
  var _authorCache = null;
  function authorClusters(){
    if(_authorCache && _authorCache.n === STATE.books.length + STATE.shoppingList.length + JSON.stringify(STATE.authorAliases||{}).length) return _authorCache;
    var byKey = {}, aliasOf = {};
    Object.keys(STATE.authorAliases||{}).forEach(function(main){
      [main].concat(STATE.authorAliases[main]||[]).forEach(function(n){ aliasOf[normalizeAr(n)] = main; });
    });
    function keyOf(name){
      var m = aliasOf[normalizeAr(name)];
      var s = skel(m || name);
      var ns = s.replace(/\s/g, '');
      return ns.length >= 3 ? 's:' + ns : 'n:' + normalizeAr(m || name);
    }
    var counts = {};
    STATE.books.concat(STATE.shoppingList).forEach(function(b){
      splitAuthors(b.author).forEach(function(p){
        var k = keyOf(p);
        byKey[k] = byKey[k] || {};
        byKey[k][p] = (byKey[k][p]||0) + 1;
      });
    });
    Object.keys(aliasOf).forEach(function(n){ var k = keyOf(aliasOf[n]); byKey[k] = byKey[k] || {}; });
    _authorCache = {n: STATE.books.length + STATE.shoppingList.length + JSON.stringify(STATE.authorAliases||{}).length, byKey: byKey, keyOf: keyOf};
    return _authorCache;
  }
  function authorKey(name){ return authorClusters().keyOf(name); }
  function authorVariants(name){
    var c = authorClusters(), k = c.keyOf(name);
    var v = Object.keys(c.byKey[k] || {});
    Object.keys(STATE.authorAliases||{}).forEach(function(main){
      if(c.keyOf(main)===k) v = v.concat([main], STATE.authorAliases[main]||[]);
    });
    return v.filter(function(x, i){ return x && v.indexOf(x)===i; });
  }
  function displayAuthor(name){
    var c = authorClusters(), m = c.byKey[c.keyOf(name)];
    if(!m) return name;
    var best = name, bn = -1;
    Object.keys(m).forEach(function(n){ var s = m[n] + (/[؀-ۿ]/.test(n) ? 0.5 : 0); if(s > bn){ bn = s; best = n; } });
    return best;
  }
  /* بحث يفهم العربي والإنجليزي والكتابة التقريبية */
  function bookMatchesQuery(b, q){
    var needle = normalizeAr(q);
    if(!needle) return true;
    var names = splitAuthors(b.author).reduce(function(a, p){ return a.concat(authorVariants(p)); }, []);
    var hay = [b.title, b.author, b.genre, b.translator, b.publisher, b.seriesName].concat(names).map(normalizeAr).join(' | ');
    if(hay.indexOf(needle) !== -1) return true;
    var words = needle.split(' ').filter(Boolean);
    if(words.length > 1 && words.every(function(w){ return hay.indexOf(w)!==-1; })) return true;
    /* كل كلمة من بحثك لازم تطابق بداية كلمة في الكتاب (حتى لو بلغة ثانية) */
    var qs = skel(q).split(' ').filter(function(w){ return w.length >= 2; });
    var hs = skel(hay).split(' ');
    return needle.replace(/\s/g, '').length >= 4 && qs.length > 0 && qs.join('').length >= 3 && qs.every(function(w){ return hs.some(function(x){ return x.length >= w.length && x.indexOf(w)===0; }); });
  }

