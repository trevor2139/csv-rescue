const $ = id => document.getElementById(id)
let rows, plan, applied, offset, ticket = 0
function draw() {
  $('body').replaceChildren()
  plan.slice(offset,offset+50).forEach(({action,before,after},i)=>{
    const tr = $('body').insertRow()
    tr.className = action.split(' ')[0].toLowerCase()
    for (const v of [offset+i+1,action,JSON.stringify(before),
         action.startsWith('Drop') ? '—' : JSON.stringify(after)])
      tr.insertCell().textContent = v
  })
  $('prev').disabled = !offset
  $('next').disabled = offset+50 >= plan.length
  $('page').textContent = plan.length ? (offset+1)+'–'+Math.min(offset+50,plan.length) : ''
}
function update() {
  applied = null
  $('save').disabled = true
  $('apply').disabled = !rows
  offset = 0
  const options = Object.fromEntries([...document.querySelectorAll('[type=checkbox]')].map(x=>[x.id,x.checked]))
  plan = rows ? preview(rows,options) : []
  draw()
  if (!rows) return
  const edits = plan.filter(r=>r.action==='Edit').length
  const drops = plan.filter(r=>r.action.startsWith('Drop')).length
  const ragged = rows.filter(r=>r.length!==rows[0].length).length
  $('summary').textContent = rows.length+' rows including header · '+edits+' edits · '+drops+' removals · '+ragged+' uneven rows'
}
async function openCSV(file) {
  const current = ++ticket
  rows = null
  update()
  $('summary').textContent = 'Reading…'
  try {
    const data = await file.arrayBuffer()
    if (current !== ticket) return
    rows = parse(new TextDecoder('utf-8',{fatal:true}).decode(data))
    update()
  } catch (e) {
    if (current === ticket) $('summary').textContent = e.message
  }
}
$('file').onchange = e => {if(e.target.files.length) openCSV(e.target.files[0])}
$('sample').onclick = () => openCSV(new Blob(['Name,City,Code\n Alex ,New  York,001\nAlex,New York,001\n,,\n"Lee, Jo",Montréal,003']))
for (const box of document.querySelectorAll('[type=checkbox]')) box.onchange = update
$('next').onclick = () => { offset+=50; draw() }
$('prev').onclick = () => { offset-=50; draw() }
$('apply').onclick = () => {
  applied = new Blob([serialize(plan)],{type:'text/csv;charset=utf-8'})
  $('save').disabled = false
  $('apply').disabled = true
  $('summary').textContent += ' · Applied to copy'
}
$('save').onclick = () => {
  const a = document.createElement('a')
  a.download = 'cleaned.csv'
  a.href = URL.createObjectURL(applied)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
