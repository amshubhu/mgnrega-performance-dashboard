import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  const { code } = req.query
  const f = path.join(process.cwd(), 'public', 'sample_data.json')
  const raw = fs.readFileSync(f)
  const data = JSON.parse(raw)
  const district = data.districts.find(d => d.code === code)
  if (!district) {
    return res.status(404).json({ error: 'District not found' })
  }
  const months = district.monthly.slice(-6)
  const latest = months[months.length-1]
  res.status(200).json({
    code: district.code,
    name_hi: district.name_hi,
    name_en: district.name_en,
    latest,
    trend: months,
    last_updated: data.last_updated
  })
}
