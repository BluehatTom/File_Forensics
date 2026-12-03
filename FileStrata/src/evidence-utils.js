export const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function excerpt(raw,start,end,label){
 const from=Math.max(0,start-100),to=Math.min(raw.length,Math.max(end,start+1)+160);
 return {label,text:raw.slice(from,to),characterOffset:from,offsetUnit:'UTF-16 character index in decoded original XML, not a byte offset',ranges:[{start:start-from,end:Math.min(end,to)-from}],truncated:from>0||to<raw.length};
}
export function patternExcerpts(raw,pattern,label,limit=3){return [...raw.matchAll(pattern)].slice(0,limit).map(m=>excerpt(raw,m.index,m.index+m[0].length,label));}
export function snippetHtml(snippet){
 const text=String(snippet.text||'');let at=0,html='';
 for(const range of [...(snippet.ranges||[])].sort((a,b)=>a.start-b.start)){const start=Math.max(at,Math.min(text.length,Number(range.start)||0)),end=Math.max(start,Math.min(text.length,Number(range.end)||0));html+=escapeHtml(text.slice(at,start))+'<mark>'+escapeHtml(text.slice(start,end))+'</mark>';at=end;}
 return '<figure class="code-evidence"><figcaption>'+escapeHtml(snippet.label)+' · character '+escapeHtml(snippet.characterOffset??0)+'</figcaption><pre>'+html+escapeHtml(text.slice(at))+'</pre></figure>';
}
export function evidenceSnippets(item,report){
 if(item.snippets?.length)return item.snippets;
 if(item.rawExcerpt&&item.rawOffset!=null)return [{label:'Original property XML',text:item.rawExcerpt,characterOffset:item.rawOffset,ranges:[{start:0,end:item.rawExcerpt.length}]}];
 const raw=report.entries.find(e=>e.path===item.path)?.previewText;if(!raw)return [];
 if(item.ruleId==='COMPONENT-SHA256')return []; // A whole-file hash is not a suspicious code token.
 if(item.ruleId==='XML-001')return patternExcerpts(raw,/<\?xml[\s\S]*?\?>/g,'Original XML declaration (serializer convention)');
 const key=(item.key||item.observed?.key||'').split('/@')[0];
 if(key){const name=key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return patternExcerpts(raw,new RegExp('<'+name+'(?:\\s[^>]*?)?(?:\\s*/>|>[\\s\\S]*?</'+name+'\\s*>)','g'),'Recorded property: '+key,1);}
 if(item.ruleId==='META-TIME')return patternExcerpts(raw,/<(?:\w+:)?(?:created|modified)\b[^>]*>[\s\S]*?<\/(?:\w+:)?(?:created|modified)>/g,'Recorded timestamp',2);
 if(item.ruleId?.startsWith('XLSX'))return patternExcerpts(raw,/<(?:\w+:)?c\b[^>]*>[\s\S]*?<(?:\w+:)?f\b[^>]*>[\s\S]*?<\/(?:\w+:)?c>/g,'Formula cell and cached value; see complete counts in technical record');
 if(item.ruleId==='CHART-001')return patternExcerpts(raw,/<(?:\w+:)?(?:srgbClr|schemeClr|style|strRef|numRef|ext)\b[^>]*>/g,'Observed chart structure (inventory, not proof of producer)');
 return [];
}
export const evidenceKey=e=>JSON.stringify([e.sourceName,e.sourceSha256]);
export function groupEvidence(items){const groups=new Map();items.forEach((item,index)=>{const key=evidenceKey(item);if(!groups.has(key))groups.set(key,{key,name:item.sourceName,sha256:item.sourceSha256,items:[]});groups.get(key).items.push({item,index});});return [...groups.values()];}
export function moveEvidence(items,index,delta){const other=index+delta;if(index<0||other<0||index>=items.length||other>=items.length)return false;[items[index],items[other]]=[items[other],items[index]];return true;}
export function moveWithinFile(items,index,delta){const same=items.map((e,i)=>evidenceKey(e)===evidenceKey(items[index])?i:-1).filter(i=>i>=0),pos=same.indexOf(index),target=same[pos+delta];if(target===undefined)return false;[items[index],items[target]]=[items[target],items[index]];return true;}
export function moveFileGroup(items,key,delta){const groups=groupEvidence(items),i=groups.findIndex(g=>g.key===key);if(!moveEvidence(groups,i,delta))return false;items.splice(0,items.length,...groups.flatMap(g=>g.items.map(x=>x.item)));return true;}
