# FileStrata 1.8.0

Local document inspection, component comparisons and selected integrity reports. No cloud hosting or API key.

## Run

Extract the ZIP. With Node.js 20 or newer installed, double-click Start-FileStrata.cmd. Open http://127.0.0.1:4173 and keep the server window open; Ctrl+C stops it. The server binds only to loopback. The prebuilt app needs no dependency installation or internet. Opening index.html directly will not run its Web Worker.

## Use

Load up to 20 files. All Parts is first; inspect Metadata, Production evidence, Themes, styles & fonts, Compare or Overview. Select Add to report to preserve an item, its explanation and highlighted XML. The separate Integrity report button opens your draft. Reorder evidence and file sections with the move controls. Unloading documents leaves report evidence intact.

Export project saves a .miproj file; optionally include loaded originals. No autosave. Save before closing or reloading. Import checks original hashes and restores evidence and notes; originals are reanalyzed by the current engine. Reports-only projects cannot reopen raw parts without originals. Limits: 20 loaded files, 80 MB total project originals and 150 MB project JSON.

Plain-language and technical HTML reports include case details, notes, rationale, alternatives, named comparisons and highlighted source excerpts. PDF buttons open the browser print dialog: choose Save as PDF.

## Coverage and interpretation

Office packages preserve all original entries; properties include nested trees, values, empty values and attributes. PDF exports its current parsed objects, Info/XMP, raw streams and supported decoded streams. Other files receive available basic metadata and raw views; generic ZIP and XML inspection is supported. This is not a universal decoder. Read guide.html for detailed coverage and limitations.

Input: 100 MB; extracted assets: 250 MB; Office entry/decoded PDF stream: 32 MB; entries/objects: 20,000. Encrypted documents need decrypted copies. No recursive embedded-document parsing, OCR, signature validation, deleted-data recovery or full visibility evaluation. Warnings must be reviewed. Original bytes are not modified or executed.

The catalog contains 136 components from 19 user-supplied file versions. Exact SHA-256 matches name the example and part. Source labels are user-reported; unknown software versions are not inferred. Self-matches are distinct. A component match is not proof of authorship or AI use. Native differences describe this corpus only. Chart comparisons distinguish equivalent chart types from exploratory comparisons and explain measured differences. The bundled guide includes the new pasted pie-chart versus native bar-chart example. Selected reference XML contains sample data; complete original reference documents are not bundled.

## Development

Source: src/. Static application and dependencies: dist/. Reference records: knowledge/. Methodology: dist/guide.html and docs/. Install development dependencies with pnpm install; npm test runs the checks; node build.mjs builds app and worker. The release was checked with 28 automated tests covering extraction, byte preservation, safe XML, PDF limitations, project round trips, evidence ordering and qualified chart comparisons.

Libraries: JSZip, pdf-lib, xmldom, esbuild. License notices are in dist/vendor and generated bundles.

## Report types

Analyst Report retains technical records, alternatives and next steps. Evidence Report is the final attachment for an academic integrity report. Enter a plain-language description and evidentiary significance for each selected item before exporting it. It includes source identification, highlighted evidence and these final explanations; it excludes next steps and working notes. Both support HTML and browser Print / Save as PDF. Existing .miproj projects remain compatible.
