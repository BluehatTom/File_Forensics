# LibreOffice Writer Reference Collection

**Environment ID:** `LOW-001` (provisional)  
**Repository:** [BluehatTom/File_Forensics — Database/LibreOfficeWriter](https://github.com/BluehatTom/File_Forensics/tree/main/Database/LibreOfficeWriter)  
**Record version:** 1.0  
**Inventory reviewed:** 2026-12-01  
**Purpose:** Known-source LibreOffice Writer reference documents for Document Fingerprint Lab and Document Forensics Studio.

## 1. Production environment

| Field | Recorded value | Basis |
|---|---|---|
| Authoring application | LibreOffice Writer | Collection creator's report and existing `LOWReadme.md` |
| Declared application (DOCX) | `LibreOffice/26.2.1.2$Windows_X86_64 LibreOffice_project/620$Build-2` | Observed in `docProps/app.xml` of `Blank LOW.docx` and `Review LOW.docx` |
| Declared generator (ODT) | `LibreOffice/26.2.1.2$Windows_X86_64 LibreOffice_project/620$Build-2` | Observed in `meta.xml` of `Blank.odt` and `Review.odt` |
| Declared OOXML AppVersion | `15.0000` | Observed in both examined DOCX exports |
| Installed product / edition | LibreOffice Writer | Existing `LOWReadme.md` |
| Installed version and build | 26.2.1.2; exact installation Build ID pending confirmation | Version recorded in `LOWReadme.md` and consistent with producer strings; `Build-2` is part of the observed generator label |
| Update channel / distribution | Not yet recorded | Record installation source or distribution if known |
| 32-bit or 64-bit | 64-bit (x86-64) | Existing `LOWReadme.md`; consistent with `Windows_X86_64` generator label |
| Operating system and build | Windows, 64-bit; exact version and build pending confirmation | Existing `LOWReadme.md` |
| File format | ODT (native OpenDocument Text) and DOCX (Office Open XML export) | Repository inventory, creator's report and examined packages |
| Document compatibility mode | Not yet recorded | Extract separately from `word/settings.xml` for each DOCX; record ODF version separately for ODT |
| Input materials | Reference Input Kit, with deviations permitted | Existing `LOWReadme.md`; individual input methods not yet recorded |
| Content entry method | Created using Writer's interface; exact input method not yet recorded | Existing `LOWReadme.md`; distinguish typing, pasting, importing and template reuse where known |
| AI involvement | Not yet recorded | Record independently of document metadata |
| Prior conversion or resaving | Writer DOCX exports reported; exact save sequence and parent files not yet confirmed | Confirm whether each DOCX was exported from its corresponding ODT and whether any further edits or saves occurred |

**Versioning note:** The value `15.0000` is LibreOffice's OOXML export application-version value, not its installed version. The examined exports report this value alongside the LibreOffice 26.2.1.2 producer string. The difference is consistent with compatibility-oriented export behavior and should not, by itself, be flagged as a metadata inconsistency. LibreOffice's OOXML export implementation is located in `oox/source/core/xmlfilterbase.cxx`; verify the relevant source revision when documenting a source-code-based rule. The separate document compatibility mode in `word/settings.xml` must be extracted independently rather than inferred from `AppVersion`. Do not infer a Microsoft Office installation from this value.

## 2. Collection inventory

The folder contained twenty reference documents at the time of review: ten native ODT files and ten DOCX exports. It also contained the existing `LOWReadme.md`, which is an environment record and is excluded from the reference-document count. Feature categories and corresponding pairs below are inferred from their names and the reference collection plan; unexamined feature details and actual parent-child relationships still require confirmation.

| Filename | Proposed test category | Bytes | Git blob SHA-1 |
|---|---|---:|---|
| `Blank.odt` | W01 — blank document, native | 7,645 | `55f603a920fab7f28ca8ef53d7a4275bdc5075f0` |
| `Blank LOW.docx` | W01 — blank document, DOCX export | 5,019 | `dc2cdc1218e262121bc06ba32d7210f2d62bf921` |
| `Plain Text.odt` | W02 — plain text, native | 28,454 | `a0b72efd16932082f2b7f00d2f74e53394623ed9` |
| `Plain Text LOW.docx` | W02 — plain text, DOCX export | 5,803 | `558e73b79cc032ef3c2268725110b3f6ff0b26b4` |
| `Formatted_Text.odt` | W03 — formatted text, native | 29,822 | `35e6cf85c0c8ec419da01890e540a6b8406e71ac` |
| `Formatted_Text LOW.docx` | W03 — formatted text, DOCX export | 5,952 | `0b80727a318289b7acf158c626185e647ebc3e47` |
| `Styles.odt` | W04 — styles, native | 32,257 | `f4c7a0bc64d729e01c99e953be6c5a348047d17f` |
| `Styles LOW.docx` | W04 — styles, DOCX export | 6,650 | `b2b3dac8d5d28f7e25af5d42ad7ecc00ff73bd44` |
| `Tables and Images.odt` | W05 — tables and images, native | 36,121 | `d60680d7568156c993c4c907269eb0196717b80a` |
| `Tables and Images LOW.docx` | W05 — tables and images, DOCX export | 17,750 | `5e8533f1f2bd9a96337f7f887eb593eed5638acf` |
| `Page Layout.odt` | W06 — page layout, native | 29,828 | `103de3f4d3abe133d529831f633d11ddc6c02835` |
| `Page Layout LOW.docx` | W06 — page layout, DOCX export | 6,299 | `71b12964a5f674a01e8159b7ee9443f018216496` |
| `Academic Paper.odt` | W08 — academic paper, native | 30,203 | `d1c55a3aac21c0a516d5134a0f4e76bcf389b245` |
| `Academic Paper LOW.docx` | W08 — academic paper, DOCX export | 6,869 | `122522c750c2051241358f2f95d32bae972378a2` |
| `Review.odt` | W10 — review / tracked changes, native | 29,931 | `d66ba228f95549a6e512ae671c78c595a8bbfea4` |
| `Review LOW.docx` | W10 — review / tracked changes, DOCX export | 6,863 | `88418dfb3e122ab4f617dc7d9129344928e41fbc` |
| `Review Accepted LOW.odt` | W10 — accepted revisions variant, native | 29,085 | `0608d1eaf999d3f6d77baa96094eea586afb096a` |
| `Review Accepted LOW.docx` | W10 — accepted revisions variant, DOCX export | 6,699 | `806ee46e0bd2658902504d6270949a27503d6899` |
| `Advanced.odt` | W12 — advanced features, native | 41,016 | `1af91cd50d492511b7011993296617c0586bdc96` |
| `Advanced LOW.docx` | W12 — advanced features, DOCX export | 7,801 | `26099fd5c099770fd6ce58a3571a108117df55a4` |

Git blob identifiers identify the repository objects at the time of review. They are not raw-file SHA-256 hashes. Fingerprint Lab should independently compute SHA-256 for each original file during ingestion.

## 3. Observed candidate fingerprints

The earlier examination retrieved and decompressed four representative files (`Blank.odt`, `Blank LOW.docx`, `Review.odt` and `Review LOW.docx`), verified entry CRC-32 checksums, inspected the ZIP central directory and examined the XML content. The current inventory matches the Git blob identifiers of those previously examined files.

| Characteristic | Blank LOW.docx | Review LOW.docx | Blank.odt | Review.odt |
|---|---|---|---|---|
| Declared producer | LibreOffice 26.2.1.2 | LibreOffice 26.2.1.2 | LibreOffice 26.2.1.2 | LibreOffice 26.2.1.2 |
| Declared `AppVersion` | 15.0000 | 15.0000 | N/A | N/A |
| ZIP entries (including directory entries) | 10 | 11 | 9 | 9 |
| ZIP host system code | 0 (all 10) | 0 (all 11) | 0 (all 9) | 0 (all 9) |
| ZIP compression | Deflate (all 10) | Deflate (all 11) | 3 stored, 6 Deflate | 3 stored, 6 Deflate |
| `word/webSettings.xml` present | No | No | N/A | N/A |
| `docProps/thumbnail.emf` present | No | No | N/A | N/A |
| `Thumbnails/thumbnail.png` present | No | No | Yes | Yes |
| `w:rsid*` attribute occurrences in main document XML | 0 | 0 | N/A | N/A |
| Insertion elements in main document XML | 0 | 2 (`w:ins`) | 0 | 2 (`text:insertion`) |
| Deletion elements in main document XML | 0 | 4 (`w:del`) | 0 | 4 (`text:deletion`) |
| Comment indicator elements | 0 | 1 (`w:commentRangeStart`) | 0 | 1 (`office:annotation`) |

Both examined DOCX main document XML parts begin with:

```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
```

Both examined ODT main content XML parts begin with:

```xml
<?xml version="1.0" encoding="UTF-8"?>
```

The reviewed revision-bearing DOCX contains `word/comments.xml` but does not contain the following optional Word comment-related components observed in the corresponding Microsoft Word review reference:

- `word/commentsExtended.xml`
- `word/commentsIds.xml`
- `word/commentsExtensible.xml`
- `word/people.xml`

The blank Writer DOCX's ZIP central-directory entry order starts with `word/document.xml`, `word/styles.xml`, `word/settings.xml`, and `word/fontTable.xml`. In contrast, the examined Microsoft Word blank document begins with `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`, and `word/_rels/document.xml.rels`.

The two examined ODT files contain the following nine package entries:

- `mimetype`
- `manifest.rdf`
- `Configurations2/`
- `styles.xml`
- `settings.xml`
- `meta.xml`
- `Thumbnails/thumbnail.png`
- `content.xml`
- `META-INF/manifest.xml`

These are candidate characteristics of this collection, not validated universal LibreOffice Writer identifiers. The ODT package structure reflects the OpenDocument format itself and is not unique to LibreOffice. Producer labels can be edited, and package order, revision-session attributes, thumbnails and optional components can change with software versions, features, settings, templates and subsequent processing. ZIP host code 0 also appears in the examined Microsoft Word files; it is not a unique LibreOffice signature or conclusive proof of the operating system. The identical XML declarations in the examined DOCX files from Word and Writer are likewise not discriminatory on their own.

## 4. Training and validation instructions

- Import all twenty files as creator-reported LibreOffice Writer reference documents. Distinguish native ODT saves from DOCX exports. Keep the environment label provisional until the installed software information and workflow are confirmed independently.
- Extract features from original bytes without modifying the source files. Retain raw observations, parser and rule versions, and hashes.
- Compare Writer DOCX exports with the corresponding Microsoft Word DOCX files using the same feature extraction engine. Analyze ODT files within a separate format-specific profile. Do not train a classifier to distinguish Word from Writer merely by distinguishing DOCX from ODT.
- Associate the ten proposed ODT/DOCX pairs after verifying their actual lineage with the creator. Treat `Review.odt`, `Review LOW.docx`, `Review Accepted LOW.odt` and `Review Accepted LOW.docx` as potentially related variants; verify their relationship. Keep related derivatives, templates and conversions in the same training or validation partition.
- Record whether other files were independently created or saved from a common parent. Do not count paired native/exported files or accepted-revision variants as independent replicates.
- Store actual software version, raw producer label, OOXML `AppVersion` and document compatibility mode as separate fields. Do not flag the observed `15.0000` export value as inconsistent solely because the reported LibreOffice installation is 26.2.1.2.
- Investigate patterns across all twenty documents before promoting any candidate fingerprint to a rule. Test against independent Writer documents, other LibreOffice versions, other ODF and OOXML producers, and conversion workflows such as Writer DOCX opened and resaved in Microsoft Word and Word DOCX opened and resaved in Writer.
- Preserve distinctions between creator-reported ground truth, extracted metadata, observed structural characteristics and validated inference. None of these markers alone proves exclusive use of Writer, content authorship, or absence of AI assistance.

## 5. Environment confirmation (complete once)

Open LibreOffice Writer and go to **Help > About LibreOffice**. Copy the version and full Build ID, and record the operating system, architecture and other available environment information. The creator's existing `LOWReadme.md` already records LibreOffice 26.2.1.2, Windows 64-bit and creation using Writer's interface. If these documents were created before an application update, record the creation-time installation details if available rather than substituting the current version. Record unknown values as unknown.

```text
LibreOffice product / edition: LibreOffice Writer
LibreOffice version: 26.2.1.2 (creator-reported)
Exact Build ID:
Installation source / distribution:
Architecture: x86-64 (creator-reported and consistent with metadata)
Operating system / version / build: Windows, 64-bit; exact version/build pending
Date of environment verification:
Creation-time version confirmed? (yes / no / unknown):
Creation workflow / input method: Writer interface; exact content entry method pending
Native format: ODT
Export format: DOCX
DOCX export filter / compatibility settings:
ODF version / save settings:
Template or prior document reuse:
ODT-to-DOCX pair lineage and subsequent saves:
AI involvement:
Known deviations from Reference Input Kit:
Additional notes:
```

Retain an About LibreOffice screenshot if possible, redacting personal or identifying information before putting it in a public repository. If the application updates, assign a new environment ID to new reference documents rather than retroactively changing this one.

## 6. Evidence scope and limitations

The full folder inventory and the creator's existing `LOWReadme.md` were checked; detailed internal observations in this README come from the four representative files named above. The remaining sixteen reference documents have not been individually inspected for this record. The existing creator-reported version is consistent with the examined producer metadata, but the exact installed Build ID, Windows version/build, per-document compatibility settings, individual creation lineage, and independent validation accuracy have not been established. The file inventory and observed fingerprints should be reverified at ingestion. No repository changes have been made by this review.
