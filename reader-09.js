const $=s=>document.querySelector(s),memory={},save=(k,v)=>{memory[k]=String(v);try{localStorage.setItem('grantha-'+k,v)}catch{}},get=k=>{try{return localStorage.getItem('grantha-'+k)??memory[k]}catch{return memory[k]}}
const icons={logo:'M2 6Q8 5 12 10Q16 5 22 6V19Q16 18 12 22Q8 18 2 19Z M12 10V22 M6 6V3Q11 4 12 9Q13 4 18 3V6 M12 7V1',book:'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20',mark:'M6 3H18V21L12 17L6 21Z',globe:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2',flower:'M12 21Q4 13 12 2Q20 13 12 21ZM12 21Q2 19 3 7L8 10M12 21Q22 19 21 7L16 10M12 21Q2 23 0 13L4 15M12 21Q22 23 24 13L20 15'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="'+(k=='flower'||k=='logo'?.95:1.6)+'"><path d="'+icons[k]+'"/></svg>'}
let lang=get('lang')||'te', L, n, mine=false,size=+(get('size')||21)
const saved=i=>get('b'+i)==='1'
function switchLanguage(v){if(v==='more'){render();showTranslations();return}lang=v;save('lang',v);render()}
function go(id){location.hash=id==null?'library':String(id)}
function toggle(i){save('b'+i,saved(i)?0:1);render()}

