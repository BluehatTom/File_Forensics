// Preserve complete structured property trees as well as useful flattened rows.
export function scanProperties(doc,path,raw){
 const rows=[];const seen=new Map(),spans=new Map(),stack=[];
 // Locate original element spans without reserializing the DOM or confusing nested names.
 for(const match of raw.matchAll(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<\/?[A-Za-z_][\w.:-]*(?:"[^"]*"|'[^']*'|[^'">])*>/g)){
  const token=match[0];if(/^<[/!?]/.test(token)){if(token.startsWith('</')){const open=stack.pop();if(open)open.end=match.index+token.length;}continue;}
  const name=token.match(/^<([^\s/>]+)/)[1],span={start:match.index,end:match.index+token.length};
  if(!spans.has(name))spans.set(name,[]);spans.get(name).push(span);if(!/\/\s*>$/.test(token))stack.push(span);
 }
 function walk(node,trail,customName,index=1){
  const children=Array.from(node.childNodes||[]).filter(c=>c.nodeType===1);
  const attributes=Object.fromEntries(Array.from(node.attributes||[]).map(a=>[a.name,a.value]));
  const propertyName=attributes.name||customName||null;
  const ordinal=seen.get(node.nodeName)||0;seen.set(node.nodeName,ordinal+1);
  const key=node.nodeName,span=spans.get(key)?.[ordinal];
  const location=trail+'/'+key+'['+index+']';
  const common={path,location,propertyName,attributes,rawExcerpt:span?raw.slice(span.start,span.end):null,rawOffset:span?.start??null};
  if(!children.length)rows.push({...common,key,value:node.textContent||''});
  const directText=Array.from(node.childNodes||[]).filter(c=>c.nodeType===3||c.nodeType===4).map(c=>c.nodeValue).join('');
  if(children.length&&directText.trim())rows.push({...common,key:key+'/text()',value:directText});
  for(const [name,value] of Object.entries(attributes))rows.push({...common,key:key+'/@'+name,value,propertyName:propertyName?propertyName+' / @'+name:null});
  const counts=new Map();const nested=children.map(c=>{const index=(counts.get(c.nodeName)||0)+1;counts.set(c.nodeName,index);return walk(c,location,propertyName,index);});
  return {name:key,location,attributes,text:children.length?null:node.textContent||'',directText,children:nested};
 }
 const tree=walk(doc.documentElement,'',null);return {path,tree,rows};
}
