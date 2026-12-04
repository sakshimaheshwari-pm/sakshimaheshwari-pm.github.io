(function(){
  "use strict";
  var NS="http://www.w3.org/2000/svg";
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs){e.setAttribute(k,attrs[k]);}if(parent)parent.appendChild(e);return e;}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

  /* ---------- Gantt charts ---------- */
  document.querySelectorAll("[data-gantt]").forEach(function(box){
    var cfg; try{cfg=JSON.parse(box.getAttribute("data-gantt"));}catch(e){return;}
    var S=cfg.start,E=cfg.end,span=E-S;
    var pct=function(m){return ((m-S)/span*100).toFixed(3)+"%";};
    var grid='<div class="g-grid">'+cfg.ticks.map(function(t){return '<i style="left:'+pct(t.m)+'"></i>';}).join("")+'</div>';
    var html='<div class="g-axis"><div></div><div class="ticks">'+cfg.ticks.map(function(t){return '<span style="left:'+pct(t.m)+'">'+esc(t.l)+'</span>';}).join("")+'</div></div>';
    cfg.rows.forEach(function(r,i){
      html+='<div class="g-row"><div class="g-name">'+esc(r.name)+(r.sub?'<small>'+esc(r.sub)+'</small>':'')+'</div><div class="g-track">'+grid;
      var w=((r.e-r.s)/span*100).toFixed(3)+"%";
      var cls="g-bar"+(i%2?" alt":"");
      var label=esc(r.name+(r.dur?", "+r.dur:""));
      if(r.href){html+='<a class="'+cls+'" href="'+esc(r.href)+'" style="left:'+pct(r.s)+';width:'+w+'" aria-label="'+label+'" title="'+label+'"></a>';}
      else{html+='<button type="button" class="'+cls+'" data-i="'+i+'" style="left:'+pct(r.s)+';width:'+w+'" aria-label="'+label+'" title="'+label+'"></button>';}
      if(r.dur){var after=(r.e-S)/span<0.8;html+='<span class="g-dur" style="'+(after?'left:calc('+pct(r.e)+' + '+((r.ms&&r.ms.some(function(m){return Math.abs(m.m-r.e)<0.8;}))?'.9rem':'.4rem')+')':'right:calc(100% - '+pct(r.s)+' + .4rem)')+'">'+esc(r.dur)+'</span>';}
      (r.ms||[]).forEach(function(m){html+='<span class="g-ms'+(m.late?' late':'')+'" style="left:'+pct(m.m)+'" title="'+esc(m.t)+'"></span>';});
      html+='</div></div>';
    });
    var inner=box.querySelector(".g-inner"); if(inner) inner.innerHTML=html;
    var detail=box.querySelector(".g-detail");
    if(detail){
      var show=function(i){
        var r=cfg.rows[i],d=r.detail||{};
        box.querySelectorAll(".g-bar").forEach(function(b){b.classList.toggle("sel",b.getAttribute("data-i")==String(i));});
        detail.innerHTML='<p class="label">'+esc(d.when||"")+'</p><h4>'+esc(r.name)+'</h4>'+
          '<div><p class="label" style="margin-top:.4rem">Objective</p><p>'+esc(d.obj||"")+'</p></div>'+
          '<div><p class="label" style="margin-top:.4rem">Outcome</p><p>'+esc(d.out||"")+'</p></div>';
      };
      box.addEventListener("click",function(e){var b=e.target.closest("button.g-bar");if(b)show(+b.getAttribute("data-i"));});
      show(cfg.initial||0);
    }
  });

  /* ---------- Bar chart ---------- */
  document.querySelectorAll("[data-bars]").forEach(function(box){
    var cfg; try{cfg=JSON.parse(box.getAttribute("data-bars"));}catch(e){return;}
    var W=520,H=250,pl=38,pr=8,pt=24,pb=34,iw=W-pl-pr,ih=H-pt-pb;
    var max=cfg.max||Math.max.apply(null,cfg.values);
    var svg=el("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":cfg.title||"Bar chart"},null);
    (cfg.grid||[]).forEach(function(g){var y=pt+ih-(g/max)*ih;el("line",{x1:pl,x2:W-pr,y1:y,y2:y,class:"ax"},svg);var t=el("text",{x:pl-6,y:y+4,"text-anchor":"end",class:"lbl"},svg);t.textContent=g;});
    var n=cfg.values.length,bw=iw/n*0.62;
    cfg.values.forEach(function(v,i){
      var x=pl+iw/n*i+(iw/n-bw)/2,h=v/max*ih,y=pt+ih-h;
      var r=el("rect",{x:x,y:y,width:bw,height:h,rx:3,class:"bar"+((cfg.peak||[]).indexOf(i)>-1?" peak":"")},svg);
      var tt=el("title",{},r);tt.textContent=cfg.labels[i]+": "+v;
      var t=el("text",{x:x+bw/2,y:y-6,"text-anchor":"middle",class:"val"},svg);t.textContent=v;
      var l=el("text",{x:x+bw/2,y:H-12,"text-anchor":"middle",class:"lbl"},svg);l.textContent=cfg.labels[i];
    });
    el("line",{x1:pl,x2:W-pr,y1:pt+ih,y2:pt+ih,class:"ax"},svg);
    box.appendChild(svg);
  });

  /* ---------- Line chart ---------- */
  document.querySelectorAll("[data-line]").forEach(function(box){
    var cfg; try{cfg=JSON.parse(box.getAttribute("data-line"));}catch(e){return;}
    var W=520,H=250,pl=38,pr=18,pt=24,pb=34,iw=W-pl-pr,ih=H-pt-pb;
    var x0=cfg.xmin,x1=cfg.xmax,y0=cfg.ymin,y1=cfg.ymax;
    var X=function(v){return pl+(v-x0)/(x1-x0)*iw;},Y=function(v){return pt+ih-(v-y0)/(y1-y0)*ih;};
    var svg=el("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":cfg.title||"Line chart"},null);
    (cfg.grid||[]).forEach(function(g){var y=Y(g);el("line",{x1:pl,x2:W-pr,y1:y,y2:y,class:"ax"},svg);var t=el("text",{x:pl-6,y:y+4,"text-anchor":"end",class:"lbl"},svg);t.textContent=g;});
    (cfg.xticks||[]).forEach(function(t){var l=el("text",{x:X(t.x),y:H-12,"text-anchor":"middle",class:"lbl"},svg);l.textContent=t.l;});
    if(cfg.target!=null){var ty=Y(cfg.target);el("line",{x1:pl,x2:W-pr,y1:ty,y2:ty,class:"tline"},svg);var tl=el("text",{x:W-pr,y:ty-6,"text-anchor":"end",class:"tlbl"},svg);tl.textContent=cfg.targetLabel||("Target "+cfg.target);}
    var pts=cfg.points.map(function(p){return X(p.x)+","+Y(p.y);}).join(" ");
    var first=cfg.points[0],last=cfg.points[cfg.points.length-1];
    el("polygon",{points:X(first.x)+","+(pt+ih)+" "+pts+" "+X(last.x)+","+(pt+ih),class:"area"},svg);
    el("polyline",{points:pts,class:"line"},svg);
    cfg.points.forEach(function(p,i){
      var c=el("circle",{cx:X(p.x),cy:Y(p.y),r:i===cfg.points.length-1?5:4,class:"dot"+(i===cfg.points.length-1?" end":"")},svg);
      var tt=el("title",{},c);tt.textContent=p.l;
      var t=el("text",{x:X(p.x),y:Y(p.y)-11,"text-anchor":"middle",class:"val"},svg);t.textContent=p.l;
    });
    el("line",{x1:pl,x2:W-pr,y1:pt+ih,y2:pt+ih,class:"ax"},svg);
    box.appendChild(svg);
  });

  /* ---------- Table filters ---------- */
  document.querySelectorAll("[data-filter-for]").forEach(function(bar){
    var table=document.getElementById(bar.getAttribute("data-filter-for")); if(!table) return;
    var rows=[].slice.call(table.querySelectorAll("tbody tr"));
    var count=bar.querySelector(".count");
    bar.addEventListener("click",function(e){
      var b=e.target.closest("button"); if(!b) return;
      var key=b.getAttribute("data-key");
      bar.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      var n=0;
      rows.forEach(function(r){var tags=(r.getAttribute("data-tags")||"").split(" ");var on=key==="all"||tags.indexOf(key)>-1;r.hidden=!on;if(on)n++;});
      if(count) count.textContent=n+" shown";
    });
    var c0=bar.querySelector('button[aria-pressed="true"]'); if(count) count.textContent=rows.length+" shown";
  });

  /* ---------- Scrollspy for case-study contents ---------- */
  var toc=document.querySelector(".toc");
  if(toc && "IntersectionObserver" in window){
    var links=[].slice.call(toc.querySelectorAll("a[href^='#']"));
    var map={};links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a;});
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting){links.forEach(function(a){a.classList.remove("on");});var a=map[en.target.id];if(a)a.classList.add("on");}});
    },{rootMargin:"-30% 0px -60% 0px"});
    Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s);});
  }

  /* ---------- Lightbox ---------- */
  var lb=document.getElementById("lb");
  if(lb && typeof lb.showModal==="function"){
    var img=document.getElementById("lbImg"),cap=document.getElementById("lbCap");
    document.querySelectorAll(".shot").forEach(function(b){
      b.addEventListener("click",function(){
        var i=b.querySelector("img"),fc=b.parentNode.querySelector("figcaption");
        img.src=i.src;img.alt=i.alt;cap.textContent=fc?fc.textContent:"";lb.showModal();
      });
    });
    document.getElementById("lbClose").addEventListener("click",function(){lb.close();});
    lb.addEventListener("click",function(e){if(e.target===lb)lb.close();});
  }

  /* ---------- Copy buttons ---------- */
  document.querySelectorAll(".copy").forEach(function(b){
    b.addEventListener("click",function(){
      var t=b.getAttribute("data-copy"),orig=b.textContent;
      var done=function(){b.textContent="Copied";setTimeout(function(){b.textContent=orig;},1600);};
      var sel=function(){var v=b.parentNode.querySelector(".v");if(!v)return;var r=document.createRange();r.selectNodeContents(v);var s=getSelection();s.removeAllRanges();s.addRange(r);};
      try{navigator.clipboard.writeText(t).then(done,sel);}catch(e){sel();}
    });
  });
})();