const layoutText={
 te:{resume:'చదవడం కొనసాగించండి',start:'చదవడం ప్రారంభించండి',last:'చివరిసారి చదివిన భాగం',first:'బాలకాండం నుంచి ప్రారంభం',read:'చదవండి',stories:'కథలు చదవండి',collection:'గ్రంథాలు',kandas:'కాండాల వారీగా',themeDark:'రాత్రి పఠన విధానం',themeLight:'పగటి పఠన విధానం',passages:'పాఠస్థానాలు',empty:'భద్రపరచిన గ్రంథాలు ఇక్కడ కనిపిస్తాయి.'},
 hi:{resume:'पढ़ना जारी रखें',start:'पढ़ना शुरू करें',last:'पिछला पठन',first:'बालकाण्ड से आरम्भ',read:'पढ़ें',stories:'कथाएँ पढ़ें',collection:'ग्रन्थ',kandas:'काण्ड चुनें',themeDark:'रात्रि पठन मोड',themeLight:'दिन का पठन मोड',passages:'पाठस्थान',empty:'सहेजे हुए ग्रन्थ यहाँ दिखाई देंगे।'},
 en:{resume:'Continue reading',start:'Start reading',last:'Last read',first:'Begin with Bala Kanda',read:'Read book',stories:'Read stories',collection:'Books',kandas:'Explore by kanda',themeDark:'Switch to night reading',themeLight:'Switch to day reading',passages:'passages',empty:'Your saved books will appear here.'}
}
const designWords=()=>layoutText[lang]||layoutText.en
const nightMode=()=>get('theme')==='night'
function toggleTheme(){save('theme',nightMode()?'day':'night');render()}
function resumeCard(){
 const D=designWords(),W=wording[lang]||wording.en,T=ui[lang]||ui.en
 let b=Number(get('volume'))||1,c=Number(get('sarga'))||1,v=String(get('verse')||1)
 const rows=volume(b)?.[c-1],row=(b===5||b===6)?rows?.find(r=>String(r.no)===v):rows?.[Number(v)-1]
 const hasLast=Boolean(get('verse')&&row)
 if(!hasLast){b=1;c=1;v='1'}
 const subtitle=hasLast?bookName(b)+' · '+W[0]+' '+c+' · '+T[3]+' '+v:D.first
 return '<section class="continue-card"><div class="continue-content"><p class="continue-label">'+(hasLast?D.last:D.start)+'</p><h2>'+attr(L[4])+'</h2><p>'+attr(subtitle)+'</p><div class="continue-actions"><button class="primary" onclick="resumeBook()">'+(hasLast?D.resume:D.start)+' <span aria-hidden="true">→</span></button><button class="secondary" onclick="catalogue()">'+icon('book')+' '+W[1]+'</button></div></div><div class="hero-art" aria-hidden="true"><span class="paint" style="--x:0%;--shade:#18382f"></span></div></section>'
}
function render(){
const D=designWords();document.documentElement.className=nightMode()?"grantha-night":"";
n=/^#[0-8]$/.test(location.hash)?+location.hash.slice(1):null
L=books[lang][0];document.documentElement.lang=lang;document.title='Grantha • '+(n==null?L[1]:books[lang][n+1][0])
$('header').innerHTML=`<div class="bar"><button class="brand" onclick="mine=false;go();render()">${icon('logo')}Grantha</button><nav>${[0,1].map(i=>`<button class="${i==+mine?'active':''}" onclick="mine=${!!i};go();render()">${icon(i?'mark':'book')}${L[i+1]}</button>`).join('')}</nav><div class="bar-actions"><label class="lang">${icon('globe')}${L[0]} ﹀<select aria-label="${L[15]}" onchange="switchLanguage(this.value)">${Object.keys(books).map(k=>`<option value="${k}" ${k===lang?'selected':''}>${books[k][0][0]}</option>`).join('')}<option value="more">🌐 More languages ↗</option></select></label><button class="theme-switch" onclick="toggleTheme()" title="${nightMode()?D.themeLight:D.themeDark}" aria-label="${nightMode()?D.themeLight:D.themeDark}" aria-pressed="${nightMode()}">${nightMode()?"☀":"☾"}</button></div></div>`
$('main').className=verseNo()||n!=null?"reader-view":"library-view"
if(verseNo())return firstSarga(verseNo())
if(n!=null)return reader()
const cards=[0,1,2].filter(i=>!mine||saved(i)).map(i=>`<div class="book"><button class="cover" onclick="${i===0?'resumeBook()':'go('+Number(get('last'+i)??i*3)+')'}"><span class="paint" style="--x:${i*50}%;--shade:${['#311309','#2a0b08','#032628'][i]}"></span><b>${L[4+i]}</b><small>${i===0? volumes.flat(1).length+" "+(wording[lang]||wording.en)[0]:L[8]}</small><span class="card-cta">${i===0?D.read:D.stories} <span aria-hidden="true">→</span></span></button><button class="mark" aria-label="${L[2]} · ${L[i+4]}" aria-pressed="${saved(i)}" onclick="toggle(${i})">${icon('mark')}</button></div>`).join('')
const total=volumes.flat(2).length,chapterCount=volumes.flat(1).length,W=wording[lang]||wording.en
$('main').innerHTML=`<div class="library-heading"><h1>${L[mine?2:3]}</h1>${!mine?'<p class="library-count">'+chapterCount+' '+W[0]+' · '+total.toLocaleString('en-US')+' '+D.passages+'</p>':''}</div>${!mine?resumeCard():''}${!mine?'<div class="section-heading"><h2>'+D.collection+'</h2></div>':''}<div class="shelf">${cards||'<div class="empty-state">'+D.empty+'</div>'}</div>${!mine?'<div class="section-heading"><h2>'+D.kandas+'</h2></div><div class="quick"><button class="index-link" onclick="catalogue()">'+icon('book')+' '+L[4]+' · '+W[1]+'</button>'+volumes.map((v,i)=>'<button onclick="openVerse(1,1,'+(i+1)+')"><span>'+bookName(i+1)+'</span><span class="kanda-count">'+v.length+' '+W[0]+' →</span></button>').join('')+'</div>':''}`
}
function reader(){
const i=Math.floor(n/3),base=3*i,[title,body]=books[lang][n+1]
save('last'+i,n)
$('main').innerHTML=`<article class="reader"><div class="row"><button onclick="go()">← ${L[mine?2:1]}</button>${i===0?'<button onclick="openVerse(1)">'+(ui[lang]||ui.en)[0]+' · 1.1.1</button>':''}<div class="tools"><button onclick="resize(-2)">A−</button><button onclick="resize(2)">A+</button><button onclick="showTranslations()">${icon('globe')} ${L[15]} ↗</button></div></div><div class="spread"><section class="left"><div class="scene" role="img" aria-label="${title}" style="background-position:${n%3*50}% ${i*50}%"></div><div class="orn">${icon('flower')}</div><strong>${L[i+4]}</strong><small>${L[i?8:7]}</small></section><section class="right"><div class="row"><small>${L[9]}</small><select aria-label="${L[9]}" onchange="go(+this.value)">${[0,1,2].map(j=>`<option value="${base+j}" ${base+j===n?'selected':''}>${j+1}. ${books[lang][base+j+1][0]}</option>`).join('')}</select></div><h2>${title}</h2><div class="reading" style="font-size:${size}px"><figure lang="sa"><div class="orn">संस्कृतम्</div><blockquote>${verses[n][1].replaceAll('/','<br>')}</blockquote><figcaption><a href="${verses[n][2]}" target="_blank" rel="noopener noreferrer">${verses[n][0]} ↗</a></figcaption></figure><h3>${meanings[lang][0]}</h3><p>${meanings[lang][n+1]}</p><h3>${L[13]}</h3><p>${body}</p></div><div class="orn">✦</div><div class="bottom"><button onclick="go(${n===base?'':n-1})">← ${n===base?L[mine?2:1]:books[lang][n][0]}</button><button onclick="go(${n===base+2?'':n+1})">${n===base+2?L[mine?2:1]:books[lang][n+2][0]} →</button></div></section></div></article>`
 }
