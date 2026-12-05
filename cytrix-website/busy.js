/* Busy tech effects: particle network, typing terminal, counters, reveal */
(function(){
  document.documentElement.classList.replace('no-js','js');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* scroll reveal */
  document.querySelectorAll('.service-card,.work .project,.process-grid>div,.about-visual,.about-copy,.contact-form,.contact-copy,.section-heading').forEach(function(el){el.classList.add('reveal')});
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12});
    els.forEach(function(el){io.observe(el)});
  } else els.forEach(function(el){el.classList.add('in')});

  /* counters */
  document.querySelectorAll('[data-count]').forEach(function(el){
    var n=+el.dataset.count,done=false;
    function run(){if(done)return;done=true;var t0=performance.now();(function f(t){var p=Math.min((t-t0)/1200,1);el.textContent=Math.round(n*p);if(p<1)requestAnimationFrame(f)})(t0)}
    if('IntersectionObserver' in window){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){run();o.disconnect()}}).observe(el)}else{el.textContent=n}
  });

  /* typing terminal */
  var term=document.getElementById('term');
  if(term){
    var lines=['$ git push origin main','▸ building CYTRIX app…','✔ 128 modules compiled','✔ tests passed (42/42)','▸ deploying to production','✔ live in 3.2s  🚀','$ _'];
    if(reduce){term.textContent=lines.join('\n');}
    else{var li=0,ci=0,out='';(function type(){
      if(li>=lines.length){setTimeout(function(){li=0;ci=0;out='';type()},3500);return}
      var L=lines[li];ci++;term.textContent=out+L.slice(0,ci)+'▌';
      if(ci>=L.length){out+=L+'\n';li++;ci=0;setTimeout(type,L[0]==='$'?500:350)}else setTimeout(type,28+Math.random()*30);
    })();}
  }

  /* particle network */
  var cv=document.getElementById('net');
  if(cv&&!reduce){
    var ctx=cv.getContext('2d'),W,H,P=[],dpr=Math.min(window.devicePixelRatio||1,2),mouse={x:-999,y:-999};
    function size(){var r=cv.parentElement.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.min(95,Math.floor(W*H/14000));P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35})}
    size();window.addEventListener('resize',size);
    cv.parentElement.addEventListener('mousemove',function(e){var r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});
    (function draw(){ctx.clearRect(0,0,W,H);
      for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
        ctx.fillStyle='rgba(120,170,255,.8)';ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,6.283);ctx.fill();
        for(var j=i+1;j<P.length;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;if(d<17000){ctx.strokeStyle='rgba(93,145,255,'+(.28*(1-d/17000))+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
        var mx=p.x-mouse.x,my=p.y-mouse.y,md=mx*mx+my*my;if(md<24000){ctx.strokeStyle='rgba(160,200,255,'+(.5*(1-md/24000))+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()}}
      requestAnimationFrame(draw)})();
  }
})();
