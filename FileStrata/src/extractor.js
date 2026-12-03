import {scanProperties} from './properties.js';
import JSZip from 'jszip';
import { PDFDocument, PDFRawStream, PDFDict, PDFArray, PDFName, PDFString, PDFHexString, PDFRef, decodePDFRawStream } from 'pdf-lib';

export const LIMITS = {input: 100 * 1024 ** 2, expanded: 250 * 1024 ** 2, entries: 20000, stream: 32 * 1024 ** 2};
const utf8 = new TextDecoder();
const encode = s => new TextEncoder().encode(s);
const xmlText = bytes => new TextDecoder(bytes[0] === 255 && bytes[1] === 254 ? 'utf-16le' : bytes[0] === 254 && bytes[1] === 255 ? 'utf-16be' : 'utf-8').decode(bytes);
export async function digest(bytes) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(v=>v.toString(16).padStart(2,'0')).join(''); }
const attr = (node, name) => Array.from(node.attributes || []).find(a => (a.localName || a.name.split(':').pop()) === name)?.value;
const attrs = node => Object.fromEntries(Array.from(node.attributes || []).map(a=>[a.name,a.value]));
export function preflightZip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = -1;
  for (let p = bytes.length - 22; p >= Math.max(0, bytes.length - 65557); p--) if(v.getUint32(p,true) === 0x06054b50 && p + 22 + v.getUint16(p+20,true) === bytes.length) { end=p; break; }
  if(end<0) throw new Error('No valid ZIP directory found. This Office file may be damaged or encrypted.');
  if(v.getUint16(end+4,true) || v.getUint16(end+6,true)) throw new Error('Multi-volume ZIP files are not supported.');
  const count=v.getUint16(end+10,true), offset=v.getUint32(end+16,true), size=v.getUint32(end+12,true);
  if(count===65535 || offset===0xffffffff || size===0xffffffff) throw new Error('ZIP64 packages are not supported by this browser inspector.');
  if(count>LIMITS.entries || offset+size>end) throw new Error('ZIP directory exceeds limits or is invalid.');
  const entries=[]; let p=offset,total=0;
  for(let i=0;i<count;i++) {
    if(p+46>end || v.getUint32(p,true)!==0x02014b50) throw new Error('Invalid ZIP central directory.');
    const flags=v.getUint16(p+8,true), compression=v.getUint16(p+10,true), compressedSize=v.getUint32(p+20,true), uncompressedSize=v.getUint32(p+24,true);
    const nl=v.getUint16(p+28,true), el=v.getUint16(p+30,true), cl=v.getUint16(p+32,true);
    if(p+46+nl+el+cl>end) throw new Error('Truncated ZIP entry.');
    if(flags&1) throw new Error('Encrypted ZIP entries are not supported. Open a decrypted copy.');
    if(![0,8].includes(compression)) throw new Error('Unsupported ZIP compression method: '+compression);
    if(uncompressedSize===0xffffffff || compressedSize===0xffffffff) throw new Error('ZIP64 entry is not supported.');
    total+=uncompressedSize;
    if(total>LIMITS.expanded || uncompressedSize>LIMITS.stream) throw new Error('Expanded package exceeds the 250 MB total or 32 MB per-entry limit.');
    const name=utf8.decode(bytes.subarray(p+46,p+46+nl));
    entries.push({name,flags,compression,compressedSize,uncompressedSize,crc32:v.getUint32(p+16,true).toString(16).padStart(8,'0'),dosTime:v.getUint16(p+12,true),dosDate:v.getUint16(p+14,true),localHeaderOffset:v.getUint32(p+42,true),externalAttributes:v.getUint32(p+38,true),extraHex:Array.from(bytes.subarray(p+46+nl,p+46+nl+el),v=>v.toString(16).padStart(2,'0')).join(''),comment:utf8.decode(bytes.subarray(p+46+nl+el,p+46+nl+el+cl))});
    p+=46+nl+el+cl;
  }
  const names=entries.map(e=>e.name);
  if(new Set(names).size!==names.length) throw new Error('Duplicate ZIP entry names detected; refusing an ambiguous extraction.');
  if(names.some(n=>n.includes('\\') || n.startsWith('/') || /^[a-z]:/i.test(n) || n.split('/').includes('..'))) throw new Error('Unsafe ZIP paths detected.');
  return {entries,archiveComment:utf8.decode(bytes.subarray(end+22)),centralDirectoryOffset:offset,expandedSize:total};
}
function category(path) {
  if(/(^docProps\/|metadata|\.xmp$)/i.test(path)) return 'Metadata';
  if(/comment|person|revision/i.test(path)) return 'Comments & revisions';
  if(/notesSlide|notesMaster/i.test(path)) return 'Notes';
  if(/customXml/i.test(path)) return 'Custom XML';
  if(/\.rels$|externalLink|connections/i.test(path)) return 'Relationships';
  if(/embedding|vbaProject|activeX/i.test(path)) return 'Embedded files';
  if(/media\/|thumbnail/i.test(path)) return 'Media';
  return /\.xml$/i.test(path) ? 'XML structure' : 'Other parts';
}
function inspectXml(path, text, report) {
  if(/<!DOCTYPE/i.test(text)) {report.warnings.push(path+': XML has a DOCTYPE; raw XML preserved, semantic inspection skipped.');return;}
  let doc;
  try { doc = new DOMParser().parseFromString(text,'application/xml'); }
  catch(e) { report.warnings.push(path+': XML analysis failed ('+e.message+'); original bytes retained.'); return; }
  if(doc.getElementsByTagName('parsererror').length) {report.warnings.push(path+': malformed XML; raw bytes retained.');return;}
  const propertyPart=path.startsWith('docProps/')||/core-properties|extended-properties|custom-properties|adobe:ns:meta|1999\/02\/22-rdf-syntax-ns/.test(doc.documentElement.namespaceURI||'');
  if(propertyPart){const props=scanProperties(doc,path,text);(report.propertyTrees??=[]).push({path:props.path,tree:props.tree});report.metadata.push(...props.rows);}
  const finding=(kind,node,detail)=>report.findings.push({kind,path,detail,attributes:attrs(node),text:(node.textContent||'').trim()});
  for(const n of Array.from(doc.getElementsByTagName('*'))) {
    const local=n.localName || n.nodeName.split(':').pop();

    if(local==='Relationship') {const r={path,...attrs(n)};report.relationships.push(r);if(attr(n,'TargetMode')==='External') finding('External relationship',n,attr(n,'Target'));}
    if(local==='sheet' && ['hidden','veryHidden'].includes(attr(n,'state'))) finding('Hidden worksheet',n,attr(n,'name')+' ('+attr(n,'state')+')');
    if(['row','col'].includes(local) && ['1','true'].includes(attr(n,'hidden'))) finding('Hidden '+local,n,JSON.stringify(attrs(n)));
    if(['vanish','webHidden'].includes(local) && !['0','false','off'].includes(attr(n,'val'))) finding('Hidden text formatting',n,n.parentNode?.parentNode?.textContent || 'Hidden text style');
    if(['ins','del','moveFrom','moveTo'].includes(local)) finding('Tracked change',n,local+' — '+(attr(n,'author')||'unknown author'));
    if(['comment','threadedComment'].includes(local)) finding('Comment',n,attr(n,'author')||attr(n,'authorId')||attr(n,'personId')||'Comment');
    if(local==='sld' && ['0','false'].includes(attr(n,'show'))) finding('Hidden slide',n,path);
    if(local==='sp' && /notesSlides\//.test(path) && n.textContent?.trim()) finding('Speaker notes shape',n,n.textContent.trim());
    if(local==='definedName') finding('Defined name',n,attr(n,'name')||'');
    if(['sheetProtection','workbookProtection','documentProtection'].includes(local)) finding('Protection settings',n,local);
    if(local==='f' && /^xl\/worksheets\//.test(path)) report.formulaCount++;
  }
}
function pdfValue(value, depth=0) {
  if(value==null) return null;
  if(depth>40) return {truncated:true,raw:String(value).slice(0,500)};
  if(value instanceof PDFRef) return {$ref:value.toString()};
  if(value instanceof PDFString || value instanceof PDFHexString) return {text:value.decodeText(),raw:value.toString()};
  if(value instanceof PDFDict) return Object.fromEntries(value.entries().map(([k,v])=>[k.toString(),pdfValue(v,depth+1)]));
  if(value instanceof PDFArray) return value.asArray().map(v=>pdfValue(v,depth+1));
  return value.toString();
}
export async function extract(bytes, name, progress=()=>{}) {
  if(bytes.length>LIMITS.input) throw new Error('File exceeds the 100 MB input limit.');
  const ext=name.split('.').pop().toLowerCase();
  
  const report={schemaVersion:1,name,format:ext.toUpperCase(),size:bytes.length,sha256:await digest(bytes),extractedAt:new Date().toISOString(),metadata:[],relationships:[],findings:[],warnings:[],entries:[],formulaCount:0,coverage:[],limits:LIMITS};
  const assets=[]; let total=0;
  const add=async(path,data,cat,extra={})=>{
    total+=data.length;if(total>LIMITS.expanded) throw new Error('Extraction exceeded the 250 MB output limit.');
    const id=assets.length;
    const leaf=path.split('/').pop().replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,120)||'part.bin';
    const entry={id,path,exportPath:'assets/'+String(id).padStart(5,'0')+'_'+leaf,category:cat,size:data.length,sha256:await digest(data),...extra};
    assets.push({id,bytes:data});report.entries.push(entry);return entry;
  };
  if(!['docx','xlsx','pptx','pdf'].includes(ext) && !(bytes[0]===80&&bytes[1]===75)) {
 const text=xmlText(bytes);const isXml=/^\s*(<\?xml|<[A-Za-z_])/.test(text);const e=await add('source/'+name,bytes,'Other parts',{kind:isXml?'xml':'binary'});if(isXml){e.previewText=text;inspectXml(e.path,text,report);}report.coverage=['Basic file identity and raw bytes; standalone XML is exposed when recognized.'];report.warnings.push('Generic inspection: embedded metadata for this format is not decoded. No claim of complete metadata coverage.');report.extractedBytes=bytes.length;return {report,assets,original:bytes};
 } else if(ext!=='pdf') {
    if(bytes[0]===0xd0 && bytes[1]===0xcf) throw new Error('This is an encrypted Office container or a legacy binary document. Save a decrypted DOCX/XLSX/PPTX copy first.');
    report.zip=preflightZip(bytes);
    const zip=await JSZip.loadAsync(bytes,{checkCRC32:true,createFolders:false});
    const root={docx:'word/document.xml',xlsx:'xl/workbook.xml',pptx:'ppt/presentation.xml'}[ext];
    if(root && (!zip.file('[Content_Types].xml') || !zip.file(root))) throw new Error('Package contents do not match the file extension.');
    const entries=Object.values(zip.files).filter(e=>!e.dir);
    for(let i=0;i<entries.length;i++) {
      const e=entries[i];progress({phase:'Reading package parts',current:i+1,total:entries.length});
      const data=await e.async('uint8array');
      const isXml=/\.(xml|rels)$/i.test(e.name);
      const rec=await add(e.name,data,category(e.name),{kind:isXml?'xml':'binary',zipDate:e.date.toISOString(),comment:e.comment||null,originalName:e.unsafeOriginalName||e.name});
      if(isXml) {const text=xmlText(data);inspectXml(e.name,text,report);rec.previewText=text;}
      if(/embedding|vbaProject|activeX/i.test(e.name)) report.findings.push({kind:'Embedded content',path:e.name,detail:'Preserved as original bytes; nested containers are not recursively inspected.'});
    }
    report.coverage=['Every non-directory ZIP entry preserved byte-for-byte, with SHA-256 hashes.','Package directory, ZIP attributes and comments inventoried.','XML metadata and selected hidden-content indicators summarized; raw XML remains authoritative.'];
    report.warnings.push('Embedded binaries, images, and nested documents are exported intact, without recursive metadata decoding. Visibility depends on application settings and styles; findings are indicators, not an exhaustive visibility classification.');
  } else {
    if(!new TextDecoder('latin1').decode(bytes.subarray(0,1024)).includes('%PDF-')) throw new Error('PDF header not found.');
    progress({phase:'Parsing PDF objects',current:0,total:1});
    let pdf;
    try {pdf=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});} catch(e) {throw new Error(/encrypt/i.test(e.message)?'Encrypted PDFs are not supported. Open a decrypted copy to inspect it.':'PDF parsing failed: '+e.message);}
    const ctx=pdf.context,objects=ctx.enumerateIndirectObjects();
    if(objects.length>LIMITS.entries) throw new Error('PDF exceeds the 20,000-object limit.');
    report.pdf={header:ctx.header.toString(),trailer:pdfValue(ctx.obj(ctx.trailerInfo)),pageCount:pdf.getPageCount(),objectCount:objects.length};
    const info=ctx.lookup(ctx.trailerInfo.Info);
    if(info instanceof PDFDict) for(const [k,v] of info.entries()) report.metadata.push({path:'Info dictionary',key:k.toString(),value:pdfValue(v)});
    await add('pdf/trailer.json',encode(JSON.stringify(report.pdf,null,2)),'PDF structure',{kind:'json'});
    for(let i=0;i<objects.length;i++) {
      progress({phase:'Extracting PDF objects',current:i+1,total:objects.length});
      const [ref,obj]=objects[i],id=ref.objectNumber+'-'+ref.generationNumber;
      const dict=obj instanceof PDFRawStream ? obj.dict : obj;
      const raw=dict.toString(), type=dict instanceof PDFDict ? dict.get(PDFName.of('Type'))?.toString() : '';
      const cat=type==='/Metadata'?'Metadata':type==='/EmbeddedFile'||type==='/Filespec'?'Embedded files':/\/Annots|\/Annot\b/.test(raw)?'Annotations':/\/AcroForm|\/FT\b/.test(raw)?'Forms':/\/OCG\b|\/OCProperties/.test(raw)?'Layers':'PDF objects';
      await add('pdf/objects/'+id+'.txt',encode(raw),cat,{kind:'text',reference:ref.toString(),objectType:type||obj.constructor.name});
      await add('pdf/objects/'+id+'.json',encode(JSON.stringify(pdfValue(dict),null,2)),cat,{kind:'json',reference:ref.toString()});
      if(obj instanceof PDFRawStream) {
        await add('pdf/streams/'+id+'.raw.bin',obj.getContents().slice(),cat,{kind:'binary',reference:ref.toString(),filters:dict.get(PDFName.of('Filter'))?.toString()||'none'});
        try {
          const decoded=decodePDFRawStream(obj).getBytes(LIMITS.stream+1);
          if(decoded.length>LIMITS.stream) throw new Error('Decoded stream exceeds 32 MB limit');
          const rec=await add('pdf/streams/'+id+(type==='/Metadata'?'.decoded.xml':'.decoded.bin'),decoded.slice(),cat,{kind:type==='/Metadata'?'xml':'binary',reference:ref.toString()});
          if(type==='/Metadata') {rec.previewText=xmlText(decoded);inspectXml(rec.path,rec.previewText,report);report.metadata.push({path:rec.path,key:'XMP',value:rec.previewText});}
        } catch(e) {report.warnings.push('Object '+ref.toString()+': decoded stream unavailable ('+e.message+'); raw stream retained.');}
      }
      for(const [pattern,kind] of [[/\/JavaScript|\/JS\b/,'JavaScript action'],[/\/EmbeddedFile|\/Filespec/,'Embedded file'],[/\/URI\b|\/GoToR|\/Launch/,'External or launch action'],[/\/AcroForm|\/FT\b/,'Form field'],[/\/OCG\b|\/OCProperties/,'Optional content / layer'],[/\/Sig\b|\/ByteRange/,'Signature data'],[/\/Annots|\/Type\s*\/Annot/,'Annotation']]) if(pattern.test(raw)) report.findings.push({kind,path:'pdf/objects/'+id+'.txt',detail:raw});
    }
    const rawText=new TextDecoder('latin1').decode(bytes);
    report.pdf.revisionMarkers=[...rawText.matchAll(/startxref\s+(\d+)/g)].map(m=>({byteOffset:m.index,xrefOffset:Number(m[1])}));
    report.coverage=['Parsed PDF indirect objects exported as dictionaries and JSON, including objects unpacked from object streams.','Raw stream bytes retained; supported filters decoded separately.','Original PDF retained in full ZIP exports, including historical bytes and trailing data.'];
    report.warnings.push('PDF extraction represents the parser’s current object view. Earlier incremental revisions and deleted/unreferenced data may remain only in the original file. This is not deleted-data recovery or a signature validator. Embedded files are exposed through their Filespec objects and stream references; nested contents are not recursively decoded.');
  }
  report.extractedBytes=total;
  return {report,assets,original:bytes};
}
export function publicReport(report) {return {...report,entries:report.entries.map(({previewText,...e})=>e)};}
export async function exportZip(result,includeOriginal=true) {
  const zip=new JSZip();
  zip.file('report.json',JSON.stringify(publicReport(result.report),null,2));
  zip.file('README.txt','FileStrata document inspection\n\nreport.json maps each extracted asset to its original path and SHA-256 hash.\nOffice parts are unchanged; PDF object text/JSON are parser serializations.\nRaw PDF streams preserve encoded bytes; decoded streams are separate.\nSee report.coverage and report.warnings for extraction limits.\n');
  for(const entry of result.report.entries) {
    zip.file(entry.exportPath,result.assets[entry.id].bytes);
  }
  if(includeOriginal) zip.file('original/source.'+result.report.format.toLowerCase(),result.original);
  return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
}
