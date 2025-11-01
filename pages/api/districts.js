import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  const f = path.join(process.cwd(), 'public', 'sample_data.json')
  const raw = fs.readFileSync(f)
  const data = JSON.parse(raw)
  const districts = data.districts.map(d => ({
    code: d.code,
    name_hi: d.name_hi,
    name_en: d.name_en
  }))
  res.status(200).json({ state: data.state, last_updated: data.last_updated, districts })
}
