import {digest} from './extractor.js';
export const PROJECT_LIMIT=150*1024*1024;
const hex=/^[0-9a-f]{64}$/i;
export async function createProject(documents,evidence,includeOriginals,context={}){
 const project={type:'meta-inspector-project',schemaVersion:1,applicationVersion:'1.7.0',savedAt:new Date().toISOString(),context,includeOriginals,evidence:structuredClone(evidence),documents:[]};let total=0;
 for(const d of documents){const row={name:d.name,sha256:d.report.sha256,lastModified:d.file?.lastModified||0,report:structuredClone(d.report)};if(includeOriginals){if(!d.file)throw new Error('Original file is unavailable for '+d.name);const bytes=new Uint8Array(await d.file.arrayBuffer());total+=bytes.length;if(total>80*1024*1024)throw new Error('Originals exceed the 80 MB project limit. Export without originals or split the workspace.');if(await digest(bytes)!==row.sha256)throw new Error('Original hash mismatch: '+d.name);let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));row.originalBase64=btoa(binary);}project.documents.push(row);}
 const json=JSON.stringify(project);if(new TextEncoder().encode(json).length>PROJECT_LIMIT)throw new Error('Project exceeds 150 MB limit.');return json;
}
export async function readProject(text){
 if(new TextEncoder().encode(text).length>PROJECT_LIMIT)throw new Error('Project exceeds 150 MB limit.');
 const p=JSON.parse(text);if(p.type!=='meta-inspector-project'||p.schemaVersion!==1)throw new Error('Unsupported project format/version.');
 if(!Array.isArray(p.documents)||p.documents.length>20||!Array.isArray(p.evidence)||p.evidence.length>10000)throw new Error('Invalid project collections.');
 for(const e of p.evidence){if(!e||typeof e.title!=='string'||typeof e.sourceName!=='string'||!hex.test(e.sourceSha256)||!e.observation||typeof e.observation!=='object'||!Array.isArray(e.alternativeExplanations)||!e.alternativeExplanations.every(x=>typeof x==='string')||typeof e.notes!=='string')throw new Error('Invalid evidence record.');}
 const originals=[];let total=0;
 for(const d of p.documents){if(typeof d.name!=='string'||!hex.test(d.sha256)||!d.report||d.report.sha256!==d.sha256)throw new Error('Invalid document record.');if(d.originalBase64!==undefined){if(typeof d.originalBase64!=='string'||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(d.originalBase64))throw new Error('Invalid original encoding.');const bytes=Uint8Array.from(atob(d.originalBase64),c=>c.charCodeAt(0));total+=bytes.length;if(total>80*1024*1024)throw new Error('Originals exceed 80 MB limit.');if(await digest(bytes)!==d.sha256)throw new Error('Original hash verification failed: '+d.name);originals.push({name:d.name,lastModified:d.lastModified,bytes});}else if(p.includeOriginals)throw new Error('Missing original file.');}
 return {project:p,originals};
}
