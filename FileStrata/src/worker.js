import {compareChart} from './chart-profile.js';
import {database} from './fingerprints.js';
import {evidenceSnippets} from './evidence-utils.js';
import {fingerprintFindings} from './fingerprints.js';
import {analyzeComponents} from './forensics.js';
import { DOMParser } from '@xmldom/xmldom';
import { extract, exportZip } from './extractor.js';
globalThis.DOMParser = DOMParser;
let result;
onmessage=async ({data})=>{
  try {
    if(data.action==='extract') {result=await extract(new Uint8Array(data.buffer),data.name,p=>postMessage({type:'progress',...p}));result.report.metadata.unshift({path:'Browser file selection',key:'File name',value:data.name},{path:'Browser file selection',key:'File size (bytes)',value:result.report.size},{path:'Browser file selection',key:'Last modified (filesystem; not document history)',value:data.lastModified?new Date(data.lastModified).toISOString():'Not provided'},{path:'File bytes',key:'SHA-256',value:result.report.sha256});result.report.forensics=analyzeComponents(result.report);result.report.forensics.findings.push(...fingerprintFindings(result.report));for(const entry of result.report.entries.filter(e=>/^xl\/charts\/chart\d+\.xml$/.test(e.path)||(/<(?:\w+:)?chartSpace\b/.test(e.previewText||'')&&/drawingml\/2006\/chart/.test(e.previewText||'')))){const finding=compareChart(entry.previewText||'',database.references,entry.path,entry.sha256);if(finding)result.report.forensics.findings.push(finding);}for(const f of result.report.forensics.findings)f.snippets=evidenceSnippets(f,result.report);postMessage({type:'result',report:result.report});}
    if(data.action==='asset') {const a=result.assets[data.id];postMessage({type:'asset',id:data.id,bytes:a.bytes,download:data.download});}
    if(data.action==='zip') {const bytes=await exportZip(result,data.includeOriginal);postMessage({type:'zip',bytes},[bytes.buffer]);}
  } catch(e) {postMessage({type:'error',message:e.message,action:data.action});}
};
