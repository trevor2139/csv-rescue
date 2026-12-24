function parse(text) {
  text = text.replace(/^\uFEFF/,'')
  const rows = []
  let row = [], field = '', quoted = false, closed = false
  function finish() {
    row.push(field)
    field = ''
    closed = false
  }
  for (let i=0;i<text.length;i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') field += c
      else if (text[i+1] === '"') { field += '"'; i++ }
      else { quoted = false; closed = true }
    } else if (c === ',') finish()
    else if (c === '\n' || c === '\r') {
      finish()
      rows.push(row)
      row = []
      if (c === '\r' && text[i+1] === '\n') i++
    } else if (closed) throw Error('Unexpected text after closing quote')
    else if (c === '"') {
      if (field) throw Error('Unexpected quote')
      quoted = true
    } else field += c
  }
  if (quoted) throw Error('Unclosed quote')
  if (field || row.length || closed) { finish(); rows.push(row) }
  if (!rows.length || rows[0].every(s=>!s.trim())) throw Error('Missing header')
  return rows
}

function preview(rows, options) {
  const seen = new Set()
  return rows.map((before,i)=>{
    const after = before.map(s=>{
      if (options.trim) s = s.trim()
      if (options.normalize) s = s.normalize('NFC').replace(/[ \t]+/g,' ')
      return s
    })
    const key = JSON.stringify(after)
    let action = key === JSON.stringify(before) ? 'Keep' : 'Edit'
    if (i && options.blank && after.every(s=>!s.trim())) action = 'Drop blank'
    else if (i && options.unique && seen.has(key)) action = 'Drop duplicate'
    else if (i) seen.add(key)
    return {before,after,action}
  })
}

function serialize(plan) {
  return plan.filter(r=>!r.action.startsWith('Drop')).map(r=>
    r.after.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')
  ).join('\r\n')+'\r\n'
}
