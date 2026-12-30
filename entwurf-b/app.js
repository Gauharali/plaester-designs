/* Gemeinsame Grundfunktionen beider Entwuerfe */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const SCR=[],onScroll=f=>{SCR.push(f);f()};
{let q=0;const g=()=>{q=0;SCR.forEach(f=>f())},r=()=>q||(q=requestAnimationFrame(g));addEventListener('scroll',r,{passive:true});addEventListener('resize',r);addEventListener('load',r)}
const prog=e=>{const r=e.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const pass=(e,a=0,b=1)=>{const r=e.getBoundingClientRect(),t=(innerHeight-r.top)/(innerHeight+r.height);return clamp((t-a)/(b-a))};
const seen=(e,f,o={})=>{if(!e)return;const i=new IntersectionObserver(x=>{if(x.some(y=>y.isIntersecting)){f();i.disconnect()}},{threshold:.2,...o});i.observe(e)};
document.documentElement.classList.add('js');

/* Einblenden beim Scrollen */
{const E=$$('[data-r]');E.forEach(e=>{const g=e.parentElement;if(!e.style.getPropertyValue('--d')){const s=[...g.children].filter(x=>x.matches('[data-r]')).indexOf(e);e.style.setProperty('--d',Math.min(s,5)*.08+'s')}});
const o=new IntersectionObserver(a=>a.forEach(x=>{if(x.isIntersecting){x.target.classList.add('v');o.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.05});E.forEach(e=>o.observe(e));
let t;addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>E.forEach(e=>{if(!e.classList.contains('v')&&e.getBoundingClientRect().top<innerHeight*.95)e.classList.add('v')}),160)},{passive:true})}

/* Kopf, Untermenues, mobiles Menue */
{const h=$('.hd'),b=$('.mbtn'),m=$('.mnav');let y0=0;
onScroll(()=>{const y=scrollY;h.classList.toggle('sc',y>40);if(Math.abs(y-y0)>8){h.classList.toggle('up',y>y0&&y>innerHeight*.6&&!h.classList.contains('open')&&!h.querySelector('[aria-expanded=true]'));y0=y}});
const close=()=>$$('.hd [data-sub]').forEach(x=>x.setAttribute('aria-expanded','false'));
$$('.hd [data-sub]').forEach(x=>{const li=x.parentElement;let t;const set=v=>{clearTimeout(t);if(v)close();x.setAttribute('aria-expanded',v)};
x.onclick=()=>set(x.getAttribute('aria-expanded')!=='true');if(FINE){li.addEventListener('pointerenter',()=>{clearTimeout(t);t=setTimeout(()=>set(true),70)});li.addEventListener('pointerleave',()=>{clearTimeout(t);t=setTimeout(()=>set(false),180)});x.onclick=e=>{if(e.detail===0)set(x.getAttribute('aria-expanded')!=='true');else set(true)}}
li.addEventListener('focusout',e=>{if(!li.contains(e.relatedTarget))set(false)})});
const tg=v=>{h.classList.toggle('open',v);b.setAttribute('aria-expanded',v);b.setAttribute('aria-label',v?'Menü schließen':'Menü öffnen');m.inert=!v;document.documentElement.style.overflow=v?'hidden':''};tg(false);b.onclick=()=>tg(!h.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(h.classList.contains('open')){tg(false);b.focus()}}});document.addEventListener('pointerdown',e=>{if(!e.target.closest('.hd'))close()});matchMedia('(min-width:1141px)').addEventListener('change',()=>tg(false));
$$('.mnav a').forEach(a=>a.addEventListener('click',()=>tg(false)))}

/* Bild im Untermenue wechselt mit dem Eintrag */
$$('[data-swap]').forEach(w=>{const I=$$('[data-si]',w);$$('[data-s]',w).forEach(a=>{const f=()=>{I.forEach(i=>i.classList.toggle('on',i.dataset.si===a.dataset.s))};a.addEventListener('pointerenter',f);a.addEventListener('focus',f)})});

