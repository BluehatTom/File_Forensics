import {escapeHtml as esc} from './evidence-utils.js';
const features={
 types:['Chart type','Different chart types require different XML structures.'],
 quoteStyle:['XML declaration quote style','A serializer convention. Single and double quotes are both valid and not unique to a producer.'],
 standalone:['Standalone declaration','A declaration option; omission alone does not indicate an invalid file or a particular producer.'],
 namespaceDeclarations:['Namespace declarations','Total declaration count, including the root and descendants.'],
 localNamespaceDeclarations:['Namespaces declared below the root','Repeated local declarations can help compare serializers, but legal namespace placement is not unique to a library.'],
 microsoftNamespaces:['Microsoft extension namespaces','Shows extension vocabularies declared in the XML, not necessarily used. Presence or absence depends on features, versions and later saves.'],
 rgbColors:['Explicit RGB color elements','Counts direct color choices. Manual formatting can produce them; counts also depend on chart type.'],
 themeColors:['Theme color elements','Counts theme-linked color choices. A different count may reflect ordinary formatting.'],
 styles:['Style elements','Counts style-related XML elements, including extensions. Versions and chart options affect this.'],
 series:['Data series','Series counts depend on the data and chart type, not just the producing software.'],
 references:['Worksheet reference elements','Counts string and number reference containers. References and literal values are chart-construction choices.'],
 caches:['Cached data containers','Counts stored chart values. Cached values are common and are not evidence of AI use.'],
 textProperties:['Text formatting containers','Counts explicit chart text formatting. Defaults, formatting and chart type can explain differences.'],
 printSettings:['Chart print settings','An optional structure; its absence alone does not identify a producer.'],
 literalSeriesNames:['Literal series names','A label stored directly rather than linked to a worksheet cell. This can reflect normal chart editing or programmatic construction.']
};
const display=v=>Array.isArray(v)?(v.length?v.join(', '):'None'):String(v??'Not recorded');
function table(c,contextual){return '<h4>'+esc(c.sourceName+' — '+c.path)+'</h4>'+(contextual?'<p><b>Different chart type — exploratory comparison only.</b> '+esc(c.caveat||'This is not an equivalent native baseline.')+'</p>':'')+'<div class="table-wrap"><table><thead><tr><th>Characteristic</th><th>Uploaded chart</th><th>Supplied native reference</th><th>How to interpret</th></tr></thead><tbody>'+c.differences.map(d=>'<tr><td>'+esc(features[d.characteristic]?.[0]||d.characteristic)+'</td><td>'+esc(display(d.uploaded))+'</td><td>'+esc(display(d.reference))+'</td><td>'+esc(features[d.characteristic]?.[1]||'Measured difference only; consider the chart options and editing history.')+'</td></tr>').join('')+'</tbody></table></div>'+(c.differences.length?'':'<p>No differences in these measured features. This is not an exact XML match.</p>');}
export function chartComparisonsHtml(observed,collapsible=false){const primary=(observed.comparisons||[]).map(c=>table(c,false)).join('');const context=(observed.contextualComparisons||[]).map(c=>table(c,true)).join('');return primary+(context?(collapsible?'<details class="panel"><summary>Different chart type — exploratory comparison only</summary>'+context+'</details>':context):'');}
