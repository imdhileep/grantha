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
 const rows=volume(b)?.[c-1],row=(exactRamayanaRoute(b,c)||(b===1&&c===36))?rows?.find(r=>r.id===canonicalRamayanaRoute(b+'.'+c+'.'+v)):rows?.[Number(v)-1]
 const hasLast=Boolean(get('verse')&&row)
 if(!hasLast){b=1;c=1;v='1'}
 const subtitle=hasLast?bookName(b)+' · '+W[0]+' '+c+' · '+T[3]+' '+v:D.first
 return '<section class="continue-card"><div class="continue-content"><p class="continue-label">'+(hasLast?D.last:D.start)+'</p><h2>'+attr(L[4])+'</h2><p>'+attr(subtitle)+'</p><div class="continue-actions"><button class="primary" onclick="resumeBook()">'+(hasLast?D.resume:D.start)+' <span aria-hidden="true">→</span></button><button class="secondary" onclick="catalogue()">'+icon('book')+' '+W[1]+'</button></div></div><div class="hero-art" aria-hidden="true"><span class="paint" style="--x:0%;--shade:#18382f"></span></div></section>'
}
function legacyRender(){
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
function resize(d){size=Math.max(15,Math.min(35,size+d));save('size',size);$('.reading').style.fontSize=size+'px';document.querySelectorAll?.('.bp-supplement .reading').forEach(e=>e.style.fontSize=size+'px')}
function showTranslations(){
if(mbRecord(location.hash.slice(1))){mbTranslationDialog();return}
const current=verseNo(),chapter=volume()[coords()[0]-1],d=$('dialog'),names=new Intl.DisplayNames([lang],{type:'language'})
d.innerHTML=`<div class="row"><strong>Google Translate</strong><button onclick="this.closest('dialog').close()">✕</button></div><select aria-label="${L[9]}" id="which">${books[lang].slice(1).map((r,j)=>`<option value="${j}" ${j===n?'selected':''}>${L[4+Math.floor(j/3)]} · ${r[0]}</option>`).join('')}</select><select aria-label="${L[15]}" id="target">${'es fr de zh-CN ja ko ru ar ur as bn bho doi gu hi kn kok mai ml mr ne or pa sa sd ta te en af sq am hy az eu be bs bg ca ceb co hr cs da nl eo et fi gl ka el ht ha haw he hu is ig id ga it jw km ku ky lo la lv lt mg ms mt mi mn my no ps fa pl pt ro sr si sk sl so su sw sv tg th tr uk uz vi cy xh yi yo zu'.split(' ').map(k=>'<option value="'+k+'">'+names.of(k)+'</option>').join('')}</select><a target="_blank" rel="noopener noreferrer" id="out">${L[17]} · Google Translate ↗</a>`
if(current){$('#which').innerHTML=chapter.map((r,i)=>'<option value="'+i+'" '+(i+1===current?'selected':'')+'>'+r.id+'</option>').join('')}
d.onchange=()=>{$('#out').href='https://translate.google.com/?sl=en&tl='+$('#target').value+'&text='+encodeURIComponent(current?chapter[+$('#which').value].en:[books.en[+$('#which').value+1][0],meanings.en[0],meanings.en[+$('#which').value+1],books.en[0][13],books.en[+$('#which').value+1][1]].join('\n\n'))+'&op=translate'};d.onchange();d.showModal()
}
window.addEventListener('keydown',e=>{
if(n===null||$('dialog').open||['SELECT','INPUT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return
if(e.key==='ArrowRight'&&n%3<2)go(n+1)
if(e.key==='ArrowLeft'&&n%3>0)go(n-1)
if(e.key==='Escape')go()
})
/* Grantha navigation / digital library. Source text and existing readers remain unchanged. */
const gText={
 te:['గ్రంథాలయం','అన్వేషణ','నా పఠనం','భారతీయ ఇతిహాస గ్రంథాలు','పుస్తకాన్ని ఎంచుకుని చదవండి.','చదవడం కొనసాగించండి','గ్రంథాలు','అందుబాటులో ఉన్న సర్గలు','కథా పరిచయం మాత్రమే','పూర్తి పాఠం ఇంకా సిద్ధమవుతోంది','గ్రంథాన్ని తెరవండి','కాండాలు','సర్గను ఎంచుకోండి','చదవడం ప్రారంభించండి','శోధించండి','గ్రంథం, ఘట్టం లేదా శ్లోక సంఖ్య','ఉదా. గరుడుడు లేదా 6.50.38','అన్నీ','సర్గలు','శ్లోకాలు','ఏదీ దొరకలేదు. మరో పదంతో ప్రయత్నించండి.','భద్రపరచిన గ్రంథాలు','భద్రపరచిన శ్లోకాలు','ఇటీవల చదివినవి','ఇంకా ఏదీ భద్రపరచలేదు.','శ్లోకం భద్రపరచండి','భద్రపరచబడింది','కాండం ఇంకా సిద్ధం కాలేదు','సూచిక','తిరిగి','భాష','ఫలితాలు','మరిన్ని ఫలితాల కోసం పదాన్ని స్పష్టంగా ఇవ్వండి.','ఈ పరికరంలో మాత్రమే భద్రం','కథా పరిచయాలు','శ్లోక పఠనం','అందుబాటులో ఉంది','పని కొనసాగుతోంది','సర్గలలో శోధించండి','ప్రస్తుతం చదువుతున్నది'],
 en:['Library','Explore','My reading','Sacred epics of India','Choose a book and begin reading.','Continue reading','Books','Sargas available','Story preview only','Full text is in preparation','Open book','Kandas','Choose a sarga','Start reading','Search','Book, episode or verse number','e.g. Garuda or 6.50.38','All','Sargas','Verses','No results. Try another term.','Saved books','Saved verses','Recently read','Nothing saved yet.','Save verse','Saved','Kanda not yet available','Contents','Back','Language','results','Refine your query for more results.','Saved on this device only','Story previews','Verse reading','Available','In preparation','Search sargas','Last read'],
 hi:['ग्रंथालय','खोजें','मेरा पठन','भारत के पवित्र महाकाव्य','ग्रंथ चुनकर पढ़ना आरंभ करें।','पढ़ना जारी रखें','ग्रंथ','सर्ग उपलब्ध','केवल कथा परिचय','पूरा पाठ तैयार हो रहा है','ग्रंथ खोलें','काण्ड','सर्ग चुनें','पढ़ना आरंभ करें','खोजें','ग्रंथ, प्रसंग या श्लोक संख्या','जैसे गरुड़ या 6.50.38','सभी','सर्ग','श्लोक','कोई परिणाम नहीं। दूसरा शब्द आज़माएँ।','सहेजे ग्रंथ','सहेजे श्लोक','हाल में पढ़े','अभी कुछ सहेजा नहीं है।','श्लोक सहेजें','सहेजा गया','काण्ड अभी उपलब्ध नहीं','सूची','वापस','भाषा','परिणाम','अधिक परिणामों के लिए खोज स्पष्ट करें।','केवल इस उपकरण पर सहेजा','कथा परिचय','श्लोक पठन','उपलब्ध','तैयारी जारी है','सर्ग खोजें','पिछला पठन'],
 ta:['நூலகம்','தேடல்','என் வாசிப்பு','இந்தியப் புனித இதிகாசங்கள்','நூலைத் தேர்ந்தெடுத்துப் படிக்கத் தொடங்குங்கள்.','தொடர்ந்து படிக்க','நூல்கள்','சர்க்கங்கள் உள்ளன','கதை அறிமுகம் மட்டும்','முழு உரை தயாராகிறது','நூலைத் திற','காண்டங்கள்','சர்க்கத்தைத் தேர்ந்தெடு','படிக்கத் தொடங்கு','தேடு','நூல், நிகழ்வு அல்லது ஸ்லோக எண்','எ.கா. கருடன் அல்லது 6.50.38','அனைத்தும்','சர்க்கங்கள்','ஸ்லோகங்கள்','முடிவுகள் இல்லை. வேறு சொல்லை முயலுங்கள்.','சேமித்த நூல்கள்','சேமித்த ஸ்லோகங்கள்','சமீபத்தில் படித்தவை','இன்னும் சேமிக்கவில்லை.','ஸ்லோகத்தைச் சேமி','சேமிக்கப்பட்டது','காண்டம் இன்னும் இல்லை','உள்ளடக்கம்','பின்','மொழி','முடிவுகள்','தேடலை மேலும் துல்லியமாக்குங்கள்.','இந்தச் சாதனத்தில் மட்டும் சேமிக்கப்பட்டுள்ளது','கதை அறிமுகங்கள்','ஸ்லோக வாசிப்பு','உள்ளது','தயாராகிறது','சர்க்கங்களைத் தேடு','கடைசியாகப் படித்தது'],
 kn:['ಗ್ರಂಥಾಲಯ','ಹುಡುಕಿ','ನನ್ನ ಓದು','ಭಾರತದ ಪವಿತ್ರ ಮಹಾಕಾವ್ಯಗಳು','ಪುಸ್ತಕವನ್ನು ಆರಿಸಿ ಓದಲು ಪ್ರಾರಂಭಿಸಿ.','ಓದನ್ನು ಮುಂದುವರಿಸಿ','ಗ್ರಂಥಗಳು','ಸರ್ಗಗಳು ಲಭ್ಯ','ಕಥಾ ಪರಿಚಯ ಮಾತ್ರ','ಪೂರ್ಣ ಪಾಠ ಸಿದ್ಧವಾಗುತ್ತಿದೆ','ಗ್ರಂಥ ತೆರೆಯಿರಿ','ಕಾಂಡಗಳು','ಸರ್ಗವನ್ನು ಆರಿಸಿ','ಓದಲು ಪ್ರಾರಂಭಿಸಿ','ಹುಡುಕಿ','ಗ್ರಂಥ, ಪ್ರಸಂಗ ಅಥವಾ ಶ್ಲೋಕ ಸಂಖ್ಯೆ','ಉದಾ. ಗರುಡ ಅಥವಾ 6.50.38','ಎಲ್ಲಾ','ಸರ್ಗಗಳು','ಶ್ಲೋಕಗಳು','ಫಲಿತಾಂಶವಿಲ್ಲ. ಬೇರೆ ಪದ ಪ್ರಯತ್ನಿಸಿ.','ಉಳಿಸಿದ ಗ್ರಂಥಗಳು','ಉಳಿಸಿದ ಶ್ಲೋಕಗಳು','ಇತ್ತೀಚೆಗೆ ಓದಿದ್ದು','ಇನ್ನೂ ಏನೂ ಉಳಿಸಿಲ್ಲ.','ಶ್ಲೋಕ ಉಳಿಸಿ','ಉಳಿಸಲಾಗಿದೆ','ಕಾಂಡ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ','ಸೂಚಿ','ಹಿಂದೆ','ಭಾಷೆ','ಫಲಿತಾಂಶಗಳು','ಹುಡುಕಾಟವನ್ನು ಇನ್ನಷ್ಟು ಸ್ಪಷ್ಟಗೊಳಿಸಿ.','ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗಿದೆ','ಕಥಾ ಪರಿಚಯಗಳು','ಶ್ಲೋಕ ಓದು','ಲಭ್ಯ','ಸಿದ್ಧವಾಗುತ್ತಿದೆ','ಸರ್ಗಗಳನ್ನು ಹುಡುಕಿ','ಕೊನೆಯ ಓದು'],
 ml:['ഗ്രന്ഥശാല','തിരയുക','എന്റെ വായന','ഭാരതത്തിന്റെ പവിത്ര ഇതിഹാസങ്ങൾ','ഗ്രന്ഥം തിരഞ്ഞെടുത്ത് വായന തുടങ്ങുക.','വായന തുടരുക','ഗ്രന്ഥങ്ങൾ','സർഗങ്ങൾ ലഭ്യം','കഥാപരിചയം മാത്രം','പൂർണ്ണ പാഠം തയ്യാറാകുന്നു','ഗ്രന്ഥം തുറക്കുക','കാണ്ഡങ്ങൾ','സർഗം തിരഞ്ഞെടുക്കുക','വായന തുടങ്ങുക','തിരയുക','ഗ്രന്ഥം, സംഭവം അല്ലെങ്കിൽ ശ്ലോക നമ്പർ','ഉദാ. ഗരുഡൻ അല്ലെങ്കിൽ 6.50.38','എല്ലാം','സർഗങ്ങൾ','ശ്ലോകങ്ങൾ','ഫലമില്ല. മറ്റൊരു വാക്ക് ശ്രമിക്കുക.','സംരക്ഷിച്ച ഗ്രന്ഥങ്ങൾ','സംരക്ഷിച്ച ശ്ലോകങ്ങൾ','അടുത്തിടെ വായിച്ചത്','ഇതുവരെ ഒന്നും സംരക്ഷിച്ചിട്ടില്ല.','ശ്ലോകം സംരക്ഷിക്കുക','സംരക്ഷിച്ചു','കാണ്ഡം ഇതുവരെ ലഭ്യമല്ല','ഉള്ളടക്കം','തിരികെ','ഭാഷ','ഫലങ്ങൾ','കൂടുതൽ വ്യക്തമായി തിരയുക.','ഈ ഉപകരണത്തിൽ മാത്രം സംരക്ഷിച്ചു','കഥാപരിചയങ്ങൾ','ശ്ലോക വായന','ലഭ്യം','തയ്യാറാകുന്നു','സർഗങ്ങൾ തിരയുക','അവസാനം വായിച്ചത്'],
 bn:['গ্রন্থাগার','অনুসন্ধান','আমার পাঠ','ভারতের পবিত্র মহাকাব্য','গ্রন্থ বেছে পাঠ শুরু করুন।','পড়া চালিয়ে যান','গ্রন্থ','সর্গ উপলব্ধ','শুধু কাহিনি পরিচয়','সম্পূর্ণ পাঠ প্রস্তুত হচ্ছে','গ্রন্থ খুলুন','কাণ্ড','সর্গ বাছুন','পড়া শুরু করুন','খুঁজুন','গ্রন্থ, ঘটনা অথবা শ্লোক নম্বর','যেমন গরুড় অথবা 6.50.38','সব','সর্গ','শ্লোক','ফল নেই। অন্য শব্দ চেষ্টা করুন।','সংরক্ষিত গ্রন্থ','সংরক্ষিত শ্লোক','সম্প্রতি পড়া','এখনও কিছু সংরক্ষিত নেই।','শ্লোক সংরক্ষণ','সংরক্ষিত','কাণ্ড এখনও উপলব্ধ নয়','সূচি','পিছনে','ভাষা','ফলাফল','অনুসন্ধান আরও নির্দিষ্ট করুন।','শুধু এই যন্ত্রে সংরক্ষিত','কাহিনি পরিচয়','শ্লোক পাঠ','উপলব্ধ','প্রস্তুতি চলছে','সর্গ খুঁজুন','শেষ পাঠ'],
 mr:['ग्रंथालय','शोधा','माझे वाचन','भारताची पवित्र महाकाव्ये','ग्रंथ निवडा आणि वाचन सुरू करा.','वाचन पुढे सुरू ठेवा','ग्रंथ','सर्ग उपलब्ध','फक्त कथा परिचय','पूर्ण पाठ तयार होत आहे','ग्रंथ उघडा','कांडे','सर्ग निवडा','वाचन सुरू करा','शोधा','ग्रंथ, प्रसंग किंवा श्लोक क्रमांक','उदा. गरुड किंवा 6.50.38','सर्व','सर्ग','श्लोक','निकाल नाही. दुसरा शब्द वापरा.','जतन केलेले ग्रंथ','जतन केलेले श्लोक','अलीकडे वाचलेले','अजून काही जतन केलेले नाही.','श्लोक जतन करा','जतन झाले','कांड अद्याप उपलब्ध नाही','अनुक्रमणिका','मागे','भाषा','निकाल','अधिक नेमका शब्द वापरा.','फक्त या उपकरणावर जतन','कथा परिचय','श्लोक वाचन','उपलब्ध','तयारी सुरू','सर्ग शोधा','शेवटचे वाचन']
};
const G=()=>gText[lang]||gText.en;
const gBookNames=['रामायणम्','महाभारतम्','श्रीमद्भागवतम्'];
const gDesc={te:['వాల్మీకి మహర్షి · ధర్మం, సీతారాముల జీవనగాథ','వ్యాస మహర్షి · కురువంశం, ధర్మసంకటాలు','వ్యాస మహర్షి · భక్తి, శ్రీకృష్ణుని లీలలు'],hi:['महर्षि वाल्मीकि · राम और सीता की जीवनगाथा','महर्षि व्यास · कुरुवंश और धर्म','महर्षि व्यास · भक्ति और श्रीकृष्ण की लीलाएँ'],en:['Valmiki · The journey of Rama and Sita','Vyasa · The Kuru dynasty and dharma','Vyasa · Devotion and the life of Krishna']};
const gKandaTe=['బాలకాండ','అయోధ్యకాండ','అరణ్యకాండ','కిష్కింధకాండ','సుందరకాండ','యుద్ధకాండ','ఉత్తరకాండ'];
const gKandaEn=['Bala Kanda','Ayodhya Kanda','Aranya Kanda','Kishkindha Kanda','Sundara Kanda','Yuddha Kanda','Uttara Kanda'];
const gKandaHi=['बालकाण्ड','अयोध्याकाण्ड','अरण्यकाण्ड','किष्किन्धाकाण्ड','सुन्दरकाण्ड','युद्धकाण्ड','उत्तरकाण्ड'];
function gKanda(i){return (lang==='te'?gKandaTe:lang==='hi'?gKandaHi:gKandaEn)[i-1]}
function gGo(id){const target=String(id==null?'library':id);if(location.hash==='#'+target){render();return}go(target)}
function gArray(k){try{const a=JSON.parse(get(k)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]}catch{return []}}
function gRecord(id){id=canonicalRamayanaRoute(id);const m=/^([1-7])\.(\d+)\.(\d+(?:\.\d+)?)$/.exec(String(id));if(!m)return null;const b=+m[1],c=+m[2],v=+m[3],rows=volume(b)?.[c-1];if(!rows)return null;let r=(exactRamayanaRoute(b,c)||(b===1&&c===36))?rows.find(x=>x.id===id):rows[v-1];if(!r)return null;return {r,b,c,id:(exactRamayanaRoute(b,c)||(b===1&&c===36))?r.id:b+'.'+c+'.'+v}}
function gLast(){const b=Number(get('volume'))||1,c=Number(get('sarga'))||1,v=String(get('verse')||1);return get('verse')?gRecord(b+'.'+c+'.'+v):null}
function gRemember(id){const rec=gRecord(id);if(!rec)return;const a=gArray('history-v2').filter(x=>canonicalRamayanaRoute(x)!==rec.id);save('history-v2',JSON.stringify([rec.id,...a].slice(0,24)))}
function gSavedVerse(id){return gArray('verse-saves-v2').some(x=>canonicalRamayanaRoute(x)===canonicalRamayanaRoute(id))}
function gToggleVerse(id){id=canonicalRamayanaRoute(id);const a=gArray('verse-saves-v2');save('verse-saves-v2',JSON.stringify(a.some(x=>canonicalRamayanaRoute(x)===id)?a.filter(x=>canonicalRamayanaRoute(x)!==id):[id,...a]));render()}
function gArt(i){return '<div class="g-art" aria-hidden="true"><span class="paint" style="--x:'+i*50+'%"></span></div>'}
function gCard(i){
 const a=G(),desc=(gDesc[lang]||gDesc.en)[i],status=i===0?volumes.flat(1).length+' '+a[7]:i===1?mbPublished():bpPublished();
 return '<article class="g-book-card"><button class="g-book-open" onclick="gGo(\'book-'+i+'\')" aria-label="'+attr(L[4+i]+' · '+a[10])+'">'+gArt(i)+'<div class="g-book-info"><span class="g-book-sa" lang="sa">'+gBookNames[i]+'</span><h3>'+attr(L[4+i])+'</h3><p>'+attr(desc)+'</p><span class="g-status '+(i===2&&!bpChapters.size?'preview':'active-status')+'"><span aria-hidden="true"></span>'+attr(status)+'</span><span class="g-open-text">'+a[10]+' <span aria-hidden="true">→</span></span></div></button><button class="g-save-book" aria-label="'+attr(a[21]+' · '+L[4+i])+'" aria-pressed="'+saved(i)+'" onclick="toggle('+i+')">'+icon('mark')+'</button></article>'
}
function gResume(){
 const bp=bpResumeCard();if(bp)return bp;const mb=mbResumeCard();if(mb)return mb;
 const a=G(),last=gLast(),subtitle=last?gKanda(last.b)+' · '+(wording[lang]||wording.en)[0]+' '+last.c+' · '+(ui[lang]||ui.en)[3]+' '+(last.r.no||last.id.split('.').at(-1)):'';
 return '<section class="g-resume"><div><small>'+a[last?39:13]+'</small><h2>'+attr(last?chapterTitle(last.c,last.b):L[4])+'</h2>'+(last?'<p>'+attr(subtitle)+'</p>':'')+'</div><button class="g-primary" onclick="resumeBook()">'+a[last?5:13]+' <span aria-hidden="true">→</span></button></section>'
}
function gHome(){
 const a=G(),count=volumes.flat(1).length,versesTotal=volumes.flat(2).length;
 $('main').innerHTML='<section class="g-hero"><div class="g-hero-content"><div class="g-hero-orn" aria-hidden="true">'+icon('flower')+'</div><h1>'+a[3]+'</h1><p>'+a[4]+'</p><button class="g-hero-search" onclick="gQuickOpen()"><span aria-hidden="true">⌕</span> '+a[15]+'<kbd aria-hidden="true">'+(typeof navigator!=="undefined"&&navigator.platform?.includes("Mac")?"⌘ K":"Ctrl K")+'</kbd></button></div></section>'+gResume()+'<div class="g-section-title"><h2>'+a[6]+'</h2><p>'+attr(L[4])+' · '+count+' '+a[7]+' · '+versesTotal.toLocaleString('en-US')+' '+a[19]+'</p></div><div class="g-book-grid">'+[0,1,2].map(gCard).join('')+'</div><div class="g-section-title"><h2>'+attr(L[4])+' · '+a[11]+'</h2><button class="g-text-button" onclick="gGo(\'book-0\')">'+a[28]+' →</button></div><div class="g-kanda-grid">'+[1,2,3,4,5,6,7].map(i=>gKandaTile(i,false)).join('')+'</div>';
}
function gKandaTile(b,selected){
 const a=G(),avail=b<=volumes.length;
 return '<button class="g-kanda '+(selected?'g-selected':'')+'" '+(avail?'onclick="gGo(\'book-0-'+b+'\')"':'disabled')+' aria-label="'+attr(gKanda(b)+' · '+(avail?volume(b).length+' '+a[18]:a[27]))+'"><span class="g-kanda-num" aria-hidden="true">'+String(b).padStart(2,'0')+'</span><span><strong>'+gKanda(b)+'</strong><small>'+ (avail?volume(b).length+' '+a[18]:a[27])+'</small></span>'+(avail?'<span class="g-kanda-arrow" aria-hidden="true">›</span>':'')+'</button>'
}
function gBookPage(i,b){
 const a=G(),total=volumes.flat(2).length,desc=(gDesc[lang]||gDesc.en)[i];b=Math.max(1,Math.min(volumes.length,b||gLast()?.b||1));
 const stories='<div class="g-section-title"><h2>'+a[34]+'</h2></div><div class="g-story-list">'+[0,1,2].map(j=>'<button class="g-story" onclick="gGo('+Number(i*3+j)+')"><span>'+attr(books[lang][i*3+j+1][0])+'</span><span aria-hidden="true">→</span></button>').join('')+'</div>';
 $('main').innerHTML='<div class="g-breadcrumb"><button onclick="gGo(\'library\')">'+a[0]+'</button><span aria-hidden="true">›</span><span>'+attr(L[4+i])+'</span></div><section class="g-book-banner">'+gArt(i)+'<div><p class="g-book-sa" lang="sa">'+gBookNames[i]+'</p><h1>'+attr(L[4+i])+'</h1><p>'+attr(desc)+'</p><span class="g-status '+(i?'preview':'active-status')+'"><span aria-hidden="true"></span>'+(i?a[8]:volumes.flat(1).length+' '+a[7]+' · '+total.toLocaleString('en-US')+' '+a[19])+'</span>'+(i?'<p>'+a[9]+'</p>':'<div class="g-button-row"><button class="g-primary" onclick="resumeBook()">'+a[gLast()?5:13]+' →</button>'+(gLast()?'<button class="g-secondary" onclick="openVerse(1,1,1)">'+a[13]+'</button>':'')+'</div>')+'</div><button class="g-save-book" aria-label="'+attr(a[21]+' · '+L[4+i])+'" aria-pressed="'+saved(i)+'" onclick="toggle('+i+')">'+icon('mark')+'</button></section>'+ (i?stories:'<div class="g-toc-layout"><aside class="g-toc-kandas"><h2>'+a[11]+'</h2>'+[1,2,3,4,5,6,7].map(j=>gKandaTile(j,j===b)).join('')+'</aside><section class="g-sargas"><div class="g-section-title"><h2>'+gKanda(b)+'</h2><p>'+volume(b).length+' '+a[18]+' · '+volume(b).flat().length.toLocaleString('en-US')+' '+a[19]+'</p></div><label class="g-searchbox"><span aria-hidden="true">⌕</span><input type="search" id="gChapterSearch" oninput="gChapterFilter('+b+',this.value)" placeholder="'+attr(a[38])+'" aria-label="'+attr(a[38])+'"></label><div id="gChapterResults" class="g-chapter-list"></div></section></div>'+stories);
 if(!i)gChapterFilter(b,'');
}
function gNorm(x){return String(x??'').normalize('NFC').toLocaleLowerCase().trim()}
function gTitleMatch(i,b,q){return [String(i),b+'.'+i,chapterTitle(i,b),volumeTitles(b)[i-1]?.[0],volumeTitles(b)[i-1]?.[1],gKandaTe[b-1],gKandaEn[b-1],gKandaHi[b-1]].some(x=>gNorm(x).includes(q))}
function gChapterFilter(b,value){const q=gNorm(value),a=G(),last=gLast(),res=volume(b).map((rows,i)=>({rows,i:i+1})).filter(x=>!q||gTitleMatch(x.i,b,q));$('#gChapterResults').innerHTML=res.map(({rows,i})=>'<button class="g-chapter '+(last?.b===b&&last?.c===i?'g-last-chapter':'')+'" onclick="openVerse(1,'+i+','+b+')"><span class="g-chapter-num">'+i+'</span><span><strong>'+attr(chapterTitle(i,b))+'</strong><small>'+rows.length+' '+a[19]+(last?.b===b&&last?.c===i?' · '+a[39]:'')+'</small></span><span aria-hidden="true">›</span></button>').join('')||'<p class="g-empty">'+a[20]+'</p>'}
let gSearchQuery='',gSearchKind='all',gSearchTimer;
function gSearchPage(){const a=G();$('main').innerHTML='<div class="g-section-title g-page-heading"><h1>'+a[1]+'</h1></div><label class="g-searchbox g-search-large"><span aria-hidden="true">⌕</span><input id="gSearchInput" type="search" placeholder="'+attr(a[16])+'" value="'+attr(gSearchQuery)+'" aria-label="'+attr(a[15])+'" oninput="gSetSearch(this.value)" autocomplete="off"></label><div class="g-filter-buttons" role="group" aria-label="'+attr(a[14])+'">'+[['all',17],['book',6],['chapter',18],['verse',19]].map(([k,i])=>'<button aria-pressed="'+(gSearchKind===k)+'" onclick="gSearchFilter(\''+k+'\')">'+a[i]+'</button>').join('')+'</div><div id="gSearchCount" role="status" aria-live="polite"></div><div id="gSearchResults" class="g-result-list"></div>';gDoSearch()}
function gSetSearch(v){gSearchQuery=v;clearTimeout(gSearchTimer);gSearchTimer=setTimeout(()=>{if($('#gSearchResults'))gDoSearch()},150)}
function gSearchFilter(k){gSearchKind=k;gSearchPage();const e=$('#gSearchInput');e?.focus?.()}
function gSearchData(q,kind){
 const bp=bpSearchData(q,kind);if(bpRecord(q)&&(kind==='all'||kind==='verse'))return bp;const mb=mbSearchData(q,kind);if(mbRecord(q)&&(kind==='all'||kind==='verse'))return mb;
 const pinned=gRecord(q);if(pinned&&(kind==='all'||kind==='verse'))return [{kind:'verse',to:pinned.id,title:chapterTitle(pinned.c,pinned.b),meta:gKanda(pinned.b)+' · '+pinned.id,body:pinned.r[lang]||pinned.r.en},...mb];
 const out=mb.concat(bp),a=G(),hit=x=>gNorm(x).includes(q),push=x=>{if(out.length<61)out.push(x)},want=k=>kind==='all'||kind===k;
 if(want('book'))for(let i=0;i<3;i++)if(!q||[L[4+i],books.te[0][4+i],books.en[0][4+i],books.hi[0][4+i],gBookNames[i],(gDesc[lang]||gDesc.en)[i]].some(hit))push({kind:'book',to:'book-'+i,title:L[4+i],meta:i===1?mbPublished():i===2?bpPublished():a[35]});
 if(!q)return out;
 const exact=gRecord(q);if(exact&&want('verse'))push({kind:'verse',to:exact.id,title:chapterTitle(exact.c,exact.b),meta:gKanda(exact.b)+' · '+exact.id,body:exact.r[lang]||exact.r.en});
 if(want('chapter'))for(let b=1;b<=volumes.length;b++)for(let i=1;i<=volume(b).length&&out.length<31;i++)if(gTitleMatch(i,b,q))push({kind:'chapter',to:b+'.'+i+'.'+(b>=5?volume(b)[i-1][0].no:1),title:chapterTitle(i,b),meta:gKanda(b)+' · '+i+' · '+volume(b)[i-1].length+' '+a[19]});
 if(want('chapter'))for(let i=0;i<(bpChapters.size?6:9);i++)if([books[lang][i+1][0],books.en[i+1][0],books.te[i+1][0]].some(hit))push({kind:'chapter',to:String(i),title:books[lang][i+1][0],meta:L[4+Math.floor(i/3)]+' · '+a[8]});
 if(want('verse')&&q.length>=3&&!exact)outer:for(let b=1;b<=volumes.length;b++)for(let c=1;c<=volume(b).length;c++)for(const [v,r] of volume(b)[c-1].entries()){
 if(out.length>=61)break outer;const id=(exactRamayanaRoute(b,c)||(b===1&&c===36))?r.id:b+'.'+c+'.'+(v+1);
 if([id,r.sa,r[lang],r.te,r.en,r.hi].some(hit))push({kind:'verse',to:id,title:chapterTitle(c,b),meta:gKanda(b)+' · '+id,body:r[lang]||r.en})
 }
 return out
}
function gDoSearch(){const a=G(),q=gNorm(gSearchQuery),all=gSearchData(q,gSearchKind),shown=all.slice(0,60);$('#gSearchCount').textContent=q?shown.length+(all.length>60?'+':'')+' '+a[31]+' · '+(all.length>60?a[32]:''):a[6];$('#gSearchResults').innerHTML=shown.map(x=>'<button class="g-result" data-go="'+attr(x.to)+'" onclick="gGo(this.dataset.go)"><span class="g-result-icon" aria-hidden="true">'+icon(x.kind==='verse'?'flower':'book')+'</span><span><strong>'+attr(x.title)+'</strong><small>'+attr(x.meta)+'</small>'+(x.body?'<p>'+attr(x.body.slice(0,180))+(x.body.length>180?'…':'')+'</p>':'')+'</span><span aria-hidden="true">›</span></button>').join('')||'<p class="g-empty">'+a[20]+'</p>'}
function gPassageList(ids,removable){const a=G();const rows=[...new Set(ids.map(canonicalRamayanaRoute))].map(id=>bpRecord(id)||mbRecord(id)||gRecord(id)).filter(Boolean);return rows.length?'<div class="g-saved-list">'+rows.map(x=>bpRecord(x.id)?bpSavedRow(x,removable):mbRecord(x.id)?mbSavedRow(x,removable):(({r,b,c,id})=>'<article class="g-saved-row"><button class="g-result" data-go="'+attr(id)+'" onclick="gGo(this.dataset.go)"><span><strong>'+attr(chapterTitle(c,b))+'</strong><small>'+gKanda(b)+' · '+attr(id)+'</small><p>'+attr((r[lang]||r.en||r.sa).slice(0,140))+'</p></span><span aria-hidden="true">›</span></button>'+(removable?'<button class="g-saved-remove" data-id="'+attr(id)+'" aria-label="'+attr(a[26]+' · '+id)+'" aria-pressed="true" onclick="gToggleVerse(this.dataset.id)">'+icon('mark')+'</button>':'')+'</article>')(x)).join('')+'</div>':'<p class="g-empty">'+a[24]+'</p>'}
function gMyReading(){const a=G(),history=gArray('history-v2'),last=gLast();if(last&&!history.includes(last.id))history.unshift(last.id);$('main').innerHTML='<div class="g-section-title g-page-heading"><h1>'+a[2]+'</h1><p>'+a[33]+'</p></div>'+gResume()+'<div class="g-section-title"><h2>'+a[21]+'</h2></div><div class="g-book-grid">'+([0,1,2].filter(saved).map(gCard).join('')||'<p class="g-empty">'+a[24]+'</p>')+'</div><div class="g-section-title"><h2>'+a[22]+'</h2></div>'+gPassageList(gArray('verse-saves-v2'),true)+'<div class="g-section-title"><h2>'+a[23]+'</h2></div>'+gPassageList(history.slice(0,12),false)}
function gReaderEnhance(){const a=G(),rec=gRecord(location.hash.slice(1)),i=rec?0:Math.floor(n/3),title=rec?gKanda(rec.b):books[lang][n+1][0];if(rec){gRemember(rec.id);save('last-reader-v3','ramayana')}const prefix='<div class="g-reader-crumb g-breadcrumb"><button onclick="gGo(\'library\')">'+a[0]+'</button><span aria-hidden="true">›</span><button onclick="gGo(\'book-'+i+(rec?'-'+rec.b:'')+'\')">'+attr(L[4+i])+'</button><span aria-hidden="true">›</span><span>'+attr(title)+'</span></div>';const article=$('main').innerHTML;$('main').innerHTML=prefix+article;
 const row=$('.reader>.row');const back=row?.querySelector?.('button');if(back){back.onclick=()=>gGo('book-'+i+(rec?'-'+rec.b:''));back.textContent='← '+(rec?a[28]:a[29]);}if(row&&rec){row.querySelector?.('.tools button')?.remove?.();}if(row&&rec)row.insertAdjacentHTML?.('beforeend','<button class="g-verse-save" aria-pressed="'+gSavedVerse(rec.id)+'" data-id="'+rec.id+'" onclick="gToggleVerse(this.dataset.id)">'+icon('mark')+' '+a[gSavedVerse(rec.id)?26:25]+'</button>');
}
function gRender(){
 const a=G();document.documentElement.className=nightMode()?'grantha-night':'';document.documentElement.lang=lang;
 n=/^#[0-8]$/.test(location.hash)?+location.hash.slice(1):null;const verse=verseNo(),hash=location.hash.slice(1),bm=/^book-([0-2])(?:-([1-7]))?$/.exec(hash);
 mine=hash==='saved';L=books[lang][0];document.title='Grantha · '+(mine?a[2]:hash==='search'?a[1]:bm?L[4+Number(bm[1])]:a[0]);
 const active=mine?2:hash==='search'?1:0;
 $('header').innerHTML='<div class="bar g-bar"><button class="brand" onclick="gGo(\'library\')" aria-label="Grantha · '+attr(a[0])+'">'+icon('logo')+'Grantha</button><nav aria-label="'+attr(a[0])+'"><span aria-hidden="true" class="g-nav-indicator" data-slide="'+(gNavPrevious!==null&&gNavPrevious!==active)+'" style="--active-tab:'+active+';--from-tab:'+(gNavPrevious??active)+'"></span>'+[['library','book',0],['search','search',1],['saved','mark',2]].map(([r,k,i])=>'<button class="'+(active===i?'active':'')+'" '+(active===i?'aria-current="page"':'')+' onclick="gGo(\''+r+'\')">'+(k==='search'?'<span class="g-search-icon" aria-hidden="true">⌕</span>':icon(k))+a[i]+'</button>').join('')+'</nav><div class="bar-actions"><button class="g-quick-trigger" aria-label="'+attr(a[14])+'" title="'+attr(a[14])+' (Ctrl/⌘ K)" onclick="gQuickOpen()">⌕</button><label class="lang">'+icon('globe')+L[0]+' ﹀<select aria-label="'+attr(a[30])+'" onchange="switchLanguage(this.value)">'+Object.keys(books).map(k=>'<option value="'+k+'" '+(k===lang?'selected':'')+'>'+attr(books[k][0][0])+'</option>').join('')+'<option value="more">🌐 More languages ↗</option></select></label><button class="theme-switch" onclick="toggleTheme()" title="'+attr(nightMode()?designWords().themeLight:designWords().themeDark)+'" aria-label="'+attr(nightMode()?designWords().themeLight:designWords().themeDark)+'" aria-pressed="'+nightMode()+'">'+(nightMode()?'☀':'☾')+'</button></div></div>';
 gNavPrevious=active;
 if(hash.startsWith('bp.')){bpRender(hash);return}
 if(hash==='book-2'||/^bp-index\.\d+$/.test(hash)){bpBookPage(hash==='book-2'?1:Number(hash.split('.')[1]));return}
 if(hash.startsWith('mb.')){mbRender(hash);return}
 if(hash==='book-1'||/^mb-index\.\d+$/.test(hash)){ $('main').className='g-library';mbBookPage(hash==='book-1'?1:Number(hash.split('.')[1]));return }
 $('main').className=verse||n!=null?'reader-view g-reader-view':'g-library';
 if(verse){firstSarga(verse);gReaderEnhance();return}
 if(n!=null){reader();gReaderEnhance();return}
 if(hash==='search'){gSearchPage();return}if(mine){gMyReading();return}if(bm){gBookPage(+bm[1],+bm[2]);return}gHome()
}

/* Native command palette; interaction references:
 * https://21st.dev/@sarmaasis/components/command-palette (MIT listing)
 * https://dev.21st.dev/@ayushmxxn/components/tubelight-navbar (MIT listing)
 * Independently implemented for the existing static reader. No React/Framer runtime. */
let gNavPrevious=null;
let gQuickIndex=0,gQuickRows=[],gQuickOrigin=null,gQuickTimer;
const gQuickCloseLabels={te:'మూసివేయండి',en:'Close',hi:'बंद करें',ta:'மூடு',kn:'ಮುಚ್ಚಿ',ml:'അടയ്ക്കുക',bn:'বন্ধ করুন',mr:'बंद करा'};
function gQuickMatches(value){
 const a=G(),q=gNorm(value);
 if(!q){
  const recentBP=bpRecent(),recentMB=mbRecent(),recent=gLast(),rows=recentBP?[{kind:'verse',title:a[5],meta:bpT().book+' · '+recentBP.id,to:recentBP.id}]:recentMB?[{kind:'verse',title:a[5],meta:mbParva(recentMB.p)+' · '+recentMB.id,to:recentMB.id}]:recent?[{kind:'verse',title:a[5],meta:gKanda(recent.b)+' · '+recent.id,to:recent.id}]:[];
  return rows.concat(gSearchData('','book'),[{kind:'navigation',title:a[2],meta:'',to:'saved'}]);
 }
 return gSearchData(q,'all').slice(0,9);
}
function gQuickRender(){
 const field=$('#gQuickInput'),list=$('#gQuickList');if(!field||!list)return;
 gQuickRows=gQuickMatches(field.value);gQuickIndex=0;
 list.innerHTML=gQuickRows.map((row,i)=>'<div role="option" id="gQuickRow'+i+'" aria-selected="'+(i===0)+'" class="g-quick-option" data-index="'+i+'" onpointermove="gQuickHighlight('+i+')" onclick="gQuickChoose('+i+')"><span class="g-result-icon" aria-hidden="true">'+icon(row.kind==='verse'?'flower':row.kind==='navigation'?'mark':'book')+'</span><span><strong>'+attr(row.title)+'</strong>'+(row.meta?'<small>'+attr(row.meta)+'</small>':'')+'</span><span aria-hidden="true">›</span></div>').join('')||'<p class="g-empty" role="status">'+G()[20]+'</p>';
 if(gQuickRows.length)field.setAttribute('aria-activedescendant','gQuickRow0');else field.removeAttribute('aria-activedescendant');
}
function gQuickHighlight(i,scroll=false){
 if(!gQuickRows.length)return;gQuickIndex=Math.min(gQuickRows.length-1,Math.max(0,i));const field=$('#gQuickInput');
 document.querySelectorAll('#gQuickList [role=option]').forEach((el,j)=>el.setAttribute('aria-selected',String(j===gQuickIndex)));
 field?.setAttribute('aria-activedescendant','gQuickRow'+gQuickIndex);
 if(scroll)$('#gQuickRow'+gQuickIndex)?.scrollIntoView({block:'nearest'});
}
function gQuickChoose(i){
 const row=gQuickRows[i];if(!row)return;gQuickClose(false);gGo(row.to);
}
function gQuickFull(){
 const value=$('#gQuickInput')?.value||'';gSearchQuery=value;gSearchKind='all';gQuickClose(false);gGo('search');setTimeout(()=>$('#gSearchInput')?.focus(),40);
}
function gQuickKey(e){
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();gQuickClose();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End'){
  if(!gQuickRows.length)return;
  if(e.key==='Home'||e.key==='End')return; // preserve normal input editing
  e.preventDefault();gQuickHighlight(gQuickIndex+(e.key==='ArrowDown'?1:-1),true);
 }else if(e.key==='Enter'){e.preventDefault();clearTimeout(gQuickTimer);const field=$('#gQuickInput');if(field&&field.value!==gQuickLastValue){gQuickRender();gQuickLastValue=field.value;}if(gQuickRows.length)gQuickChoose(gQuickIndex);else gQuickFull()}
}
let gQuickLastValue='';
function gQuickInput(v){clearTimeout(gQuickTimer);gQuickTimer=setTimeout(()=>{gQuickRender();gQuickLastValue=v},110)}
function gQuickClose(restore=true){
 clearTimeout(gQuickTimer);const d=$('#gQuickDialog');if(d?.open)d.close();if(restore)gQuickOrigin?.focus?.();gQuickOrigin=null;
}
function gQuickOpen(){
 if($('dialog')?.open)return;
 const a=G(),close=gQuickCloseLabels[lang]||'Close';let d=$('#gQuickDialog');
 if(!d){d=document.createElement('dialog');d.id='gQuickDialog';d.className='g-quick-dialog';d.setAttribute('aria-labelledby','gQuickTitle');document.body.appendChild(d);d.addEventListener('cancel',e=>{e.preventDefault();gQuickClose()});d.addEventListener('click',e=>{if(e.target===d)gQuickClose()})}
 if(d.open)return;
 gQuickOrigin=document.activeElement;
 d.innerHTML='<div class="g-quick-head"><h2 id="gQuickTitle">'+a[14]+'</h2><button class="g-quick-close" aria-label="'+attr(close)+'" onclick="gQuickClose()">×</button></div><label class="g-searchbox g-quick-input"><span aria-hidden="true">⌕</span><input id="gQuickInput" type="search" role="combobox" aria-label="'+attr(a[15])+'" aria-autocomplete="list" aria-expanded="true" aria-controls="gQuickList" placeholder="'+attr(a[16])+'" autocomplete="off" oninput="gQuickInput(this.value)" onkeydown="gQuickKey(event)"></label><div id="gQuickList" class="g-quick-list" role="listbox" aria-label="'+attr(a[15])+'"></div><div class="g-quick-footer"><span aria-hidden="true"><kbd>↑</kbd> <kbd>↓</kbd> &nbsp; <kbd>↵</kbd> &nbsp; <kbd>Esc</kbd></span><button onclick="gQuickFull()">'+a[1]+' →</button></div>';
 d.showModal();gQuickLastValue='';gQuickRender();$('#gQuickInput').focus();
}
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();if($('#gQuickDialog')?.open)gQuickClose();else gQuickOpen()}});

function render(){if(!books[lang])lang='te';gRender()}
window.onhashchange=()=>{render();scrollTo(0,0)};render()