/* Leichte Bewegung in Bildern */
{const P=$$('[data-p]');if(P.length&&!RM)onScroll(()=>P.forEach(e=>{const r=e.parentElement.getBoundingClientRect();if(r.bottom>-100&&r.top<innerHeight+100)e.style.translate=`0 ${((r.top+r.height/2-innerHeight/2)*-e.dataset.p).toFixed(1)}px`}))}

/* Zahlen zaehlen hoch */
$$('[data-n]').forEach(e=>{const z=+e.dataset.n,dec=+(e.dataset.dec||0),from=+(e.dataset.from||0),f=v=>e.textContent=v.toFixed(dec).replace('.',',');if(RM)return;seen(e,()=>{const s=performance.now(),t=q=>{const k=clamp((q-s)/1100);f(lerp(from,z,1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(t)};requestAnimationFrame(t)},{threshold:.6})});

/* Buerozeiten Mo bis Fr, 10 bis 17 Uhr: Punkt leuchtet, wenn gerade jemand da ist */
{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',weekday:'short',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g=k=>p.find(x=>x.type===k).value,n=(+g('hour')%24)+ +g('minute')/60,free=['1/1','1/5','3/10','1/11','24/12','25/12','26/12','31/12'].includes(+g('day')+'/'+ +g('month')),on=!/Sat|Sun/.test(g('weekday'))&&!free&&n>=10&&n<17;$$('.live').forEach(e=>{e.textContent=on?'Jetzt erreichbar, bis 17 Uhr':'Montag bis Freitag, 10 bis 17 Uhr';e.classList.toggle('on',on)})}

/* Google Maps erst nach Klick laden */
$$('[data-map]').forEach(b=>b.onclick=()=>{const m=b.closest('.map'),f=document.createElement('iframe');f.src=b.dataset.map+'&hl=de';f.title='Google Maps: Pläster Gebäudereinigung';f.allowFullscreen=true;m.append(f);m.classList.add('live-map')});

/* Fragen durchsuchen */
$$('[data-find]').forEach(i=>{const w=$(i.dataset.find),z=$('.nohit');i.oninput=()=>{const q=i.value.trim().toLowerCase();let h=0;$$('details',w).forEach(d=>{const ok=!q||(d.textContent+' '+(d.closest('[data-grp]')?.querySelector('h2').textContent||'')).replace(/\u00AD/g,'').toLowerCase().includes(q);d.hidden=!ok;h+=ok;if(q&&ok&&q.length>3)d.open=true;if(!q)d.open=false});$$('[data-grp]',w).forEach(g=>g.hidden=!$$('details',g).some(d=>!d.hidden));z.hidden=!!h}});

/* Waagerechte Slider mit Knoepfen */
$$('[data-sl]').forEach(w=>{const c=$('[data-tr]',w),[p,n]=$$('[data-sb]',w),st=()=>c.firstElementChild.getBoundingClientRect().width+parseFloat(getComputedStyle(c).columnGap||0),u=()=>{p.disabled=c.scrollLeft<8;n.disabled=c.scrollLeft>c.scrollWidth-c.clientWidth-8};const by=k=>c.scrollBy({left:st()*k,behavior:RM?'auto':'smooth'});p.onclick=()=>by(-1);n.onclick=()=>by(1);c.addEventListener('scroll',u,{passive:true});addEventListener('resize',u);u();
let d=null;c.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.target.closest('a,button'))d={x:e.clientX,l:c.scrollLeft}});addEventListener('pointermove',e=>{if(!d)return;c.classList.add('drag');c.scrollLeft=d.l-(e.clientX-d.x)});addEventListener('pointerup',()=>{if(d){d=null;c.classList.remove('drag')}})});

