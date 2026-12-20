/* Grantha Mahabharata reader. Source dataset is separate from original Ramayana routes. */
const mbChapters=new Map(),mbAllRows=[],mbByRoute=new Map();
const mbParvas={
 te:['ఆదిపర్వం','సభాపర్వం','వనపర్వం','విరాటపర్వం','ఉద్యోగపర్వం','భీష్మపర్వం','ద్రోణపర్వం','కర్ణపర్వం','శల్యపర్వం','సౌప్తికపర్వం','స్త్రీపర్వం','శాంతిపర్వం','అనుశాసనపర్వం','అశ్వమేధికపర్వం','ఆశ్రమవాసికపర్వం','మౌసలపర్వం','మహాప్రస్థానికపర్వం','స్వర్గారోహణపర్వం'],
 en:['Adi Parva','Sabha Parva','Vana Parva','Virata Parva','Udyoga Parva','Bhishma Parva','Drona Parva','Karna Parva','Shalya Parva','Sauptika Parva','Stri Parva','Shanti Parva','Anushasana Parva','Ashvamedhika Parva','Ashramavasika Parva','Mausala Parva','Mahaprasthanika Parva','Svargarohana Parva'],
 hi:['आदिपर्व','सभापर्व','वनपर्व','विराटपर्व','उद्योगपर्व','भीष्मपर्व','द्रोणपर्व','कर्णपर्व','शल्यपर्व','सौप्तिकपर्व','स्त्रीपर्व','शान्तिपर्व','अनुशासनपर्व','आश्वमेधिकपर्व','आश्रमवासिकपर्व','मौसलपर्व','महाप्रस्थानिकपर्व','स्वर्गारोहणपर्व']
};
const mbStrings={
 te:{parva:'పర్వాలు',chapter:'అధ్యాయం',chapters:'అధ్యాయాలు',passages:'పాఠస్థానాలు',invocation:'మంగళాచరణం',speaker:'వక్త పరిచయం',source:'మూలపాఠం, పాఠభేదాలు',draft:'మూలాధారిత అధ్యయన భావార్థం · పండిత సమీక్ష మిగిలింది',notReady:'ఇంకా సిద్ధం కాలేదు',progress:'ప్రచురించిన అధ్యాయాలు మాత్రమే; సంపూర్ణ మహాభారతం ఇంకా నిర్మాణంలో ఉంది.',gap:'మూల సంచికలో ఈ సంఖ్యకు ప్రత్యేక పాఠం లేదు. ఇతర సంఖ్యలు మార్చలేదు.',fallback:'ఎంచుకున్న భాషలో సమీక్షించిన భావార్థం లేదు. ప్రస్తుతం ఆంగ్ల భావార్థం చూపుతున్నాం.',prev:'ముందు పాఠం',next:'తర్వాతి పాఠం',end:'అందుబాటులో ఉన్న పాఠం ముగిసింది',alt:'పోలిక పాఠం · సంస్కృత వికీసోర్స్',notes:'పాఠ గమనికలు',closing:'అధ్యాయాంతం · శ్లోక గణనలో లేదు',art:'సంబంధిత ఘట్టచిత్రం',rights:'మూల సంస్కృత పాఠం SARIT డిజిటల్ సంచిక నుంచి. భావార్థాలు స్వతంత్ర AI సహాయక అధ్యయన ముసాయిదాలు; ఉమ్మడి ఘట్టచిత్రాలు AI సృష్టితం.',speakerOnly:'ఇది వక్త సూచన మాత్రమే; శ్లోకం కాదు.'},
 en:{parva:'Parvas',chapter:'Chapter',chapters:'Chapters',passages:'Text positions',invocation:'Invocation',speaker:'Speaker heading',source:'Source and textual variants',draft:'Source-based study meaning · expert review pending',notReady:'Not yet available',progress:'Only published chapters are shown; the complete Mahabharata is still in preparation.',gap:'No separate text is attested for this number in the primary digital witness. Other numbers are unchanged.',fallback:'A reviewed meaning in the selected language is not available. Showing English for now.',prev:'Previous passage',next:'Next passage',end:'End of available text',alt:'Comparison witness · Sanskrit Wikisource',notes:'Textual notes',closing:'Chapter colophon · not counted as a verse',art:'Related scene illustration',rights:'Sanskrit from the SARIT digital edition. Meanings are original AI-assisted study drafts; shared scene illustrations are AI-generated.',speakerOnly:'Speaker heading only, not a verse.'},
 hi:{parva:'पर्व',chapter:'अध्याय',chapters:'अध्याय',passages:'पाठस्थान',invocation:'मंगलाचरण',speaker:'वक्ता परिचय',source:'मूल पाठ और पाठभेद',draft:'मूलाधारित अध्ययन भावार्थ · विशेषज्ञ समीक्षा शेष',notReady:'अभी उपलब्ध नहीं',progress:'केवल प्रकाशित अध्याय दिखाए गए हैं; सम्पूर्ण महाभारत अभी तैयार हो रहा है।',gap:'मुख्य डिजिटल पाठ में इस संख्या का अलग पाठ नहीं है। अन्य संख्याएँ अपरिवर्तित हैं।',fallback:'चुनी हुई भाषा में समीक्षित भावार्थ उपलब्ध नहीं है। अभी अंग्रेज़ी भावार्थ दिखाया गया है।',prev:'पिछला पाठ',next:'अगला पाठ',end:'उपलब्ध पाठ समाप्त',alt:'तुलना पाठ · संस्कृत विकिस्रोत',notes:'पाठ सम्बन्धी टिप्पणी',closing:'अध्यायान्त · श्लोक गणना से अलग',art:'सम्बन्धित प्रसंग चित्र',rights:'संस्कृत पाठ SARIT डिजिटल संस्करण से है। भावार्थ स्वतंत्र AI-सहायित अध्ययन मसौदे हैं; साझा प्रसंग चित्र AI से निर्मित हैं।',speakerOnly:'यह केवल वक्ता का परिचय है, श्लोक नहीं।'}
};
const mbT=()=>mbStrings[lang]||mbStrings.en;
const mbParva=p=>(mbParvas[lang]||mbParvas.en)[p-1];
const mbTitle=m=>m[lang+'Title']||m.enTitle;
const mbChapterKey=(p,c)=>p+'.'+c;
function mbRegister(m,rows){
 const p=Number(m.parva),c=Number(m.chapter),key=mbChapterKey(p,c);
 if(!Number.isInteger(p)||p<1||p>18||!Number.isInteger(c)||c<1||mbChapters.has(key)||!rows.length)throw Error('Invalid MB chapter '+key);
 if(c>1&&!mbChapters.has(mbChapterKey(p,c-1)))throw Error('Non-contiguous MB chapter '+key);
 let pos=-1,supp=0;const pending=[],seen=new Set();
 const hasSupplement=p===1&&c===64;
 for(const r of rows){
  const route='mb.'+key+'.'+r.printedPosition;
  const isSupplement=r.supplementId==='64a';
  if(isSupplement){
   const expected='64a.'+(supp+1);
   if(!hasSupplement||pos!==132||supp>=88||r.printedPosition!==expected||r.id!=='adi-1-64a-'+(supp+1)||r.originalContainer!=='adi-1-64-132')throw Error('Invalid supplement '+route);
   supp++;
  }else{
   const n=Number(r.printedPosition);
   if(r.supplementId||!Number.isInteger(n)||n<=pos||(hasSupplement&&pos===132&&supp!==88))throw Error('Invalid MB position '+route);
   pos=n;
  }
  if(mbByRoute.has(route)||seen.has(route)||(!r.sa&&r.kind!=='speaker'&&!(p===2&&c===96&&Number(r.printedPosition)>=25&&Number(r.printedPosition)<=29&&r.kind==='lacuna'&&r.alt?.sa))||!r.te||!r.en||!r.hi||!r.art||!Number.isInteger(r.art.tile)||r.art.tile<0||r.art.tile>15)throw Error('Invalid MB row '+route);
  seen.add(route);pending.push({id:route,r,m,p,c,index:mbAllRows.length+pending.length});
 }
 if(hasSupplement&&(supp!==88||pos!==169||rows.length!==258||m.supplementCount!==88||m.basePositive!==169))throw Error('Incomplete Adi 64/64a');
 for(const item of pending){mbByRoute.set(item.id,item);mbAllRows.push(item)}
 mbChapters.set(key,{m,rows});
}
function mbRecord(id){return mbByRoute.get(String(id))||null}
function mbLast(){return mbRecord(get('mb-last-id'))}
function mbRecent(){return get('last-reader-v3')==='mb'?mbLast():null}
function mbPublished(){return mbChapters.size+' '+mbT().chapters+' · '+mbAllRows.length.toLocaleString('en-US')+' '+mbT().passages}
function mbLabel(r){return r.supplementId==='64a'?((lang==='te'?'అనుబంధం':lang==='hi'?'परिशिष्ट':'Supplement')+' '+r.printedPosition):r.kind==='speaker'?mbT().speaker:r.kind==='invocation'?mbT().invocation:r.printedPosition}
function mbStart(p=1,c=1){return mbAllRows.find(x=>x.p===p&&x.c===c)?.id}
function mbResume(){const rec=mbLast();gGo(rec?.id||mbAllRows[0]?.id||'book-1')}
function mbMove(dir){const x=mbRecord(location.hash.slice(1));if(!x)return;const y=mbAllRows[x.index+dir];if(y)gGo(y.id);else if(dir>0)gGo('mb-index.'+x.p)}
function mbBookPage(p=1){
 const a=G(),t=mbT(),last=mbLast();p=Number.isInteger(p)&&p>=1&&p<=18?p:1;
 const chapters=[...mbChapters.values()].filter(x=>x.m.parva===p);
 $('main').innerHTML='<div class="g-breadcrumb"><button onclick="gGo(\'library\')">'+a[0]+'</button><span aria-hidden="true">›</span><span>'+attr(L[5])+'</span></div><section class="g-book-banner">'+gArt(1)+'<div><p class="g-book-sa" lang="sa">महाभारतम्</p><h1>'+attr(L[5])+'</h1><p>'+attr((gDesc[lang]||gDesc.en)[1])+'</p><span class="g-status active-status"><span aria-hidden="true"></span>'+attr(mbPublished())+'</span><p>'+attr(t.progress)+'</p><div class="g-button-row"><button class="g-primary" onclick="mbResume()">'+a[last?5:13]+' →</button>'+(last?'<button class="g-secondary" onclick="gGo(\''+mbAllRows[0].id+'\')">'+a[13]+'</button>':'')+'</div></div><button class="g-save-book" aria-label="'+attr(a[21]+' · '+L[5])+'" aria-pressed="'+saved(1)+'" onclick="toggle(1)">'+icon('mark')+'</button></section><div class="g-toc-layout"><aside class="g-toc-kandas"><h2>'+t.parva+'</h2>'+Array.from({length:18},(_,j)=>{const i=j+1,num=[...mbChapters.values()].filter(x=>x.m.parva===i).length;return '<button class="g-kanda '+(p===i?'g-selected':'')+'" '+(num?'onclick="gGo(\'mb-index.'+i+'\')"':'disabled')+'><span class="g-kanda-num" aria-hidden="true">'+String(i).padStart(2,'0')+'</span><span><strong>'+attr(mbParva(i))+'</strong><small>'+(num?num+' '+t.chapters:t.notReady)+'</small></span>'+(num?'<span class="g-kanda-arrow" aria-hidden="true">›</span>':'')+'</button>'}).join('')+'</aside><section class="g-sargas"><div class="g-section-title"><h2>'+attr(mbParva(p))+'</h2><p>'+chapters.length+' '+t.chapters+'</p></div><div class="g-chapter-list">'+chapters.map(({m,rows})=>'<button class="g-chapter" onclick="gGo(\''+mbStart(p,m.chapter)+'\')"><span class="g-chapter-num">'+m.chapter+'</span><span><strong>'+attr(mbTitle(m))+'</strong><small>'+rows.length+' '+t.passages+(m.supplementCount?' · '+attr((lang==='te'?'అనుబంధం':lang==='hi'?'परिशिष्ट':'Supplement')+' '+m.supplementCount):'')+'</small></span><span aria-hidden="true">›</span></button>').join('')+(!chapters.length?'<p class="g-empty">'+t.notReady+'</p>':'')+'</div></section></div>';
}
function mbSourceURL(m){
 const exactBlob='62566f01b7f014f733b85ff87760d1e6a57ee83c', pinnedCommit='1eac9ee0b055c8d11147edac4a75c76008ccc363';
 const old='https://github.com/sarit/SARIT-corpus/blob/';
 if(m.sourceBlob===exactBlob && typeof m.source==='string'){
  for(const ref of ['master',exactBlob]){const prefix=old+ref+'/mahabharata-devanagari.xml';if(m.source===prefix||m.source.startsWith(prefix+'#'))return old+pinnedCommit+'/mahabharata-devanagari.xml'+m.source.slice(prefix.length);}
 }
 return m.source;
}
function mbSource(m,r){
 const t=mbT(),alt=r.alt,notes=Array.isArray(r.notes)?r.notes.join(' · '):String(r.notes||'');
 return '<details class="mb-source" open><summary>'+t.source+'</summary><p><strong>SARIT · '+attr(r.id)+'</strong> · <a href="'+attr(mbSourceURL(m))+'" target="_blank" rel="noopener">Source XML</a> · <a href="'+attr(m.licenseUrl)+'" target="_blank" rel="noopener">'+attr(m.license)+'</a></p><p>'+attr(t.rights)+'</p><p lang="en">'+attr(m.attribution)+'</p><p lang="en">Source blob: '+attr(m.sourceBlob)+'; '+attr(m.sourceBounds||'')+'. Original display extracted from TEI; line/group markup and whitespace adapted. SARIT-derived Sanskrit redistributed under CC BY-SA 3.0; independent new study meanings and artwork distinct.</p>'+(m.notes?'<p>'+attr(m.notes[lang]||m.notes.en)+'</p>':'')+(notes?'<p><strong>'+t.notes+': </strong>'+attr(notes)+'</p>':'')+(alt?'<details class="compare"><summary>'+t.alt+'</summary><p lang="sa" class="mb-sa">'+attr(alt.sa||'')+'</p><p>'+attr(alt.state||'')+' · <a href="'+attr(m.alternate.url)+'" target="_blank" rel="noopener">Wikisource revision</a> · <a href="'+attr(m.alternate.licenseUrl)+'" target="_blank" rel="noopener">'+attr(m.alternate.license)+'</a></p><p lang="en">Sanskrit Wikisource contributors; comparison transcription indexed by printed markers, not independent manuscript lineage.</p></details>':'')+'</details>';
}
function mbRender(id){
 const x=mbRecord(id),a=G(),t=mbT();
 $('main').className='reader-view g-reader-view';
 if(!x){
  const match=/^mb\.(\d+)\.(\d+)\.(\d+)$/.exec(id),chapter=match&&mbChapters.get(mbChapterKey(+match[1],+match[2]));
  const prev=match&&chapter?.rows.filter(r=>+r.printedPosition<+match[3]).at(-1),next=match&&chapter?.rows.find(r=>+r.printedPosition>+match[3]);
  $('main').innerHTML='<article class="reader mb-missing"><h2>'+attr(L[5])+'</h2><p>'+attr(chapter?t.gap:t.notReady)+'</p><p>'+attr(id)+'</p><div class="g-button-row">'+(prev?'<button class="g-secondary" onclick="gGo(\'mb.'+match[1]+'.'+match[2]+'.'+prev.printedPosition+'\')">← '+prev.printedPosition+'</button>':'')+(next?'<button class="g-secondary" onclick="gGo(\'mb.'+match[1]+'.'+match[2]+'.'+next.printedPosition+'\')">'+next.printedPosition+' →</button>':'')+'<button class="g-primary" onclick="gGo(\'book-1\')">'+a[28]+'</button></div></article>';return
 }
 const {r,m,p,c,index}=x,rows=mbChapters.get(mbChapterKey(p,c)).rows,i=rows.findIndex(z=>z.id===r.id),art=r.art;
 save('mb-last-id',x.id);save('last-reader-v3','mb');const history=gArray('history-v2').filter(y=>y!==x.id);save('history-v2',JSON.stringify([x.id,...history].slice(0,24)));
 document.title=L[5]+' · '+x.id;
 const titles=[...mbChapters.values()].filter(y=>y.m.parva===p),meaning=r[lang]||r.en,ml=r[lang]?lang:'en',str=Array.isArray(r.speakerLines)?r.speakerLines.map(z=>typeof z==='string'?z:(z.text||z.sa||String(z))).join('\n'):'';
 const ordered=(r.lines||[]).map(z=>z.speaker?'<span class="mb-speaker" lang="sa">'+attr(z.text)+'</span>':'<span>'+attr(z.text)+'</span>').join('\n');const sourceBlock=r.kind==='lacuna'?'<p class="note mb-primary-lacuna">'+attr(lang==='te'?'మూల SARIT పాఠం ఈ సంఖ్య వద్ద ఖాళీగా ఉంది.':lang==='hi'?'इस संख्या का मूल SARIT पाठ रिक्त है।':'The primary SARIT text is blank at this numbered position.')+'</p><p class="note">'+attr(t.alt)+'</p><blockquote class="mb-sa" lang="sa">'+attr(r.alt.sa)+'</blockquote><a href="'+attr(m.alternate.url)+'" target="_blank" rel="noopener">'+attr(t.alt)+'</a>':ordered?'<blockquote class="mb-sa">'+ordered+'</blockquote>':(str?'<p class="mb-speaker" lang="sa">'+attr(str)+'</p>':'')+(r.sa?'<blockquote class="mb-sa">'+attr(r.sa)+'</blockquote>':'');
 const prev=mbAllRows[index-1],next=mbAllRows[index+1],cap=art[lang+'Caption']||art.enCaption||t.art,cl= m.colophon&&i===rows.length-1?'<details class="mb-colophon" open><summary>'+t.closing+'</summary><p lang="sa" class="mb-sa">'+attr(m.colophon)+'</p></details>':'';
 $('main').innerHTML='<div class="g-reader-crumb g-breadcrumb"><button onclick="gGo(\'library\')">'+a[0]+'</button><span aria-hidden="true">›</span><button onclick="gGo(\'book-1\')">'+attr(L[5])+'</button><span aria-hidden="true">›</span><button onclick="gGo(\'mb-index.'+p+'\')">'+attr(mbParva(p))+'</button></div><article class="reader first mb-reader"><div class="row"><button onclick="gGo(\'mb-index.'+p+'\')">← '+a[28]+'</button><div class="tools"><button onclick="resize(-2)">A−</button><button onclick="resize(2)">A+</button><button onclick="mbTranslationDialog()">'+icon('globe')+' ↗</button></div><button class="g-verse-save" aria-pressed="'+gSavedVerse(id)+'" data-id="'+id+'" onclick="gToggleVerse(this.dataset.id)">'+icon('mark')+' '+a[gSavedVerse(id)?26:25]+'</button></div><div class="spread"><section class="left"><div class="scene plate p'+art.atlasNo+'" role="img" aria-label="'+attr(t.art+' · '+cap)+'" style="background-position:'+(art.tile%4*100/3)+'% '+(Math.floor(art.tile/4)*100/3)+'%"></div><div class="orn">'+icon('flower')+'</div><strong>'+attr(cap)+'</strong><small>'+attr(L[5]+' · '+mbParva(p)+' · '+t.chapter+' '+c)+'</small></section><section class="right"><div class="row"><select aria-label="'+attr(t.chapter)+'" onchange="gGo(this.value)">'+titles.map(y=>'<option value="'+mbStart(p,y.m.chapter)+'" '+(y.m.chapter===c?'selected':'')+'>'+y.m.chapter+' · '+attr(mbTitle(y.m))+'</option>').join('')+'</select><select aria-label="'+attr(t.passages)+'" onchange="gGo(this.value)">'+rows.map(z=>'<option value="mb.'+p+'.'+c+'.'+z.printedPosition+'" '+(z.id===r.id?'selected':'')+'>'+attr(mbLabel(z))+'</option>').join('')+'</select></div><progress max="'+rows.length+'" value="'+(i+1)+'"></progress><h2>'+attr(mbTitle(m))+'</h2><div class="reading" style="font-size:'+size+'px"><figure lang="sa"><div class="orn">संस्कृतम्</div>'+sourceBlock+'<figcaption>'+attr(r.id+' · '+mbLabel(r))+'</figcaption></figure><h3>'+attr(meanings[lang][0])+'</h3><small class="note">'+attr(t.draft)+'</small>'+(r.kind==='speaker'?'<p>'+attr(t.speakerOnly)+'</p>':'')+(!r[lang]?'<p class="note mb-fallback">'+attr(t.fallback)+' <a href="https://translate.google.com/?sl=en&tl='+encodeURIComponent(lang)+'&op=translate&text='+encodeURIComponent(r.en)+'" target="_blank" rel="noopener">Google Translate ↗</a></p>':'')+'<p lang="'+ml+'">'+attr(meaning)+'</p>'+(lang!=='en'&&r[lang]?'<details class="compare"><summary>'+attr((wording[lang]||wording.en)[4])+'</summary><p lang="en">'+attr(r.en)+'</p></details>':'')+'</div>'+cl+'<div class="orn">✦</div><div class="bottom"><button '+(prev?'onclick="mbMove(-1)"':'disabled')+'>← '+attr(prev?t.prev:a[28])+'</button><small>'+(i+1)+' / '+rows.length+'</small><button onclick="mbMove(1)">'+attr(next?t.next:a[28])+' →</button></div>'+(!next?'<p class="note">'+t.end+'</p>':'')+'</section></div>'+mbSource(m,r)+'</article>';
}
function mbTranslationDialog(){
 const x=mbRecord(location.hash.slice(1));if(!x)return;const d=$('dialog');d.innerHTML='<div class="row"><strong>Google Translate</strong><button onclick="this.closest(\'dialog\').close()">✕</button></div><label>Language <select id="mbTarget">'+['te','hi','ta','kn','ml','bn','mr','es','fr','de','zh-CN','ja','ko','ar','ur','gu','pa','ne','ru'].map(z=>'<option value="'+z+'">'+attr(new Intl.DisplayNames(['en'],{type:'language'}).of(z))+'</option>').join('')+'</select></label><a id="mbTranslateOut" target="_blank" rel="noopener">Google Translate ↗</a><p>External machine translation · not reviewed</p>';d.onchange=()=>{$('#mbTranslateOut').href='https://translate.google.com/?sl=en&tl='+encodeURIComponent($('#mbTarget').value)+'&op=translate&text='+encodeURIComponent(x.r.en)};d.onchange();d.showModal()
}
function mbSearchData(q,kind){
 const a=G(),t=mbT(),want=k=>kind==='all'||kind===k,out=[],hit=x=>gNorm(x).includes(q);
 const x=mbRecord(q);if(x&&want('verse'))return [{kind:'verse',to:x.id,title:mbTitle(x.m),meta:mbParva(x.p)+' · '+x.id,body:x.r[lang]||x.r.en}];
 if(!q)return out;
 if(want('chapter'))for(const {m} of mbChapters.values())if([mbTitle(m),m.enTitle,m.teTitle,mbParva(m.parva),'mb.'+m.parva+'.'+m.chapter].some(hit))out.push({kind:'chapter',to:mbStart(m.parva,m.chapter),title:mbTitle(m),meta:mbParva(m.parva)+' · '+t.chapter+' '+m.chapter});
 if(want('verse')&&q.length>=3)for(const x of mbAllRows){if(out.length>=25)break;if([x.id,x.r.id,x.r.sa,x.r.te,x.r.en,x.r.hi].some(hit))out.push({kind:'verse',to:x.id,title:mbTitle(x.m),meta:mbParva(x.p)+' · '+x.id,body:x.r[lang]||x.r.en})}
 return out;
}
function mbSavedRow(x,removable){const a=G();return '<article class="g-saved-row"><button class="g-result" data-go="'+attr(x.id)+'" onclick="gGo(this.dataset.go)"><span><strong>'+attr(mbTitle(x.m))+'</strong><small>'+attr(mbParva(x.p)+' · '+x.id)+'</small><p>'+attr((x.r[lang]||x.r.en).slice(0,140))+'</p></span><span aria-hidden="true">›</span></button>'+(removable?'<button class="g-saved-remove" data-id="'+attr(x.id)+'" aria-label="'+attr(a[26]+' · '+x.id)+'" aria-pressed="true" onclick="gToggleVerse(this.dataset.id)">'+icon('mark')+'</button>':'')+'</article>'}
function mbResumeCard(){const a=G(),x=mbRecent();return x?'<section class="g-resume"><div><small>'+a[39]+'</small><h2>'+attr(L[5]+' · '+mbTitle(x.m))+'</h2><p>'+attr(mbParva(x.p)+' · '+x.id)+'</p></div><button class="g-primary" onclick="mbResume()">'+a[5]+' →</button></section>':''}
window.addEventListener('keydown',e=>{if(!mbRecord(location.hash.slice(1))||$('dialog')?.open||$('#gQuickDialog')?.open||['SELECT','INPUT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();mbMove(e.key==='ArrowRight'?1:-1)}});
