/* Bhagavata reader; selected pinned primary edition and source-derived study meanings. */
const bpExpected=[19,10,33,31,26,19,15,24,24,90,31,13];
const bpChapters=new Map(),bpAllRows=[],bpByRoute=new Map();
const bpT=()=>({
 te:{book:'శ్రీమద్భాగవతం',sk:'స్కంధం',ch:'అధ్యాయం',chs:'అధ్యాయాలు',verse:'శ్లోకం',source:'మూల సంస్కృతం, పాఠభేదాలు',study:'మూలాధార అధ్యయన భావార్థం · పండిత సమీక్ష మిగిలింది',fallback:'ఎంచుకున్న భాషలో భావార్థం ఇంకా లేదు. ప్రస్తుతం ఆంగ్లం చూపుతున్నాం.',notReady:'ఇంకా సిద్ధం కాలేదు',prev:'మునుపటి శ్లోకం',next:'తదుపరి శ్లోకం',end:'అందుబాటులో ఉన్న పాఠం ముగింపు',colophon:'అధ్యాయ ముగింపు · శ్లోక లెక్కలో లేదు',art:'సంబంధిత ఘట్టచిత్రం'},
 hi:{book:'श्रीमद्भागवत',sk:'स्कन्ध',ch:'अध्याय',chs:'अध्याय',verse:'श्लोक',source:'मूल संस्कृत और पाठभेद',study:'मूलाधारित अध्ययन अर्थ · विशेषज्ञ समीक्षा शेष',fallback:'चुनी भाषा में अर्थ उपलब्ध नहीं; अभी अंग्रेज़ी दिखाई जा रही है।',notReady:'अभी उपलब्ध नहीं',prev:'पिछला श्लोक',next:'अगला श्लोक',end:'उपलब्ध पाठ का अंत',colophon:'अध्याय समाप्ति · श्लोक संख्या में नहीं',art:'संबंधित दृश्य'},
 en:{book:'Srimad Bhagavata',sk:'Skandha',ch:'Chapter',chs:'Chapters',verse:'Verse',source:'Sanskrit source and textual variants',study:'Source-based study meaning · specialist review pending',fallback:'No meaning in the selected language yet. Showing English for now.',notReady:'Not yet available',prev:'Previous verse',next:'Next verse',end:'End of available text',colophon:'Chapter colophon · not counted as a verse',art:'Related scene illustration'}
}[lang]||{book:'Srimad Bhagavata',sk:'Skandha',ch:'Chapter',chs:'Chapters',verse:'Verse',source:'Sanskrit source and textual variants',study:'Source-based study meaning · specialist review pending',fallback:'No meaning in the selected language yet. Showing English for now.',notReady:'Not yet available',prev:'Previous verse',next:'Next verse',end:'End of available text',colophon:'Chapter colophon · not counted as a verse',art:'Related scene illustration'});
function bpWitnessLabel(r){
 const v=r.rawMarker===null?null:r.rawMarker??r.printedWitnessMarker;
 if(v&&/^[०-९0-9]+$/.test(String(v))){
  const key=r.id.split('.').slice(1,3).join('.');
  const chapter=bpChapters.get(key);
  const markerDigits=String(v).replace(/[०-९]/g,x=>String('०१२३४५६७८९'.indexOf(x)));
  const newAnomaly=(key.startsWith('4.')&&Number(key.split('.')[1])>=21||key.startsWith('5.')&&Number(key.split('.')[1])>=24||key.startsWith('6.'))&&(Number(markerDigits)!==Number(r.printedPosition)||chapter?.rows.filter(row=>row.rawMarker===v).length>1);
  const dup=(r.id==='bp.4.6.2'||r.id==='bp.4.6.26'||r.id==='bp.4.14.13'||r.id==='bp.4.14.14'||newAnomaly);
  const position={te:'క్రమస్థానం ',hi:'क्रम ',en:'position '}[lang]||'position ';
  return String(v)+(dup?' · '+position+r.printedPosition:'');
 }
 const label={te:'మూలంలో సంఖ్య లేదు; క్రమస్థానం ',en:'Unnumbered in primary; position ',hi:'मूल में संख्या नहीं; क्रम '}[lang]||'Unnumbered in primary; position ';
 return r.rawMarker===null||/unnumbered/i.test(String(v))?label+r.printedPosition:/^[०-९0-9]+\.[०-९0-9]+\.[०-९0-9]+$/.test(String(v))?String(v)+' · '+({te:'క్రమస్థానం ',hi:'क्रम ',en:'position '}[lang]||'position ')+r.printedPosition:String(v||r.printedPosition);
}
function bpTitle(m){return m[lang+'Title']||m.enTitle||bpT().ch+' '+m.chapter}
function bpRegister(m,rows){
 const s=Number(m.skandha),c=Number(m.chapter),key=s+'.'+c,prior=Array.from(bpChapters.values()).at(-1);
 if(!Number.isInteger(s)||s<1||s>12||!Number.isInteger(c)||c<1||c>bpExpected[s-1]||bpChapters.has(key)||!rows.length||rows.length!==m.count)throw Error('Invalid BP chapter '+key);
 if((!prior&&(s!==1||c!==1))||(prior&&(s===prior.m.skandha?c!==prior.m.chapter+1:s!==prior.m.skandha+1||c!==1||prior.m.chapter!==bpExpected[prior.m.skandha-1])))throw Error('Out-of-order BP chapter '+key);
 const pending=[];
 for(let i=0;i<rows.length;i++){
  const r=rows[i],pos=String(r.printedPosition),id='bp.'+key+'.'+pos;
  if(!/^\d+$/.test(pos)||r.id!==id||bpByRoute.has(id)||pending.some(x=>x.id===id)||!r.sa||!r.te||!r.en||!r.hi||!r.art||!Number.isInteger(r.art.atlasNo)||!Number.isInteger(r.art.tile)||r.art.tile<0||r.art.tile>15)throw Error('Invalid BP route '+id);
  if(i&&Number(pos)<=Number(rows[i-1].printedPosition))throw Error('Nonascending canonical positions '+id);
  pending.push({id,r,m,s,c,index:bpAllRows.length+i});
 }
 for(const x of pending){bpByRoute.set(x.id,x);bpAllRows.push(x)}
 bpChapters.set(key,{m,rows});
}
const bpRecord=id=>bpByRoute.get(String(id))||null;
const bpLast=()=>bpRecord(get('bp-last-id'));
const bpRecent=()=>get('last-reader-v3')==='bp'?bpLast():null;
const bpPublished=()=>bpChapters.size+' / 335 '+bpT().chs+' · '+bpAllRows.length.toLocaleString('en-US')+' '+({te:'పాఠభాగాలు',hi:'पाठ-समूह',en:'text groups'}[lang]||'text groups');
function bpResume(){gGo(bpLast()?.id||bpAllRows[0]?.id||'book-2')}
function bpMove(dir){const x=bpRecord(location.hash.slice(1));if(!x)return;const y=bpAllRows[x.index+dir];if(y)gGo(y.id);else if(dir>0)gGo('bp-index.'+x.s)}
function bpBookPage(s=1){
 const t=bpT(),a=G(),all=[...bpChapters.values()];s=Number.isInteger(s)&&s>=1&&s<=12?s:1;
 const chapters=all.filter(x=>Number(x.m.skandha)===s);
 $('main').className='g-library';
 $('main').innerHTML='<div class="g-breadcrumb"><button onclick="gGo(\'library\')">'+a[0]+'</button><span aria-hidden="true">›</span><span>'+attr(t.book)+'</span></div><section class="g-book-banner">'+gArt(2)+'<div><p class="g-book-sa" lang="sa">श्रीमद्भागवतम्</p><h1>'+attr(t.book)+'</h1><p>'+attr((gDesc[lang]||gDesc.en)[2])+'</p><span class="g-status active-status">'+attr(bpPublished())+'</span>'+(bpAllRows.length?'<div class="g-button-row"><button class="g-primary" onclick="bpResume()">'+a[bpLast()?5:13]+' →</button></div>':'')+'</div><button class="g-save-book" aria-label="'+attr(a[21]+' · '+t.book)+'" aria-pressed="'+saved(2)+'" onclick="toggle(2)">'+icon('mark')+'</button></section><div class="g-toc-layout"><aside class="g-toc-kandas"><h2>'+attr(t.sk)+'</h2>'+Array.from({length:12},(_,i)=>{const n=i+1,k=all.filter(x=>Number(x.m.skandha)===n).length;return '<button class="g-kanda '+(s===n?'g-selected':'')+'" '+(k?'onclick="gGo(\'bp-index.'+n+'\')"':'disabled')+'><span class="g-kanda-num">'+n+'</span><span><strong>'+t.sk+' '+n+'</strong><small>'+attr(k+' / '+bpExpected[n-1]+' '+t.chs)+'</small></span></button>'}).join('')+'</aside><section class="g-sargas"><div class="g-section-title"><h2>'+t.sk+' '+s+'</h2><p>'+chapters.length+' / '+bpExpected[s-1]+' '+t.chs+'</p></div><div class="g-chapter-list">'+chapters.map(({m,rows})=>'<button class="g-chapter" data-go="'+attr(rows[0].id)+'" onclick="gGo(this.dataset.go)"><span class="g-chapter-num">'+m.chapter+'</span><span><strong>'+attr(bpTitle(m))+'</strong><small>'+rows.length+' '+t.verse+'</small></span><span aria-hidden="true">›</span></button>').join('')+(!chapters.length?'<p class="g-empty">'+attr(t.notReady)+'</p>':'')+'</div></section></div>';
}
function bpArtStyle(art){const t=art.crop;if(!t)return 'background-position:'+(art.tile%4*100/3)+'% '+(Math.floor(art.tile/4)*100/3)+'%';return 'background-size:'+(t.W/t.w*100)+'% '+(t.H/t.h*100)+'%;background-position:'+(t.x/(t.W-t.w)*100)+'% '+(t.y/(t.H-t.h)*100)+'%'}
function bpSupplementary(m,r,selected,available){
 const label={te:'ప్రత్యామ్నాయ ముద్రిత పాఠంలో అదనపు శ్లోకం · ప్రధాన పాఠం లెక్కలో లేదు',hi:'वैकल्पिक मुद्रित पाठ का अतिरिक्त श्लोक · मुख्य पाठ की संख्या में नहीं',en:'Supplementary verse in alternate print · not counted in the primary text'}[lang]||'Supplementary verse in alternate print · not counted in the primary text';
 const entries=(m.supplementaryReadings||[]).filter(s=>Number(s.afterPrimaryPosition)===Number(r.printedPosition));
 const primaryLabel={te:'ప్రధాన మూలంలో కుండలీకృత అదనపు పాఠం · ప్రధాన శ్లోక లెక్కలో లేదు',hi:'मुख्य स्रोत में कोष्ठकबद्ध अतिरिक्त पाठ · मुख्य पाठ की संख्या में नहीं',en:'Bracketed supplementary text in the primary source · not counted in the primary text'}[lang]||'Bracketed supplementary text in the primary source · not counted in the primary text';
 return entries.map(s=>'<section class="bp-supplement" id="'+attr(s.id)+'"><h3>'+attr(s.kind==='primary-bracketed-supplement'?primaryLabel:label)+' · '+attr(s.rawMarker??'Unnumbered')+'</h3><div class="bp-supplement-image plate p'+s.art.atlasNo+'" role="img" aria-label="'+attr(lang==='te'?s.art.teCaption:s.art.enCaption)+'" style="'+bpArtStyle(s.art)+'"></div><p class="note">'+attr(lang==='te'?s.art.teCaption:s.art.enCaption)+'</p><div class="reading" style="font-size:'+size+'px"><blockquote class="mb-sa" lang="sa">'+attr(s.sa)+'</blockquote>'+(!available?'<p class="note">'+attr(bpT().fallback)+'</p>':'')+'<p class="meaning" lang="'+selected+'">'+attr(s[selected])+'</p></div><p class="note">'+attr(bpT().study)+'</p><p><a href="'+attr(s.sourceURL)+'" target="_blank" rel="noopener">'+attr(s.sourceEdition)+'</a> · <a href="'+attr(s.sourceItem)+'" target="_blank" rel="noopener">'+attr(s.kind==='primary-bracketed-supplement'?'Pinned source witness':'Historical print archive')+'</a></p>'+(s.sourceEditorialNoteLines?.length?'<blockquote class="mb-sa" lang="sa">'+s.sourceEditorialNoteLines.map(z=>attr(z.text)).join('\n')+'</blockquote>':'')+'<p class="note">'+attr(s.notes.join(' · '))+'</p></section>').join('');
}

