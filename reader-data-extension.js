/* Grantha chapter registry v77. Each independently prepared chapter has a small
   versioned script and immutable atlas URL. No existing chapter array is rewritten. */
const granthaChapterSources=Object.create(null);
function granthaAddYuddha(meta,rows){
 const chapter=Number(meta.chapter);
 if(chapter!==yuddha.length+1||chapter!==yuTitles.length+1)throw Error('Non-contiguous Yuddha chapter '+chapter);
 if(!rows.length||rows.some((r,i)=>r.id!=='6.'+chapter+'.'+(i+1)||r.no!==String(i+1)||!r.sa||!r.te||!r.en||!r.hi||!r.variant||!Number.isInteger(r.img)))throw Error('Invalid Yuddha chapter '+chapter);
 granthaChapterSources[chapter]=meta;
 yuddha.push(rows);yuTitles.push([meta.teTitle,meta.enTitle]);
}

const uttara=[],utTitles=[],granthaUttaraSources=Object.create(null);
function granthaAddUttara(meta,rows){
 const chapter=Number(meta.chapter);
 if(chapter!==uttara.length+1||chapter!==utTitles.length+1)throw Error('Non-contiguous Uttara chapter '+chapter);
 if(!rows.length||rows.some((r,i)=>r.id!=='7.'+chapter+'.'+(i+1)||r.no!==String(i+1)||!r.sa||!r.te||!r.en||!r.hi||!r.variant||!Number.isInteger(r.img)))throw Error('Invalid Uttara chapter '+chapter);
 granthaUttaraSources[chapter]=meta;
 uttara.push(rows);utTitles.push([meta.teTitle,meta.enTitle]);
}
