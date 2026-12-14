  /* ---------- نوع النسخة: هارد كفر، موقّعة، مميزة… ---------- */
  var EDITION_TAGS = [
    {k:'هارد كفر', icon:'📘'}, {k:'موقّعة', icon:'✍️'}, {k:'طبعة مميزة', icon:'✨'},
    {k:'طبعة محدودة', icon:'🔢'}, {k:'طبعة أولى', icon:'①'}, {k:'مجلد مجمّع', icon:'📚'}
  ];
  function editionIcons(b){
    var t = b.editionTags || [];
    return EDITION_TAGS.filter(function(e){ return t.indexOf(e.k)!==-1 && e.k!=='هارد كفر'; }).map(function(e){ return e.icon; }).join('');
  }
  function editionPicker(getArr, onToggle){
    var wrap = h('div', {class:'mood-row', style:'margin:6px 0 10px;'}, []);
    function paint(){
      wrap.innerHTML = '';
      var arr = getArr() || [];
      EDITION_TAGS.forEach(function(e){
        var on = arr.indexOf(e.k)!==-1;
        wrap.appendChild(h('button', {type:'button', class:'status-chip' + (on ? ' active' : ''), onclick:function(){ onToggle(e.k, !on); paint(); }}, [e.icon + ' ' + e.k]));
      });
    }
    paint();
    return wrap;
  }

