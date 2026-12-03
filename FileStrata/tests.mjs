import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import JSZip from 'jszip';
import {DOMParser} from '@xmldom/xmldom';
import {PDFDocument,PDFName,PDFString} from 'pdf-lib';
import {extract,exportZip,preflightZip,digest} from './src/extractor.js';
globalThis.DOMParser=DOMParser;
const enc=s=>new TextEncoder().encode(s);
async function office(ext,extra={}) {
  const z=new JSZip();
  z.comment='Archive provenance test';
  z.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>');
  z.file('docProps/core.xml','<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>Sample Author</dc:creator><dc:title>Internal planning draft</dc:title></cp:coreProperties>');
  if(ext==='docx') {
    z.file('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Visible paragraph.</w:t></w:r><w:r><w:rPr><w:vanish/></w:rPr><w:t>Hidden budget note</w:t></w:r><w:del w:author="Editor" w:date="2026-11-30T12:00:00Z"><w:r><w:delText>Deleted draft sentence</w:delText></w:r></w:del></w:p></w:body></w:document>');
    z.file('word/comments.xml','<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:comment w:id="0" w:author="Reviewer"><w:p><w:r><w:t>Confirm the assumptions before sharing.</w:t></w:r></w:p></w:comment></w:comments>');
    z.file('word/_rels/document.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="hyperlink" Target="https://example.com/reference" TargetMode="External"/></Relationships>');
    z.file('customXml/item1.xml','<internal><project>Orchard</project><status>Draft</status></internal>');
    z.file('word/embeddings/sample.bin',new Uint8Array([0,255,128,1,2,3]));
  }
  if(ext==='xlsx') {
    z.file('xl/workbook.xml','<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="Confidential" sheetId="1" state="veryHidden"/></sheets><definedNames><definedName name="InternalRate" hidden="1">0.07</definedName></definedNames></workbook>');
    z.file('xl/worksheets/sheet1.xml','<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1" hidden="1"><c r="A1"><f>SUM(B1:B3)</f><v>42</v></c></row></sheetData></worksheet>');
  }
  if(ext==='pptx') {
    z.file('ppt/presentation.xml','<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>');
    z.file('ppt/slides/slide1.xml','<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" show="0"/>');
    z.file('ppt/notesSlides/notesSlide1.xml','<p:notes xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:sp><a:t>Presenter-only briefing</a:t></p:sp></p:notes>');
  }
  for(const [name,data] of Object.entries(extra))z.file(name,data);
  return z.generateAsync({type:'uint8array',compression:'DEFLATE'});
}
test('DOCX retains every part, comments, deleted and hidden text, external links and custom XML',async()=>{
  const input=await office('docx');await fs.writeFile('dist/sample.docx',input);const r=await extract(input,'sample.docx');
  assert.equal(r.report.entries.length,7);assert.equal(r.report.metadata.find(m=>m.key==='dc:creator').value,'Sample Author');
  for(const k of ['Hidden text formatting','Tracked change','Comment','External relationship','Embedded content'])assert.ok(r.report.findings.some(f=>f.kind===k),k);
  assert.equal(r.report.zip.archiveComment,'Archive provenance test');
  const zip=await JSZip.loadAsync(await exportZip(r));const manifest=JSON.parse(await zip.file('report.json').async('string'));
  for(const e of manifest.entries){const bytes=await zip.file(e.exportPath).async('uint8array');assert.equal(await digest(bytes),e.sha256);}
  assert.deepEqual(await zip.file('original/source.docx').async('uint8array'),input);
});
test('XLSX identifies veryHidden worksheets, hidden rows, names and formulas',async()=>{const r=await extract(await office('xlsx'),'sample.xlsx');assert.ok(r.report.findings.some(f=>f.kind==='Hidden worksheet'&&f.detail.includes('veryHidden')));assert.ok(r.report.findings.some(f=>f.kind==='Hidden row'));assert.ok(r.report.findings.some(f=>f.kind==='Defined name'));assert.equal(r.report.formulaCount,1);});
test('PPTX identifies hidden slides and speaker notes',async()=>{const r=await extract(await office('pptx'),'sample.pptx');assert.ok(r.report.findings.some(f=>f.kind==='Hidden slide'));assert.ok(r.report.findings.some(f=>f.kind==='Speaker notes shape'&&f.text==='Presenter-only briefing'));});
test('PDF exports object streams, XMP, attachment bytes, forms, actions, and all custom Info fields',async()=>{
  const p=await PDFDocument.create();p.addPage();p.setTitle('Inspection fixture');p.setAuthor('PDF Author');const c=p.context;
  c.lookup(c.trailerInfo.Info).set(PDFName.of('PrivateKey'),PDFString.of('Unlisted metadata'));
  p.catalog.set(PDFName.of('Metadata'),c.register(c.flateStream(enc('<x:xmpmeta xmlns:x="adobe:ns:meta/"><value>Private XMP</value></x:xmpmeta>'),{Type:'Metadata',Subtype:'XML'})));
  await p.attach(new Uint8Array([5,4,3,2,1]),'secret.bin');p.getForm().createTextField('hiddenField').setText('Unrendered value');p.addJavaScript('script','app.alert("Do not execute")');
  const bytes=await p.save({useObjectStreams:true});const r=await extract(bytes,'fixture.pdf');
  assert.ok(r.report.metadata.some(m=>m.key==='/PrivateKey'&&m.value.text==='Unlisted metadata'));
  assert.ok(r.report.metadata.some(m=>m.key==='XMP'&&m.value.includes('Private XMP')));
  for(const k of ['JavaScript action','Embedded file','Form field'])assert.ok(r.report.findings.some(f=>f.kind===k),k);
  assert.ok(r.assets.some(a=>Buffer.from(a.bytes).equals(Buffer.from([5,4,3,2,1]))));
  const output=await JSZip.loadAsync(await exportZip(r));assert.deepEqual(await output.file('original/source.pdf').async('uint8array'),bytes);
});
test('Reject mismatched extension, malformed PDF and encrypted Office',async()=>{await assert.rejects(extract(await office('docx'),'x.xlsx'),/do not match/);await assert.rejects(extract(enc('bad'),'x.pdf'),/header/);await assert.rejects(extract(new Uint8Array([0xd0,0xcf,0,0]),'x.docx'),/encrypted Office/);assert.equal((await extract(enc('x'),'x.exe')).report.entries.length,1);});
test('Reject encrypted PDF without reporting ciphertext as metadata',async()=>{const p=await PDFDocument.create();p.addPage();p.context.trailerInfo.Encrypt=p.context.register(p.context.obj({Filter:'Standard'}));await assert.rejects(extract(await p.save(),'locked.pdf'),/Encrypted PDFs/);});
test('ZIP traversal and exaggerated expansion are rejected before decompression',async()=>{const z=new JSZip();z.file('../escape.xml','x');assert.throws(()=>preflightZip(Buffer.from([])),/ZIP/);assert.throws(()=>preflightZip(new Uint8Array([1,2])),/ZIP/);const b=await z.generateAsync({type:'uint8array'});assert.throws(()=>preflightZip(b),/Unsafe/);const normal=await office('docx');const view=new DataView(normal.buffer);for(let i=0;i<normal.length-46;i++){if(view.getUint32(i,true)===0x02014b50){view.setUint32(i+24,1024**3,true);break;}}assert.throws(()=>preflightZip(normal),/limit/);});
test('DOCTYPE is preserved but never expanded or fetched',async()=>{const xml='<!DOCTYPE data [<!ENTITY secret SYSTEM "file:///private">]><data>&secret;</data>';const r=await extract(await office('docx',{'customXml/unsafe.xml':xml}),'safe.docx');assert.ok(r.report.warnings.some(w=>w.includes('DOCTYPE')));const e=r.report.entries.find(e=>e.path==='customXml/unsafe.xml');assert.equal(new TextDecoder().decode(r.assets[e.id].bytes),xml);});
test('Unsupported PDF filter preserves raw bytes and reports decoding limit',async()=>{const p=await PDFDocument.create();p.addPage();p.catalog.set(PDFName.of('CustomStream'),p.context.register(p.context.stream(new Uint8Array([99,88,77]),{Filter:'UnsupportedFilter'})));const r=await extract(await p.save(),'filter.pdf');assert.ok(r.report.warnings.some(w=>w.includes('raw stream retained')));assert.ok(r.assets.some(a=>Buffer.from(a.bytes).equals(Buffer.from([99,88,77]))));});