function resize(d){size=Math.max(15,Math.min(35,size+d));save('size',size);$('.reading').style.fontSize=size+'px'}
function showTranslations(){
const current=verseNo(),chapter=volume()[coords()[0]-1],d=$('dialog'),names=new Intl.DisplayNames([lang],{type:'language'})
d.innerHTML=`<div class="row"><strong>Google Translate</strong><button onclick="this.closest('dialog').close()">✕</button></div><select aria-label="${L[9]}" id="which">${books[lang].slice(1).map((r,j)=>`<option value="${j}" ${j===n?'selected':''}>${L[4+Math.floor(j/3)]} · ${r[0]}</option>`).join('')}</select><select aria-label="${L[15]}" id="target">${'es fr de zh-CN ja ko ru ar ur as bn bho doi gu hi kn kok mai ml mr ne or pa sa sd ta te en af sq am hy az eu be bs bg ca ceb co hr cs da nl eo et fi gl ka el ht ha haw he hu is ig id ga it jw km ku ky lo la lv lt mg ms mt mi mn my no ps fa pl pt ro sr si sk sl so su sw sv tg th tr uk uz vi cy xh yi yo zu'.split(' ').map(k=>'<option value="'+k+'">'+names.of(k)+'</option>').join('')}</select><a target="_blank" rel="noopener noreferrer" id="out">${L[17]} · Google Translate ↗</a>`
if(current){$('#which').innerHTML=chapter.map((r,i)=>'<option value="'+i+'" '+(i+1===current?'selected':'')+'>'+r.id+'</option>').join('')}
d.onchange=()=>{$('#out').href='https://translate.google.com/?sl=en&tl='+$('#target').value+'&text='+encodeURIComponent(current?chapter[+$('#which').value].en:[books.en[+$('#which').value+1][0],meanings.en[0],meanings.en[+$('#which').value+1],books.en[0][13],books.en[+$('#which').value+1][1]].join('\n\n'))+'&op=translate'};d.onchange();d.showModal()
}
window.addEventListener('keydown',e=>{
if(n===null||$('dialog').open||e.target.tagName==='SELECT')return
if(e.key==='ArrowRight'&&n%3<2)go(n+1)
if(e.key==='ArrowLeft'&&n%3>0)go(n-1)
if(e.key==='Escape')go()
})
window.onhashchange=()=>{render();scrollTo(0,0)};render()
