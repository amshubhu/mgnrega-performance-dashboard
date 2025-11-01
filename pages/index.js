import { useEffect, useState } from 'react'
import Router from 'next/router'

export default function Home() {
  const [lang, setLang] = useState('hi')
  const [districts, setDistricts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(()=> {
    fetch('/api/districts').then(r=>r.json()).then(d=>{
      setDistricts(d.districts || [])
      setLoading(false)
    })
  },[])

  const speak = (text) => {
    if (typeof window === 'undefined') return
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(u)
    }
  }

  const useLocation = () => {
    if (!navigator.geolocation) {
      alert(lang==='hi' ? 'आपका ब्राउज़र लोकेशन सपोर्ट नहीं करता' : 'Geolocation not supported')
      return
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude, lon = pos.coords.longitude
      // simple nearest district by distance (since we have coordinates in sample)
      const r = await fetch('/api/districts')
      const dd = await r.json()
      let best = null, bestDist=1e9
      // fetch full sample to read lat/lon
      const raw = await fetch('/public/sample_data.json')
      const all = await raw.json()
      for (let d of all.districts) {
        const dx = d.lat - lat, dy = d.lon - lon
        const dist = dx*dx + dy*dy
        if (dist < bestDist) { bestDist = dist; best = d }
      }
      if (best) {
        speak(lang==='hi' ? `आपका जिला ${best.name_hi} लगता है` : `Your district seems ${best.name_en}`)
        Router.push(`/district/${best.code}`)
      } else {
        alert(lang==='hi' ? 'जिला नहीं मिला' : 'District not found')
      }
    }, (err)=>{
      alert(lang==='hi' ? 'लोकेशन नहीं मिला' : 'Could not get location')
    }, {timeout:10000})
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="app-title">MGNREGA जिला परफॉर्मेंस</div>
          <div className="note">राज्य: उत्तर प्रदेश • आसान हिंदी इंटरफ़ेस</div>
        </div>
        <div>
          <button className="lang-btn" onClick={()=> setLang(lang==='hi'?'en':'hi')}>
            {lang==='hi' ? 'English' : 'हिन्दी'}
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{marginBottom:10}}>
          <input className="search-input" placeholder={lang==='hi'?'जिला का नाम खोजें...':'Search district...'}
            value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div className="controls">
          <button className="button small" onClick={useLocation}>{lang==='hi'?'मेरा जिला ढूँढो':'Find my district'}</button>
          <div style={{flex:1}}></div>
          <button className="button small" onClick={()=>speak(lang==='hi'?'यहाँ अपना जिला चुनें':'Choose your district here')}>{lang==='hi'?'सुनें':'Audio'}</button>
        </div>

        <div className="list-districts">
          {loading ? <div className="note">Loading...</div> :
            districts.filter(d => {
              const q = search.trim().toLowerCase()
              if (!q) return true
              return d.name_hi.toLowerCase().includes(q) || d.name_en.toLowerCase().includes(q)
            }).map(d=> (
              <button key={d.code} className="district-btn" onClick={()=> Router.push(`/district/${d.code}`)}>
                <div style={{fontWeight:700}}>{lang==='hi'?d.name_hi:d.name_en}</div>
                <div style={{fontSize:12,color:'#666'}}>{d.code}</div>
              </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{fontWeight:700, marginBottom:8}}>{lang==='hi' ? 'कैसे काम करता है' : 'How it works'}</div>
        <div className="note">
          {lang==='hi' ?
            'डेटा sample है। असली प्रोजेक्ट में data.gov.in से ETL चलेगा और डेटाबेस में सेव होगा।' :
            'This demo uses sample data. In production we pull data.gov.in and store in DB.'}
        </div>
      </div>

      <div className="footer">Demo • Local & Vercel deploy ready</div>
    </div>
  )
}
