;
(function(){
  var g=function(id){return document.getElementById(id)};
  var tau=g('tau'),tauval=g('l6-tauval'),tprEl=g('l6-tpr'),fprEl=g('l6-fpr'),jEl=g('l6-j'),aucEl=g('l6-auc'),expl=g('l6-expl');
  var dist=g('l6-dist'),roc=g('l6-roc');
  var MU_P=.65,MU_N=.35,SIG=.12,SQ2=Math.sqrt(2);
  // Φ(z) via erf, Abramowitz–Stegun 7.1.26 (|err|<1.5e-7)
  var phi=function(z){
    var x=z/SQ2,ax=Math.abs(x),t=1/(1+.3275911*ax);
    var poly=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))));
    var erf=1-poly*Math.exp(-ax*ax);
    return .5*(1+(x<0?-erf:erf));
  };
  var TPR=function(t){return 1-phi((t-MU_P)/SIG)};
  var FPR=function(t){return 1-phi((t-MU_N)/SIG)};
  var AUC=phi((MU_P-MU_N)/(SIG*SQ2));
  var css=function(n,f){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||f};
  var dens=function(s,mu){return Math.exp(-.5*Math.pow((s-mu)/SIG,2))/(SIG*Math.sqrt(2*Math.PI))};
  // Symmetric distributions put the J maximum exactly at τ=0.5; keep it numeric
  // so the marked point stays honest if the parameters ever change.
  var tauStar=.5,bestJ=-1;
  for(var k=0;k<=1000;k++){var jv=TPR(k/1000)-FPR(k/1000);if(jv>bestJ){bestJ=jv;tauStar=k/1000;}}

  // dist chart: two score densities + threshold line + shaded FP/FN regions
  var renderDist=function(t){
    if(!dist)return;
    var W=520,H=250,ML=32,MR=10,MT=32,MB=44,PW=W-ML-MR,PH=H-MT-MB;
    var A=css('--a','#2f6fe0'),B=css('--b','#00a67e'),warn=css('--warn','#b76e00'),bad=css('--bad','#b42335'),line=css('--line','#d1d9e8'),muted=css('--muted','#5a6a7a'),text=css('--text','#1a1a2e');
    var DMAX=dens(MU_P,MU_P)*1.08;
    var X=function(s){return ML+s*PW},Y=function(d){return MT+(1-d/DMAX)*PH},base=MT+PH;
    var s='<line x1="'+ML+'" y1="'+base+'" x2="'+(ML+PW)+'" y2="'+base+'" stroke="'+line+'"/>';
    s+='<line x1="'+ML+'" y1="'+MT+'" x2="'+ML+'" y2="'+base+'" stroke="'+line+'"/>';
    [0,.25,.5,.75,1].forEach(function(v){
      var px=X(v);
      s+='<text x="'+px.toFixed(1)+'" y="'+(base+20)+'" direction="ltr" text-anchor="middle" fill="'+muted+'" font-size="17">'+v+'</text>';
      s+='<line x1="'+px.toFixed(1)+'" y1="'+base+'" x2="'+px.toFixed(1)+'" y2="'+(base+5)+'" stroke="'+line+'"/>';
    });
    s+='<text x="'+(ML+PW/2)+'" y="'+(H-6)+'" text-anchor="middle" fill="'+muted+'" font-size="16">امتیاز مدل (Score)</text>';
    var fp='M'+X(t).toFixed(1)+' '+base+' ',fn='M'+X(0).toFixed(1)+' '+base+' ',i,v;
    for(i=0;i<=200;i++){v=t+i*(1-t)/200;fp+='L'+X(v).toFixed(1)+' '+Y(dens(v,MU_N)).toFixed(1)+' ';}
    fp+='L'+X(1).toFixed(1)+' '+base+' Z';
    for(i=0;i<=200;i++){v=i*t/200;fn+='L'+X(v).toFixed(1)+' '+Y(dens(v,MU_P)).toFixed(1)+' ';}
    fn+='L'+X(t).toFixed(1)+' '+base+' Z';
    s+='<path d="'+fp+'" fill="'+warn+'" fill-opacity=".3" stroke="none"/>';
    s+='<path d="'+fn+'" fill="'+bad+'" fill-opacity=".3" stroke="none"/>';
    var dp='',dn='';
    for(i=0;i<=200;i++){v=i/200;dp+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(dens(v,MU_P)).toFixed(1)+' ';dn+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(dens(v,MU_N)).toFixed(1)+' ';}
    s+='<path d="'+dn.trim()+'" fill="none" stroke="'+B+'" stroke-width="2.5"/>';
    s+='<path d="'+dp.trim()+'" fill="none" stroke="'+A+'" stroke-width="2.5"/>';
    if(t>.14)s+='<text x="'+X(t/2).toFixed(1)+'" y="'+(base-10)+'" text-anchor="middle" fill="'+text+'" font-size="17" font-weight="700">FN</text>';
    if(t<.86)s+='<text x="'+X((1+t)/2).toFixed(1)+'" y="'+(base-10)+'" text-anchor="middle" fill="'+text+'" font-size="17" font-weight="700">FP</text>';
    var px=X(t),lx=Math.min(Math.max(px,ML+34),ML+PW-26);
    s+='<line x1="'+px.toFixed(1)+'" y1="'+base+'" x2="'+px.toFixed(1)+'" y2="'+MT+'" stroke="'+text+'" stroke-width="2"/>';
    s+='<text x="'+lx.toFixed(1)+'" y="'+(MT-9)+'" direction="ltr" text-anchor="middle" fill="'+text+'" font-size="17" font-weight="700">τ='+t.toFixed(2)+'</text>';
    dist.innerHTML=s;
  };
  // ROC chart: (FPR,TPR) for every threshold, chance diagonal, shaded AUC,
  // the max-J point and the moving operating point.
  var renderRoc=function(t){
    if(!roc)return;
    var W=300,H=300,ML=42,MR=10,MT=12,MB=38,PW=W-ML-MR,PH=H-MT-MB;
    var A=css('--a','#2f6fe0'),bad=css('--bad','#b42335'),line=css('--line','#d1d9e8'),muted=css('--muted','#5a6a7a'),text=css('--text','#1a1a2e');
    var X=function(f){return ML+f*PW},Y=function(p){return MT+(1-p)*PH};
    var base=MT+PH,s='';
    s+='<line x1="'+ML+'" y1="'+base+'" x2="'+(ML+PW)+'" y2="'+base+'" stroke="'+line+'"/>';
    s+='<line x1="'+ML+'" y1="'+MT+'" x2="'+ML+'" y2="'+base+'" stroke="'+line+'"/>';
    s+='<line x1="'+ML+'" y1="'+Y(.5).toFixed(1)+'" x2="'+(ML+PW)+'" y2="'+Y(.5).toFixed(1)+'" stroke="'+line+'" stroke-opacity=".55"/>';
    s+='<line x1="'+X(.5).toFixed(1)+'" y1="'+MT+'" x2="'+X(.5).toFixed(1)+'" y2="'+base+'" stroke="'+line+'" stroke-opacity=".55"/>';
    [0,.5,1].forEach(function(v){
      var px=X(v),py=Y(v);
      s+='<text x="'+px.toFixed(1)+'" y="'+(base+18)+'" direction="ltr" text-anchor="middle" fill="'+muted+'" font-size="12">'+v+'</text>';
      s+='<text x="'+(ML-6)+'" y="'+(py+4).toFixed(1)+'" direction="ltr" text-anchor="end" fill="'+muted+'" font-size="12">'+v+'</text>';
    });
    s+='<text x="'+(ML+PW/2)+'" y="'+(H-4)+'" text-anchor="middle" direction="ltr" fill="'+muted+'" font-size="13">FPR</text>';
    s+='<text x="12" y="'+(MT+PH/2)+'" text-anchor="middle" direction="ltr" transform="rotate(-90 12 '+(MT+PH/2)+')" fill="'+muted+'" font-size="13">TPR</text>';
    s+='<line x1="'+ML+'" y1="'+base+'" x2="'+(ML+PW)+'" y2="'+MT+'" stroke="'+line+'" stroke-dasharray="5 4"/>';
    var pts='',area='M'+X(0).toFixed(1)+' '+base+' ',i,v;
    for(i=0;i<=200;i++){v=i/200;pts+=X(FPR(v)).toFixed(1)+','+Y(TPR(v)).toFixed(1)+' ';}
    // Walk the curve from (0,0) to (1,1) so the fill under it is a simple polygon.
    for(i=200;i>=0;i--){v=i/200;area+='L'+X(FPR(v)).toFixed(1)+' '+Y(TPR(v)).toFixed(1)+' ';}
    area+='L'+X(1).toFixed(1)+' '+base+' Z';
    s+='<path d="'+area+'" fill="'+A+'" fill-opacity=".08" stroke="none"/>';
    s+='<polyline points="'+pts.trim()+'" fill="none" stroke="'+A+'" stroke-width="2.5"/>';
    var jx=X(FPR(tauStar)),jy=Y(TPR(tauStar));
    s+='<circle cx="'+jx.toFixed(1)+'" cy="'+jy.toFixed(1)+'" r="3.4" fill="none" stroke="'+A+'" stroke-width="1.6"/>';
    s+='<text x="'+(jx+6).toFixed(1)+'" y="'+(jy-4).toFixed(1)+'" direction="ltr" fill="'+muted+'" font-size="11">J*</text>';
    var fx=X(FPR(t)),fy=Y(TPR(t));
    s+='<line x1="'+ML+'" y1="'+fy.toFixed(1)+'" x2="'+fx.toFixed(1)+'" y2="'+fy.toFixed(1)+'" stroke="'+muted+'" stroke-dasharray="3 3"/>';
    s+='<line x1="'+fx.toFixed(1)+'" y1="'+base+'" x2="'+fx.toFixed(1)+'" y2="'+fy.toFixed(1)+'" stroke="'+muted+'" stroke-dasharray="3 3"/>';
    s+='<circle cx="'+fx.toFixed(1)+'" cy="'+fy.toFixed(1)+'" r="4.6" fill="'+bad+'"/>';
    roc.innerHTML=s;
  };
  var explText=function(t,tp,fp){
    var pos;
    if(t>0.62)pos='آستانهٔ بالاست: مدل سخت‌گیر شده، حساسیت پایین می‌آید اما هشدارهای اشتباه (FP) هم کم‌اند.';
    else if(t<0.38)pos='آستانهٔ پایین است: مدل آسان‌گیر شده و تقریباً همهٔ بیمارها را می‌گیرد (TPR بالا) اما مثبت‌های کاذب زیاد می‌شوند.';
    else pos='آستانهٔ میانی است: نقطهٔ عملیاتی نزدیک گوشهٔ خمیدهٔ منحنی است؛ در این توزیع‌های قرینه، بیشینهٔ یوودن همین‌جاست.';
    return 'با τ='+t.toFixed(2)+' داریم: TPR='+tp.toFixed(3)+' و FPR='+fp.toFixed(3)+'. '+pos;
  };
  var upd=function(){
    var t=tau?+tau.value:.5,tp=TPR(t),fp=FPR(t);
    if(tauval)tauval.textContent=t.toFixed(2);
    if(tprEl)tprEl.textContent=tp.toFixed(3);
    if(fprEl)fprEl.textContent=fp.toFixed(3);
    if(jEl)jEl.textContent=(tp-fp).toFixed(3);
    if(aucEl)aucEl.textContent=AUC.toFixed(3);
    if(expl)expl.textContent=explText(t,tp,fp);
    renderDist(t);renderRoc(t);
  };
  if(tau)tau.oninput=upd;
  document.addEventListener('themechange',upd);
  upd();
})();
