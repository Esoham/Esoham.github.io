'use strict';
const data = [{"part_number":"P-999","revision":"A","location":"MRB","erp_qty":null,"counted_qty":6,"min_qty":null,"variance":null,"below_minimum":null,"status":"Unlisted stock"},{"part_number":"P-611","revision":"D","location":"LINE-1","erp_qty":12,"counted_qty":null,"min_qty":5,"variance":null,"below_minimum":null,"status":"Count missing"},{"part_number":"P-310","revision":"A","location":"A2","erp_qty":10,"counted_qty":0,"min_qty":6,"variance":-10,"below_minimum":1,"status":"Shortage"},{"part_number":"P-100","revision":"A","location":"A1","erp_qty":47,"counted_qty":43,"min_qty":15,"variance":-4,"below_minimum":0,"status":"Shortage"},{"part_number":"P-1200","revision":"A","location":"MRB","erp_qty":18,"counted_qty":15,"min_qty":0,"variance":-3,"below_minimum":0,"status":"Shortage"},{"part_number":"P-410","revision":"B","location":"A3","erp_qty":16,"counted_qty":18,"min_qty":8,"variance":2,"below_minimum":0,"status":"Overage"},{"part_number":"P-520","revision":"A","location":"B1","erp_qty":4,"counted_qty":4,"min_qty":10,"variance":0,"below_minimum":1,"status":"Low stock"},{"part_number":"P-700","revision":"B","location":"A2","erp_qty":0,"counted_qty":0,"min_qty":4,"variance":0,"below_minimum":1,"status":"Low stock"},{"part_number":"P-1200","revision":"B","location":"LINE-1","erp_qty":30,"counted_qty":30,"min_qty":12,"variance":0,"below_minimum":0,"status":"Matched"},{"part_number":"P-200","revision":"C","location":"B1","erp_qty":20,"counted_qty":20,"min_qty":8,"variance":0,"below_minimum":0,"status":"Matched"},{"part_number":"P-810","revision":"C","location":"A3","erp_qty":7,"counted_qty":7,"min_qty":4,"variance":0,"below_minimum":0,"status":"Matched"},{"part_number":"P-920","revision":"A","location":"B2","erp_qty":21,"counted_qty":21,"min_qty":10,"variance":0,"below_minimum":0,"status":"Matched"},{"part_number":"P-975","revision":"B","location":"B2","erp_qty":14,"counted_qty":14,"min_qty":5,"variance":0,"below_minimum":0,"status":"Matched"}];
const id = (name) => document.getElementById(name);
const search = id('search'), status = id('status'), bin = id('location');
const exportButton = id('export'), reset = id('reset'), tbody = id('rows');
const guidance = Object.freeze({
  'Unlisted stock':'Verify part, revision, and bin; check transfers and receipts.',
  'Count missing':'Count the listed bin before classifying any variance.',
  'Shortage':'Recount; check issues, transfers, and receipts before adjusting.',
  'Overage':'Recount; check unapplied receipts and the recorded bin.',
  'Low stock':'Check demand and open orders before replenishing.',
  'Matched':'No count action needed.'
});
let visible = [];
for (const value of Object.keys(guidance)) status.add(new Option(value,value));
for (const value of [...new Set(data.map(r=>r.location))].sort()) bin.add(new Option(value,value));
function element(tag, value, className) {
  const item = document.createElement(tag);
  item.textContent = value;
  if(className) item.className = className;
  return item;
}
function render(note) {
  const query = search.value.trim().toUpperCase();
  visible = data.filter(r => (!query || [r.part_number,r.location,r.revision].some(v=>v.includes(query))) &&
    (!status.value || r.status === status.value) && (!bin.value || r.location === bin.value));
  tbody.replaceChildren();
  for(const r of visible) {
    const row = document.createElement('tr');
    const cells = [r.part_number+' / '+r.revision,r.location,r.erp_qty??'Not listed',r.counted_qty??'Not counted',
      r.variance===null?'—':(r.variance>0?'+':'')+r.variance];
    for (const value of cells) row.append(element('td',value));
    const statusCell = document.createElement('td');
    statusCell.append(element('span',r.status,'badge '+r.status.toLowerCase().replaceAll(' ','-')));
    row.append(statusCell,element('td',guidance[r.status]));
    tbody.append(row);
  }
  if (!visible.length) {
    const row = document.createElement('tr'), cell = element('td','No matching records. Try resetting the filters.','empty');
    cell.colSpan = 7; row.append(cell); tbody.append(row);
  }
  id('result').textContent = visible.length+' of '+data.length+' records shown.'+(note?' '+note:'');
  exportButton.disabled = !visible.length;
}
for (const control of [search,status,bin,reset,...document.querySelectorAll('[data-example]')]) control.disabled=false;
search.addEventListener('input', ()=>render());
for (const control of [status,bin]) control.addEventListener('change',()=>render());
function clear() { search.value=''; status.value=''; bin.value=''; }
reset.addEventListener('click',()=>{ clear(); render(); });
for(const button of document.querySelectorAll('[data-example]')) button.addEventListener('click',()=>{
  clear();
  const zero = button.dataset.example==='zero';
  search.value=zero?'P-310':'P-611';
  render(zero?'P-310 was physically counted at zero: 10 units short.':'P-611 has no count: the variance stays unknown.');
});
exportButton.addEventListener('click',()=>{
  const lines = [['part_number','revision','location','erp_qty','counted_qty','min_qty','variance','below_minimum','status','next_step'],
    ...visible.map(r=>[r.part_number,r.revision,r.location,r.erp_qty,r.counted_qty,r.min_qty,r.variance,r.below_minimum===null?null:Boolean(r.below_minimum),r.status,guidance[r.status]])];
  const csv=lines.map(fields=>fields.map(value=>'"'+String(value??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=element('a',''); link.href=url; link.download='changeguard-fictional-inventory.csv';
  document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
});
render();