/* Einfache Formulare (Bewerbung) */
const bad=(i,t)=>{const l=i.closest('label')||i.parentElement;let e=$('.er',l);if(!e){e=document.createElement('span');e.className='er';e.id='er-'+Math.random().toString(36).slice(2,7);l.append(e)}e.textContent=t;i.setAttribute('aria-invalid',!!t);if(t)i.setAttribute('aria-describedby',e.id);return !t};
const chkI=i=>{const v=i.value.trim();if(i.type==='checkbox')return bad(i,i.required&&!i.checked?'Bitte bestätigen Sie diesen Punkt.':'');if(i.required&&!v)return bad(i,'Bitte ausfüllen.');if(v&&i.type==='email'&&!/^\S+@\S+\.\S{2,}$/.test(v))return bad(i,'Diese E-Mail-Adresse scheint nicht vollständig zu sein.');if(v&&i.type==='tel'&&v.replace(/\D/g,'').length<6)return bad(i,'Diese Nummer scheint zu kurz zu sein.');return bad(i,'')};
/* Fehler verschwinden schon beim Tippen, damit der Knopf beim Klicken nicht springt */
document.addEventListener('input',e=>{const i=e.target;if(i.getAttribute?.('aria-invalid')==='true')chkI(i);if(i.name==='mail'){const t=$('[name=tel][aria-invalid=true]',i.form);if(t)chkI(t)}});
$$('form[data-simple]').forEach(f=>{f.noValidate=true;f.addEventListener('focusout',e=>{if(e.target.matches('input,textarea')&&(e.target.value||e.target.getAttribute('aria-invalid')))chkI(e.target)});f.onsubmit=e=>{e.preventDefault();const b=$$('input,textarea',f).filter(i=>!chkI(i));if(b.length){b[0].focus();return}const o=$('.sent',f);[...f.children].forEach(c=>c.hidden=c!==o);o.focus()}});

