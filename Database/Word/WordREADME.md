# Microsoft Word Reference Collection

**Environment ID:** `WORD-001` (provisional)  
**Repository:** [BluehatTom/File\_Forensics — Database/Word](https://github.com/BluehatTom/File_Forensics/tree/main/Database/Word)  
**Record version:** 1.0  
**Inventory reviewed:** 2026-12-01  
**Purpose:** Known-source Microsoft Word reference documents for Document Fingerprint Lab and Document Forensics Studio.

## 1\. Production environment

|Field|Recorded value|Basis|
|-|-|-|
|Authoring application|Microsoft Word|Collection creator's report|
|Declared application|Microsoft Office Word|Observed in `docProps/app.xml` of `Blank.docx` and `Review.docx`|
|Declared OOXML AppVersion|`16.0000`|Observed in both examined documents|
|Installed product / edition|Pending confirmation|Obtain from Word's Account screen|
|Installed version and build|Pending confirmation|Obtain from About Word; cannot be determined from `AppVersion` alone|
|Update channel|Pending confirmation|Obtain from Word's Account screen if available|
|32-bit or 64-bit|Pending confirmation|Obtain from About Word|
|Operating system and build|Pending confirmation|Record the actual machine used for creation|
|File format|DOCX (Office Open XML)|Repository inventory and examined packages|
|Document compatibility mode|Not yet recorded|Extract separately from `word/settings.xml` for each file|
|Input materials|Reference Input Kit, with deviations permitted|Collection context; individual input methods not yet recorded|
|Content entry method|Not yet recorded|Distinguish typing, pasting, importing and template reuse where known|
|AI involvement|Not yet recorded|Record independently of the document metadata|
|Prior conversion or resaving|Not yet recorded|Record actual workflow; do not infer an exclusive Word-only history|

**Versioning note:** The value `16.0000` is the declared OOXML extended application property, not an exact installation version or build. Multiple Word releases may use the same value. It does not establish a particular Office edition, update channel, operating system or compatibility setting.

## 2\. Collection inventory

The folder contained ten DOCX files at the time of review. Feature categories below are inferred from their names and the reference collection plan; unexamined feature details still require extraction.

|Filename|Proposed test category|Bytes|Git blob SHA-1|
|-|-|-:|-|
|`Blank.docx`|W01 — blank document|13,782|`715bc822f5760397b18f10eab1d81ac2e40ef6ac`|
|`Plain\_Text.docx`|W02 — plain text|18,171|`beb186c4b0cdf6674b099aebd5ff468f173bb4c3`|
|`Formatted\_Text.docx`|W03 — formatted text|19,106|`6694bc399a49bf2113eefc7e685b69d9294ccd20`|
|`Styles.docx`|W04 — styles|19,380|`d49faff7fd42685eae96bc0fd49fc28709c1d45d`|
|`Tables and images.docx`|W05 — tables and images|34,590|`3a8a13a2d761a11863758d6f0efb59329a89b53e`|
|`Page Layout.docx`|W06 — page layout|19,361|`60d5547e75ffd0de439829f70349584dc210dd48`|
|`Academic Paper.docx`|W08 — academic paper|22,331|`2c9b10a7b9889f5aa18f4177b5d204ac88650e74`|
|`Review.docx`|W10 — review / tracked changes|23,275|`7045151a4be0c6ba38af7d5db2c7fdc0e7ad95ca`|
|`Review Accepted.docx`|W10 — accepted revisions variant|23,078|`ffc4a9de77629e4761666b44d9dfce31203bd0ef`|
|`Advanced.docx`|W12 — advanced features|22,735|`570d68e5f51e27f69461f0136c8406df3ffba168`|

Git blob identifiers identify the repository objects at the time of review. They are not raw-file SHA-256 hashes. Fingerprint Lab should independently compute SHA-256 for each original file during ingestion.

## 3\. Observed candidate fingerprints

The earlier examination retrieved and decompressed two representative files (`Blank.docx` and `Review.docx`), verified entry CRC-32 checksums, inspected the ZIP central directory and examined the XML content. The current inventory matches the Git blob identifiers of those previously examined files.

|Characteristic|Blank.docx|Review.docx|
|-|-|-|
|Declared `Application`|Microsoft Office Word|Microsoft Office Word|
|Declared `AppVersion`|16.0000|16.0000|
|ZIP entries|12|18|
|ZIP host system code|0 (all 12)|0 (all 18)|
|ZIP compression|Deflate (all 12)|Deflate (all 18)|
|`word/webSettings.xml` present|Yes|Yes|
|`docProps/thumbnail.emf` present|Yes|Yes|
|`w:rsid\*` attribute occurrences in main document XML|3|79|
|`w:ins` elements in main document XML|0|2|
|`w:del` elements in main document XML|0|4|
|`w:commentRangeStart` elements|0|1|

Both main document XML parts begin with:

```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
```

The reviewed revision-bearing document additionally contains:

* `word/comments.xml`
* `word/commentsExtended.xml`
* `word/commentsIds.xml`
* `word/commentsExtensible.xml`
* `word/people.xml`
* `docProps/custom.xml`

The blank document's ZIP central-directory entry order starts with `\[Content\_Types].xml`, `\_rels/.rels`, `word/document.xml`, and `word/\_rels/document.xml.rels`.

These are candidate characteristics of this collection, not validated universal Microsoft Word identifiers. Revision-session attributes, package ordering, thumbnails, comments and optional components can vary with Word versions, document features, settings, templates and subsequent processing. ZIP host code 0 also appears in files exported by other software; it is not a unique Word signature or conclusive proof of the operating system.

## 4\. Training and validation instructions

* Import all ten files as creator-reported Word reference documents. Keep the environment label provisional until the installed software information and workflow are confirmed independently.
* Extract features from original bytes without modifying the source files. Retain raw observations, parser and rule versions, and hashes.
* Compare DOCX files with the corresponding LibreOffice Writer DOCX files using the same feature extraction engine. Use ODT variants for native-format comparison, not as direct same-format negative controls.
* Treat `Review.docx` and `Review Accepted.docx` as a potentially related lineage; verify their relationship with the creator. Keep related derivatives, templates and conversions in the same training or validation partition.
* Record whether other files were independently created or saved from a common parent. Do not count dependent variants as independent replicates.
* Investigate patterns across all ten documents before promoting any candidate fingerprint to a rule. Test against independently created documents, other Word versions, alternative producers and conversion workflows.
* Preserve distinctions between creator-reported ground truth, extracted metadata, observed structural characteristics and validated inference. None of these markers alone proves exclusive use of Word, content authorship, or absence of AI assistance.

## 5\. Environment confirmation (complete once)

Open Microsoft Word and go to **File > Account**. Copy the product name and version information, then open **About Word** for the exact version/build and architecture. If these documents were created before an application update, record the creation-time installation details if available rather than substituting the current version. Record unknown values as unknown.

```text
Office product / edition:
Word version:
Exact build:
Update channel:
Architecture:
Operating system / version / build:
Date of environment verification:
Creation-time version confirmed? (yes / no / unknown):
Creation workflow / input method:
Template or prior document reuse:
AI involvement:
Known deviations from Reference Input Kit:
Additional notes:
```

Retain an About Word screenshot if possible, redacting account names, email addresses, license information and other personal information before putting it in a public repository. If the application updates, assign a new environment ID to new reference documents rather than retroactively changing this one.

## 6\. Evidence scope and limitations

The full folder inventory was checked; detailed internal observations in this README come from the two representative DOCX files named above. The remaining eight files have not been individually inspected for this record. No exact installed Word build, compatibility setting, individual creation lineage or independent validation accuracy is claimed here. The file inventory and observed fingerprints should be reverified at ingestion. No repository changes have been made by this review.