function bpRender(id){
 const x=bpRecord(id),a=G(),t=bpT(),main=$('main');main.className='reader-view g-reader-view';
 if(!x){main.innerHTML='<p class="g-empty">'+attr(t.notReady)+'</p><button onclick="gGo(\'book-2\')">'+attr(t.book)+'</button>';return}
 const {r,m,s,c,index}=x,art=r.art,cap=lang==='te'?art.teCaption:art.enCaption,ch=bpChapters.get(s+'.'+c),available=['te','en','hi'].includes(lang)&&r[lang],selected=available?lang:'en';
 const original=[...(r.lines||[]).map(z=>({...z,role:'verse'})),...(r.speakerCues||[]).map(z=>({...z,role:'speaker'})),...(r.metreLabels||[]).map(z=>({...z,role:'metre'}))].sort((a,b)=>a.line-b.line||((a.start??0)-(b.start??0)));
 const bareSuffixEditorial=id==='bp.5.1.31';
 const suffixEditorial=id==='bp.4.26.1'||id==='bp.4.26.15';
 const hasEditorialRefs=id==='bp.3.12.45'||id==='bp.3.12.47'||id==='bp.4.13.18'||suffixEditorial||bareSuffixEditorial;
 const labelEditorial={te:'వికిసోర్స్ సంపాదక గమనికలు · మూల శ్లోకంలో భాగం కాదు',hi:'विकिस्रोत संपादकीय टिप्पणियाँ · मूल श्लोक का भाग नहीं',en:'Wikisource editorial notes · not part of the primary verse'}[lang]||'Wikisource editorial notes · not part of the primary verse';
 const cleanSourceLine=z=>bareSuffixEditorial?z.text.replace(/([०-९]+)\s+तुलनीय\s*-\s*【[^】]+】\s*$/,'$1'):suffixEditorial?z.text.replace(/(॥\s*[०-९]+\s*॥)\s+(?:तुलनीय\s*-\s*)?【[^】]+】\s*$/,'$1'):hasEditorialRefs?z.text.replace(/\^\{【\d+†\[([०-९]+)\]】\}/g,id==='bp.4.13.18'?'':'[$1]'):z.text;
 const isEditorialHeading=z=>hasEditorialRefs&&(z.text==='सप्तचक्राणि.'||z.kind==='editorial-section-heading');
 const sa=original.length?original.map(z=>'<span class="'+(z.role==='speaker'?'mb-speaker':(z.role==='metre'||isEditorialHeading(z))?'bp-metre':'')+'" lang="sa">'+attr(cleanSourceLine(z))+'</span>').join(m.colophonSpan?'':'\n'):attr(r.sa);
 const rawEditorial=hasEditorialRefs?'<details class="mb-source"><summary>'+attr(labelEditorial)+'</summary><p>'+attr('Exact raw source lines (including retrieval reference tokens):')+'</p><blockquote class="mb-sa" lang="sa">'+original.map(z=>attr(z.text)).join('\n')+'</blockquote><p><a href="'+attr(m.sourceURL)+'" target="_blank" rel="noopener">Pinned Wikisource editorial notes</a></p></details>':'';
 save('bp-last-id',id);save('last-reader-v3','bp');save('history-v2',JSON.stringify([id,...gArray('history-v2').filter(v=>v!==id)].slice(0,24)));
 const editionGap=(m.editionGapNotes||[]).filter(q=>[Number(q.primaryAfter),Number(q.primaryAfter)+1].includes(Number(r.printedPosition))).map(q=>'<p class="note bp-edition-gap">'+attr(q[selected]||q.en)+' · <a href="'+attr(q.sourceURL)+'" target="_blank" rel="noopener">'+attr(q.sourcePage)+'</a></p>').join('');
 const heading=Number(r.printedPosition)===1&&m.prefatoryHeading?.length?'<p class="bp-metre" lang="sa">'+m.prefatoryHeading.map(z=>attr(z.text)).join('\n')+'</p>':'';
 const markerAudit=s===5&&c===26&&r.comparison?.comparatorMarkers?.length?'<p class="note">'+attr(({te:'ఎంచుకున్న మూల క్రమస్థానం ',hi:'चुने स्रोत का क्रम ',en:'Selected source position '}[lang]||'Selected source position ')+r.printedPosition+' · '+({te:'పోలిక పాఠపు ముద్రిత గుర్తు ',hi:'तुलना पाठ का मुद्रित चिह्न ',en:'Comparator printed marker '}[lang]||'Comparator printed marker ')+r.comparison.comparatorMarkers.join(', ')+(r.comparison.comparatorMarkers.some(x=>String(x).includes('#'))?' · '+({te:'అదే గుర్తు రెండోసారి; మూల సంఖ్య మార్చలేదు',hi:'उसी चिह्न की दूसरी आवृत्ति; मूल संख्या नहीं बदली',en:'Repeated marker occurrence; selected numbering unchanged'}[lang]||'Repeated marker occurrence; selected numbering unchanged'):''))+'</p>':'';
 const source='<details class="mb-source" open><summary>'+attr(t.source)+'</summary><p>'+attr(id)+' · <a href="'+attr(m.sourceURL||m.source)+'" target="_blank" rel="noopener">Sanskrit Wikisource · oldid '+attr(String(m.oldid))+'</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p><p>'+attr('Ancient Sanskrit text; source lines and markers retained. Independent AI-assisted study readings; representative generated scene art.')+'</p><p>'+attr((r.notes||[]).map(v=>typeof v==='string'?v:v[selected]||v.en||'').join(' · '))+'</p>'+markerAudit+(m.sourceComparator?'<p><a href="'+attr(m.sourceComparator)+'" target="_blank" rel="noopener">GRETIL comparator (audit only)</a> · '+attr(m.sourceComparatorUse||'Comparison audit only, text not reproduced.')+'</p>':'')+editionGap+(m.printSourcePages?.length?'<p>'+m.printSourcePages.map(z=>'<a href="'+attr(z.url)+'" target="_blank" rel="noopener">'+attr(z.sourceEdition||'Burnouf 1840')+' · p. '+z.page+'</a>').join(' · ')+'</p>':'')+'</details>';
 const chapterEditorialApparatus=s===5&&(c===1||c===18);
 const postColophonDedication=s===5&&[22,23,25,26].includes(c);
 const splitAt=m.colophonSpan?0:postColophonDedication?(c===23?1:2):chapterEditorialApparatus?1:((s===3&&c===12)||(s===4&&c===13))?2:null;
 const atChapterEnd=index===bpAllRows.length-1||bpAllRows[index+1]?.c!==c||bpAllRows[index+1]?.s!==s;
 const colophonEntries=m.colophonSpan?[{text:m.colophonSpan.rawText}]:splitAt===null?m.apparatus:m.apparatus.slice(0,splitAt);
 const colophon=atChapterEnd&&colophonEntries?.length?'<details class="mb-colophon"><summary>'+attr(t.colophon)+'</summary><blockquote class="mb-sa" lang="sa">'+colophonEntries.map(z=>attr(z.text)).join('\n')+'</blockquote></details>':'';
 const dedicationLabel={te:'మూలంలోని ముగింపు సమర్పణ, సంపాదక గుర్తులు · శ్లోకం కాదు',hi:'स्रोत की अन्तिम समर्पण-पंक्ति और सम्पादकीय चिह्न · श्लोक नहीं',en:'Source closing dedication and editorial marks · not a verse'}[lang]||'Source closing dedication and editorial marks · not a verse';
 const editorialApparatus=atChapterEnd&&colophon&&splitAt!==null&&m.apparatus.slice(splitAt).length?'<details class="mb-source"><summary>'+attr(postColophonDedication?dedicationLabel:labelEditorial)+'</summary><blockquote lang="sa">'+m.apparatus.slice(splitAt).map(z=>attr(z.text)).join('\n')+'</blockquote></details>':'';
 const choose='<div class="row"><select aria-label="'+attr(t.ch)+'" onchange="gGo(this.value)">'+[...bpChapters.values()].filter(z=>Number(z.m.skandha)===s).map(z=>'<option value="'+attr(z.rows[0].id)+'" '+(Number(z.m.chapter)===c?'selected':'')+'>'+attr(t.ch+' '+z.m.chapter+' · '+bpTitle(z.m))+'</option>').join('')+'</select><select aria-label="'+attr(t.verse)+'" onchange="gGo(this.value)">'+ch.rows.map(z=>'<option value="'+attr(z.id)+'" '+(z.id===id?'selected':'')+'>'+attr(bpWitnessLabel(z))+'</option>').join('')+'</select></div>';
 main.innerHTML='<div class="g-reader-crumb g-breadcrumb"><button onclick="gGo(\'library\')">'+a[0]+'</button><span>›</span><button onclick="gGo(\'book-2\')">'+attr(t.book)+'</button><span>›</span><button onclick="gGo(\'bp-index.'+s+'\')">'+attr(t.sk+' '+s)+'</button></div><article class="reader first mb-reader"><div class="row"><button onclick="gGo(\'bp-index.'+s+'\')">← '+a[28]+'</button><div class="tools"><button onclick="resize(-2)">A−</button><button onclick="resize(2)">A+</button></div><button class="g-verse-save" aria-pressed="'+gSavedVerse(id)+'" data-id="'+attr(id)+'" onclick="gToggleVerse(this.dataset.id)">'+icon('mark')+' '+a[gSavedVerse(id)?26:25]+'</button></div><div class="spread"><section class="left"><div class="scene plate p'+art.atlasNo+'" role="img" aria-label="'+attr(t.art+' · '+cap)+'" style="'+bpArtStyle(art)+'"></div><div class="orn">'+icon('flower')+'</div><strong>'+attr(cap)+'</strong><small>'+attr(t.book+' · '+t.sk+' '+s+' · '+t.ch+' '+c)+'</small></section><section class="right">'+choose+'<h2>'+attr(bpTitle(m))+'</h2>'+heading+'<p class="note">'+attr(t.verse+' · '+bpWitnessLabel(r))+'</p><div class="reading" style="font-size:'+size+'px"><blockquote class="mb-sa" lang="sa">'+sa+'</blockquote>'+(!available?'<p class="note">'+attr(t.fallback)+'</p>':'')+'<p class="meaning" lang="'+selected+'">'+attr(r[selected])+'</p></div><p class="note">'+attr(t.study)+'</p>'+source+rawEditorial+bpSupplementary(m,r,selected,available)+colophon+editorialApparatus+'</section></div><div class="row"><button '+(index?'onclick="bpMove(-1)"':'disabled')+'>← '+attr(t.prev)+'</button><button onclick="bpMove(1)">'+attr(index===bpAllRows.length-1?t.end:t.next)+' →</button></div></article>';
}
function bpSearchData(q,kind){
 const t=bpT(),want=k=>kind==='all'||kind===k,out=[],hit=x=>gNorm(x).includes(q),exact=bpRecord(q);
 const row=x=>({kind:'verse',to:x.id,title:bpTitle(x.m),meta:t.sk+' '+x.s+' · '+x.id,body:x.r[lang]||x.r.en});
 if(exact&&want('verse'))return [row(exact)];if(!q)return out;
 if(want('chapter'))for(const {m,rows} of bpChapters.values())if([bpTitle(m),m.teTitle,m.enTitle,m.hiTitle,'bp.'+m.skandha+'.'+m.chapter].some(hit))out.push({kind:'chapter',to:rows[0].id,title:bpTitle(m),meta:t.sk+' '+m.skandha+' · '+t.ch+' '+m.chapter});
 if(want('verse')&&q.length>=3)for(const x of bpAllRows){if(out.length>=25)break;if([x.id,x.r.sa,x.r.te,x.r.en,x.r.hi].some(hit))out.push(row(x))}
 return out;
}
function bpSavedRow(x,removable){const a=G(),t=bpT();return '<article class="g-saved-row"><button class="g-result" data-go="'+attr(x.id)+'" onclick="gGo(this.dataset.go)"><span><strong>'+attr(bpTitle(x.m))+'</strong><small>'+attr(t.sk+' '+x.s+' · '+x.id)+'</small><p>'+attr((x.r[lang]||x.r.en).slice(0,140))+'</p></span><span aria-hidden="true">›</span></button>'+(removable?'<button class="g-saved-remove" data-id="'+attr(x.id)+'" aria-label="'+attr(a[26]+' · '+x.id)+'" aria-pressed="true" onclick="gToggleVerse(this.dataset.id)">'+icon('mark')+'</button>':'')+'</article>'}
function bpResumeCard(){const x=bpRecent(),a=G();return x?'<section class="g-resume"><div><small>'+a[39]+'</small><h2>'+attr(bpT().book+' · '+bpTitle(x.m))+'</h2><p>'+attr(x.id)+'</p></div><button class="g-primary" onclick="bpResume()">'+a[5]+' →</button></section>':''}
