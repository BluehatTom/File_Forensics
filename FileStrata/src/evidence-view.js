import {escapeHtml as esc,snippetHtml} from './evidence-utils.js';
import {rationale} from './fingerprints.js';
import {chartComparisonsHtml} from './chart-view.js';
export const productionHelp=`<details class="panel help-panel"><summary>How to interpret production evidence</summary>
<h3>Serializer comparison</h3><p>A serializer is the software routine that writes XML text: quotation marks, declarations, namespace placement, whitespace, and empty tags. Comparing these choices can reveal a shared writing process. They do not by themselves identify an application or AI use. Single and double quotes are both valid XML.</p>
<h3>What the evidence labels mean</h3><p><b>Direct observation:</b> a recorded value, count or exact hash comparison. <b>Documented association:</b> a behavior documented for some software, but not necessarily unique. <b>Supporting indicator:</b> context for investigation, not a verdict. <b>Structural inconsistency:</b> two recorded structures disagree. Absence of a match means only that this small database has no match.</p>
<h3>Spreadsheet charts</h3><p>Review declaration/quote style, locally repeated namespaces, extension namespaces, style elements, theme versus RGB colors, series references, cached values and print settings together. FileStrata names the native chart used for comparison and checks chart type. If no same-type native chart exists, it explicitly says that a native deviation cannot be established.</p>
<p>Your proposed “looks more like programmatic output” conclusion is a hypothesis to investigate, not an automatic rule. It needs equivalent native controls and consideration of chart type, software version, formatting and later editing. Several characteristics may come from one serializer and must not be counted as independent votes.</p>
<h3>Component fingerprints</h3><p>An exact SHA-256 match means the complete original component bytes match the named reference. A match to an AI-workflow example with differences from a native control is a specific corpus result—not proof that the component is AI-exclusive. A different hash may reflect a single whitespace change. Native control labels and example origins are supplied by the user; software versions are not independently verified.</p>
<p>Highlighting identifies the XML supporting a recorded observation. It does not mark invalid or malicious code. Hash matches apply to a whole component; no single token proves them. An omitted element has no source text to highlight.</p></details>`;
const refsTable=(refs,status)=>'<div class="table-wrap"><table><thead><tr><th>Supplied example</th><th>Component</th><th>Origin / result</th></tr></thead><tbody>'+refs.map(r=>'<tr><td>'+esc(r.sourceName)+'</td><td class="path">'+esc(r.path)+'</td><td>'+esc(r.sourceClass||'Unverified source')+'<br><b>'+esc(r.status||status)+'</b>'+(r.sameSource?' · same source file':'')+'</td></tr>').join('')+'</tbody></table></div>';
export function findingBody(f){
 let html='<p><b>What this means:</b> '+esc(rationale(f))+'</p>';
 if(f.ruleId==='COMPONENT-SHA256'){
  html+='<h4>Exact matches to other supplied examples</h4>'+(f.observed.exactMatches.length?refsTable(f.observed.exactMatches,'Exact SHA-256 match'):'<p>No other supplied example matches these component bytes.</p>');
  if(f.observed.selfMatches.length)html+='<h4>Registered original — not independent corroboration</h4>'+refsTable(f.observed.selfMatches,'Self-match');
  html+='<h4>Native Microsoft comparison</h4>'+(f.observed.nativeComparisons?.length?refsTable(f.observed.nativeComparisons):'<p>No native reference for this component family.</p>');
  html+='<p class="hash">Uploaded component SHA-256: '+esc(f.sha256)+'</p><p>Exact matches concern the whole component. First-difference excerpts below only locate byte-content differences; they are not proof of suspicious production.</p>';
 }
 if(f.ruleId==='CHART-COMPARE')html+=chartComparisonsHtml(f.observed,true);
 html+=(f.snippets||[]).map(snippetHtml).join('');
 return html;
}
export function findingCard(f){return '<article class="finding"><h3>'+esc(f.rule?.name||f.kind)+'</h3><p class="path">'+esc(f.classification||'Direct observation')+' · '+esc(f.path)+'</p>'+findingBody(f)+'<details><summary>Technical method, provenance and limitations</summary><pre>'+esc(JSON.stringify(f,null,2))+'</pre></details></article>';}