/* Anfrage in Schritten */
const M2=['50','75','100','150','200','300','400','500','750','1.000','1.500','2.000','3.000','5.000','mehr als 5.000'],WN=['5','10','15','20','30','40','60','80','100','150','200','mehr als 200'],PVN=['10','20','30','40','60','80','100','150','200','300','500','1.000','mehr als 1.000'];
$$('.fn').forEach(F=>{const R=F.closest('.fun'),Q=$$('.fs',F),dots=$$('.fdots button',F),bk=$('.fbk',F),nx=$('.fnx',F),er=$('.fer',F),sum=$('.fsum',R),ok=$('.fok',F),bar=$('.fbar i',F);let cur=0,key=false;const st={};
const svc=()=>$('input[name=l]:checked',F)?.value||'',vis=v=>{const p=v.dataset.for.split(' ');return p[0]==='*'?!$$('.va',v.parentElement).some(x=>x!==v&&x.dataset.for.split(' ').includes(svc())):p.includes(svc())};
const sync=()=>$$('.va',F).forEach(v=>{const on=vis(v);v.hidden=!on;v.disabled=!on;if(!on)$$('input:checked',v).forEach(i=>i.checked=false);else if(v.dataset.q){const f=v.closest('.fs');$('legend',f).textContent=v.dataset.q;$('.fhint',f).textContent=v.dataset.h}});
const act=()=>Q.filter(q=>!(q.dataset.skip||'').split(' ').includes(svc()||'-'));
const lab=i=>(i.closest('label').querySelector('b')?.textContent||i.value).replace(/\u00AD/g,'');
const vals=()=>{const o=[];Q.forEach(q=>{if(!act().includes(q))return;const v=$$('.va',q).find(x=>!x.hidden)||q;const c=$$('input[type=radio]:checked',v);c.forEach(i=>o.push([v.dataset.t||q.dataset.t,lab(i),q]));$$('input[type=range]',v).forEach(r=>{const n=$('input[data-none]',v);if(r.dataset.set||n?.checked)o.push([v.dataset.t||q.dataset.t,n?.checked?'noch offen':$('output',v).textContent.trim(),q])})});return o};
const emit=()=>{const A=act(),i=A.indexOf(Q[cur]);const V=vals();if(sum){const k=V.map(v=>v[0]);[...sum.children].forEach(e=>{if(!k.includes(e.dataset.k))e.remove()});V.forEach(([a,b,q],n)=>{let e=[...sum.children].find(x=>x.dataset.k===a);if(!e){e=document.createElement('div');e.dataset.k=a;e.innerHTML='<dt></dt><dd></dd>';$('dt',e).textContent=a;sum.append(e)}const d=$('dd',e);if(d.textContent!==b){d.textContent=b;e.classList.remove('nw');void e.offsetWidth;e.classList.add('nw')}});R.classList.toggle('has',V.length>0)}
F.dispatchEvent(new CustomEvent('fstate',{bubbles:true,detail:{i,n:A.length,step:Q[cur].dataset.k,svc:svc(),vals:V}}))};
const show=(k,back,foc=true)=>{cur=k;sync();const A=act(),i=A.indexOf(Q[k]);Q.forEach((q,j)=>{q.hidden=j!==k;q.classList.remove('in','bk')});void F.offsetWidth;Q[k].classList.add('in');if(back)Q[k].classList.add('bk');dots.forEach((d,j)=>{const a=A.indexOf(Q[j]);d.hidden=a<0;d.classList.toggle('a',j===k);d.classList.toggle('d',a>=0&&a<i);d.disabled=a>i;d.setAttribute('aria-current',j===k?'step':'false')});bar.style.setProperty('--k',(i+1)/A.length);const c=$('.fcount',F);if(c)c.textContent=`Schritt ${i+1} von ${A.length}`;bk.style.visibility=i?'':'hidden';nx.querySelector('span').textContent=i===A.length-1?'Anfrage senden':'Weiter';er.textContent='';emit();if(foc)$('legend',Q[k])?.focus({preventScroll:true})};
const valid=()=>{const q=Q[cur];if(q.dataset.k==='k'){const I=$$('input:not([type=file]),textarea',q),b=I.filter(i=>!chkI(i));const t=$('[name=tel]',q),m=$('[name=mail]',q);if(!b.length&&!t.value.trim()&&!m.value.trim()){bad(t,'Bitte geben Sie eine Telefonnummer oder eine E-Mail-Adresse an.');b.push(t)}if(b.length){b[0].focus();er.textContent='Bitte prüfen Sie die markierten Felder.';return false}return true}
const v=$$('.va',q).find(x=>!x.hidden)||q;if($('input[type=radio]',v)&&!$('input[type=radio]:checked',v)){er.textContent='Bitte wählen Sie eine Antwort aus.';return false}return true};
const top=()=>{const t=F.getBoundingClientRect().top;if(t<70||t>innerHeight*.7)scrollTo({top:scrollY+t-110,behavior:RM?'auto':'smooth'})};
const next=()=>{if(!valid())return;const A=act(),i=A.indexOf(Q[cur]);if(i<A.length-1){show(Q.indexOf(A[i+1]));top()}else{Q[cur].hidden=true;F.classList.add('done');ok.hidden=false;const n=$('[name=name]',F).value.trim();$('.fok h3',F).textContent=n?`Danke, ${n}.`:'Danke.';$('.fokl',F).innerHTML='';vals().forEach(([a,b])=>{const li=document.createElement('li');li.textContent=`${a}: ${b}`;$('.fokl',F).append(li)});F.dispatchEvent(new CustomEvent('fstate',{bubbles:true,detail:{i:A.length,n:A.length,step:'ok',svc:svc(),vals:vals()}}));ok.focus({preventScroll:true});top()}};
nx.onclick=next;bk.onclick=()=>{const A=act(),i=A.indexOf(Q[cur]);show(Q.indexOf(A[i-1]),true);top()};dots.forEach((d,j)=>d.onclick=()=>show(j,true));F.onsubmit=e=>{e.preventDefault();next()};
F.addEventListener('keydown',e=>{key=/^(Arrow|Tab)/.test(e.key);if(e.key==='Enter'&&e.target.matches('input[type=radio]')){e.preventDefault();e.target.checked=true;next()}});F.addEventListener('pointerdown',()=>key=false);
let tm;F.addEventListener('change',e=>{er.textContent='';if(e.target.name==='l')sync();emit();clearTimeout(tm);if(e.target.type==='radio'&&!key&&!e.target.closest('[data-stay]'))tm=setTimeout(next,RM?60:380)});F.addEventListener('focusout',e=>{if(e.target.matches('.fk input:not([type=file]):not([type=checkbox])')&&e.target.value)chkI(e.target)});
$$('input[type=range]',F).forEach(r=>{const w=r.closest('.va'),o=$('output',w),L={m2:M2,win:WN,pv:PVN}[r.dataset.u],un={m2:' m²',win:' Fenster',pv:' Module'}[r.dataset.u],no=$('input[data-none]',w);r.max=L.length-1;const u=t=>{if(t){r.dataset.set=1;if(no)no.checked=false}r.style.setProperty('--v',r.value/r.max*100+'%');o.innerHTML=`${L[r.value]}<small>${un}</small>`;r.setAttribute('aria-valuetext',L[r.value]+un);F.dispatchEvent(new CustomEvent('farea',{bubbles:true,detail:{k:no?.checked?0:(+r.value+1)/L.length}}));emit()};r.oninput=()=>u(true);if(no)no.onchange=()=>{w.classList.toggle('off',no.checked);u(false)};r.addEventListener('input',()=>w.classList.remove('off'));u(false);r._u=u});
const fi=$('input[type=file]',F);if(fi)fi.onchange=()=>{const l=$('.fph',F);l.innerHTML='';[...fi.files].slice(0,4).forEach(x=>{if(!/^image\//.test(x.type))return;const i=new Image();i.src=URL.createObjectURL(x);i.alt=x.name;l.append(i)})};
$('.fre',F).onclick=()=>{F.reset();F.classList.remove('done');ok.hidden=true;$$('input[type=range]',F).forEach(r=>{delete r.dataset.set;r._u(false)});$$('.fph',F).forEach(l=>l.innerHTML='');show(0)};
/* Vorauswahl: Leistungsseite, Link oder Schnellstart */
const U=new URLSearchParams(location.search),pre=U.get('l')||F.dataset.pre;const pick=(n,v)=>{const i=$$(`input[name=${n}]`,F).find(x=>x.value===v&&!x.closest('.va[hidden]'));if(i)i.checked=true;return !!i};let s0=0;if(pre&&pick('l',pre)){s0=1;sync()}
if(U.get('o')){if(pick('o',U.get('o'))&&s0)s0=2}if(U.get('m')){const r=$$('input[type=range]',F).find(x=>x.dataset.u==='m2');if(r){r.value=U.get('m');r._u(true)}}show(s0,false,false);
F._pick=(v)=>{pick('l',v);sync();show(1,false,false)}});
$$('[data-pick]').forEach(a=>a.addEventListener('click',e=>{const f=$('.fn');if(!f)return;e.preventDefault();f._pick(a.dataset.pick);f.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}));

/* Entwurf B */
/* Startbild teilt sich beim Scrollen in fuenf Finger */
{const H=$('.hero');if(H&&!RM){document.documentElement.classList.add('mo');const S=$('.hst',H),C=$('.hcl',H),P=$$('.hp',H),X=$('.hx',H),Y=$('.hy',H),hd=$('.hd'),io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;let W=0,T=0,R=[];
const lay=()=>{W=S.clientWidth;T=S.clientHeight;let w,g,m,b,h;if(W/T<1.1){b=16;const a=T-Y.offsetTop-Y.offsetHeight-34-b;if(W<700){w=W*.27;g=8}else{g=12;w=(W-40-4*g)/5}h=[.7,.9,1,.93,.76].map(k=>k*a)}else{b=26;g=W*.014;m=Math.max(20,Math.min(60,W*.036));w=(W-2*m-4*g)/5;h=[.36,.5,.94,.84,.67].map(k=>k*T);h[1]=Math.min(h[1],T-b-Y.offsetTop-Y.offsetHeight-22);h[0]=Math.min(h[0],h[1]*.76)}
const x0=(W-5*w-4*g)/2;R=h.map((q,i)=>[x0+i*(w+g),T-b-q,w,q]);};
const f=()=>{const p=prog(H),n=v=>v.toFixed(1);hd.classList.toggle('hold',H.getBoundingClientRect().bottom>innerHeight*.5);
let d='';if(p>.03)R.forEach((r,i)=>{const k=io(clamp((p-.05-.012*Math.abs(i-2))/.45)),x=lerp(i*W/5,r[0],k),y=lerp(0,r[1],k),w=lerp(W/5,r[2],k),h=lerp(T,r[3],k),q=Math.min(w/2,h/2)*clamp(k*1.6),e=P[i].style;e.left=n(x-1)+'px';e.top=n(y-1)+'px';e.width=n(w+2)+'px';e.height=n(h+2)+'px';d+=`M${n(x+q)} ${n(y)}H${n(x+w-q)}A${n(q)} ${n(q)} 0 0 1 ${n(x+w)} ${n(y+q)}V${n(y+h-q)}A${n(q)} ${n(q)} 0 0 1 ${n(x+w-q)} ${n(y+h)}H${n(x+q)}A${n(q)} ${n(q)} 0 0 1 ${n(x)} ${n(y+h-q)}V${n(y+q)}A${n(q)} ${n(q)} 0 0 1 ${n(x+q)} ${n(y)}Z`});
C.style.clipPath=d?`path("${d}")`:'none';P.forEach((e,i)=>e.style.opacity=clamp((p-[.4,.34,.42,.13,.18][i])/.17));
const o=1-clamp((p-.02)/.1);X.style.opacity=o;X.style.translate=`0 ${n((1-o)*-50)}px`;X.inert=o<.4;X.style.visibility=o?'':'hidden';const z=clamp((p-.44)/.16);Y.style.opacity=z;Y.style.translate=`0 ${n((1-z)*40)}px`};
lay();addEventListener('resize',()=>{lay();f()});document.fonts?.ready.then(()=>{lay();f()});onScroll(f)}}
/* Schnellstart fuellt die Anfrage vor */
{const q=$('.qs');if(q)q.onsubmit=e=>{e.preventDefault();const F=$('.fn'),l=q.elements.l.value,o=q.elements.o.value;F._pick(l);const r=$$('input[name=o]',F).find(i=>i.value===o&&!i.closest('.va[hidden]'));if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}F.closest('.fui').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})};
const s=q&&q.elements.l,o2=q&&$('.q2',q);if(s){const u=()=>o2.style.visibility=/photo|tatort|geraete/.test(s.value)?'hidden':'';s.onchange=u;u()}}
/* Leistungen: das Foto folgt der Liste */
{const L=$$('.svi'),I=$$('.svs img');if(L.length){let n=0,hov=false;const s=i=>{if(i===n)return;n=i;L.forEach((l,j)=>l.classList.toggle('on',j===i));I.forEach((l,j)=>l.classList.toggle('on',j===i))};onScroll(()=>{if(hov||innerWidth<=1000)return;const w=$('.svx').getBoundingClientRect(),y=innerHeight*.46,k=clamp((y-w.top)/(w.height-innerHeight*.34));s(Math.min(L.length-1,Math.floor(k*L.length)))});L.forEach((l,i)=>{if(FINE){l.onpointerenter=()=>{hov=true;s(i)};l.onpointerleave=()=>hov=false}l.onfocus=()=>s(i)});seen($('.sv'),()=>I.forEach(i=>i.loading='eager'),{threshold:0,rootMargin:'600px'})}}
/* Ablauf: eine Wischbewegung zieht durch alle vier Schritte */
$$('.zw').forEach(z=>{const NS='http://www.w3.org/2000/svg',v=document.createElementNS(NS,'svg');v.setAttribute('class','zsv');v.setAttribute('aria-hidden','true');v.innerHTML='<defs><linearGradient id="zg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100%"><stop stop-color="#d9eefc"/><stop offset="1" stop-color="#8fd0fa"/></linearGradient></defs><path class="zt"/><path class="zp"/>';z.prepend(v);const [a,b]=$$('path',v);let len=0;
const lay=()=>{const R=$$('.zr',z),W=z.clientWidth,q=z.getBoundingClientRect().top;let d,sw;if(innerWidth>900){const h=R[0].offsetHeight,g=parseFloat(getComputedStyle(z).rowGap),r=(h+g)/2;sw=h;const xr=W-r-h/2,xl=r+h/2;d=`M-600 ${h/2}H${xr}a${r} ${r} 0 0 1 0 ${2*r}H${xl}a${r} ${r} 0 0 0 0 ${2*r}H${xr}a${r} ${r} 0 0 1 0 ${2*r}H${h/2}`}else{const Y=R.map(x=>x.getBoundingClientRect().top-q+28);sw=16;d=`M32 ${Y[0]}`;for(let i=1;i<Y.length;i++){const m=(Y[i]-Y[i-1])/2,s=i%2?1:-1;d+=`C${32+34*s} ${Y[i-1]+m*.7} ${32+34*s} ${Y[i]-m*.7} 32 ${Y[i]}`}}
[a,b].forEach(p=>{p.setAttribute('d',d);p.style.strokeWidth=sw});$('linearGradient',v).setAttribute('y2',z.clientHeight);len=b.getTotalLength();b.style.strokeDasharray=len+' '+(len+sw*2);f()};
const f=()=>{const r=z.getBoundingClientRect(),k=RM?1:clamp((innerHeight*.78-r.top)/(r.height+innerHeight*.02));b.style.strokeDashoffset=len*(1-k);b.style.opacity=k>.004?1:0};lay();addEventListener('resize',lay);document.fonts?.ready.then(lay);onScroll(f)});
/* Maschinen-Helfer und Bewertungen: Knopf waehlt Text */
[['.mho button','.mhr>div'],['.rvs button','.rvx p']].forEach(([b,x])=>{const B=$$(b),X=$$(x),s=i=>{B.forEach((e,j)=>e.setAttribute('aria-pressed',i===j));X.forEach((e,j)=>e.classList.toggle('on',i===j))};B.forEach((e,i)=>{e.onclick=()=>s(i);if(FINE&&b[1]==='r')e.onpointerenter=()=>s(i)})});
/* Region */
$$('.rgn').forEach(g=>{const B=$$('.rgl button',g),P=$$('.pt',g),D=$('.rgd',g),s=n=>{B.forEach(b=>{const o=b.dataset.t===n;b.classList.toggle('on',o);if(o)D.textContent=n==='Emsdetten'?'Emsdetten: Hier sind wir zu Hause.':`${n}: ${b.dataset.d} von unserem Betrieb.`});P.forEach(p=>p.classList.toggle('on',p.dataset.o===n))};B.forEach(b=>{b.onpointerenter=b.onfocus=b.onclick=()=>s(b.dataset.t)});P.forEach(p=>p.onpointerenter=()=>B.some(b=>b.dataset.t===p.dataset.o)&&s(p.dataset.o));s('Emsdetten')});
/* Anfrage: Angaben erscheinen links, Flaeche fuellt fuenf Finger */
$$('.fun').forEach(f=>{const L=$$('.fsl li',f),D=$$('.fdots button',f),Q=$$('.fs',f).map(x=>x.dataset.k),N={Turnus:'So oft',Termin:'Der Termin',Mietdauer:'So lange',Fläche:'Die Fläche',Fenster:'Die Fenster',Module:'Die Module'};if(!L.length)return;
L.forEach(l=>$('button',l).onclick=()=>D[Q.indexOf(l.dataset.k)].click());
f.addEventListener('fstate',e=>{const {vals:V,step,svc}=e.detail;L.forEach(l=>{const k=l.dataset.k,b=$('button',l),v=V.find(x=>x[2]?.dataset.k===k),q=$(`.fs[data-k=${k}]`,f),va=$$('.va',q).find(x=>!x.hidden);l.hidden=(q.dataset.skip||'').split(' ').includes(svc||'-');const t=va&&N[va.dataset.t];if(t)$('span',l).textContent=t;const i=$('i',b),n=v?v[1]:'';b.setAttribute('aria-label',$('span',l).textContent+': '+(n?n+', ändern':'noch offen'));if(i.textContent!==n){i.textContent=n;l.classList.remove('ok');void l.offsetWidth}l.classList.toggle('ok',!!v);l.classList.toggle('now',k===step);b.disabled=!v||step==='ok'})});
const F=$$('.fi5 u',f),c=$('.cmp',f),M=['So groß wie eine kleine Wohnung','So groß wie eine Wohnung','So groß wie eine große Wohnung','So groß wie ein Einfamilienhaus','So groß wie eine Praxis','Etwas größer als ein Tennisplatz','Fast so groß wie ein Basketballfeld','Etwas größer als ein Basketballfeld','Fast so groß wie ein Handballfeld','Etwas größer als ein Handballfeld','Fast zwei Handballfelder','Rund zweieinhalb Handballfelder','Fast ein halbes Fußballfeld','Rund zwei Drittel eines Fußballfelds','Sehr groß. Das sehen wir uns gern vor Ort an.'];
const u=()=>{const v=$$('.fs[data-k=f] .va',f).find(x=>!x.hidden),r=v&&$('input[type=range]',v);if(!r)return;const no=$('input[data-none]',v).checked,k=no?0:(+r.value+1)/(+r.max+1);F.forEach((x,i)=>x.style.setProperty('--k',clamp(k*5-i)));c.textContent=no?'Kein Problem, das finden wir gemeinsam heraus.':r.dataset.u==='m2'?M[+r.value]||'':r.dataset.u==='win'?'Innen und außen, auf Wunsch mit Rahmen':'Wir reinigen mit weichen Bürsten und reinem Wasser'};
f.addEventListener('farea',u);f.addEventListener('fstate',e=>{if(e.detail.step==='f')u()});const Fn=$('.fn',f);Fn.dispatchEvent(new Event('change'))});
/* Mobile Leiste */
{const m=$('.mbar'),f=$('.fun');if(m)onScroll(()=>{const r=f&&f.getBoundingClientRect(),i=r&&r.top<innerHeight*.75&&r.bottom>innerHeight*.3;m.classList.toggle('on',scrollY>innerHeight*1.6&&!i)})}
/* Alle Leistungen filtern */
{const B=$$('.fnd button');if(B.length){const A=$$('.lsa');B.forEach(b=>b.onclick=()=>{const k=b.dataset.f.split(',');B.forEach(x=>x.setAttribute('aria-pressed',x===b));const f=()=>{A.forEach(a=>a.hidden=!k.includes(a.dataset.k));$('#fnn').textContent=`${k.length} Leistungen passen dazu.`};document.startViewTransition&&!RM?document.startViewTransition(f):f()})}}
/* Fuenf Finger wachsen beim Hereinscrollen */
if(!RM)$$('.gal .fng').forEach(g=>{const C=$$('.cap',g);onScroll(()=>{const k=clamp((innerHeight*1.02-g.getBoundingClientRect().top)/(innerHeight*.75));C.forEach((c,i)=>{const q=1-Math.pow(1-clamp(k*1.3-Math.abs(i-2)*.1),3);c.style.clipPath=`inset(${((1-q)*70).toFixed(1)}% 0 0 0 round 999px)`})})});
