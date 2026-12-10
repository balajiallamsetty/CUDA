import fs from 'node:fs/promises';
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
const wb=Workbook.create(), data=JSON.parse(await fs.readFile(new URL('sheets.json',import.meta.url),'utf8'));
let index=0;
for(const [name,rows] of Object.entries(data)){
 const sh=wb.worksheets.add(name);sh.getRange('A1').values=[[name]];
 sh.getRange('A1').format.font={bold:true,size:14,color:'#4F46E5'};
 const range=sh.getRangeByIndexes(2,0,rows.length,rows[0].length);
 range.values=rows;range.format.wrapText=true;range.format.rowHeight=54;
 for(let c=0;c<rows[0].length;c++){
 const width=Math.max(13,Math.min(57,Math.max(...rows.map(r=>String(r[c]).length))*.78));
 sh.getRangeByIndexes(2,c,rows.length,1).format.columnWidth=width;
 }
 sh.tables.add(range.address.split('!').at(-1),true,'AuditTable'+(++index));
 const head=sh.getRangeByIndexes(2,0,1,rows[0].length);head.format.fill='#1E293B';head.format.font={color:'#FFFFFF',bold:true};head.format.rowHeight=30;
 sh.freezePanes.freezeRows(3);
 if(name==='Master Issue Register'){
 sh.getRange('N4:N11').dataValidation={rule:{type:'list',values:['Open','In progress','Ready to verify','Closed']}};
 for(let i=1;i<rows.length;i++)sh.getRange('G'+(i+3)).format.fill=rows[i][6]==='Medium'?'#FDE9B0':'#DBEAFE';
 }
 if(name==='Executive Dashboard')sh.getRange('B8').formulas=[["=COUNTA('Master Issue Register'!A4:A11)"]];
}
const file=await SpreadsheetFile.exportXlsx(wb);await file.save(new URL('Audit-tracker.xlsx',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1'));
