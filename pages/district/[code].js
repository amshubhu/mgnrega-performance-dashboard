import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function DistrictPage(){
  const router = useRouter()
  const { code } = router.query
  const [data, setData] = useState(null)
  const [lang,setLang] = useState('hi')

  useEffect(()=>{
    if (!code) return
    fetch(`/api/district?code=${code}`).then(r=>r.json()).then(d=>{
      setData(d)
    }).catch(e=>{
      console.error(e)
    })
  },[code])

  const speak = (text) => {
    if (typeof window === 'undefined') return
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = lang==='hi'?'hi-IN':'en-IN'
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(u)
    }
  }

  if (!data) return <div style={{padding:20}} className="container card">Loading...</div>

  const latest = data.latest
  const name = lang==='hi' ? data.name_hi : data.name_en

  const trendText = data.trend.map(t => `${t.month}/${t.year}: ${t.jobs} लोग`).join(', ')

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="app-title">{name}</div>
          <div className="note">अंतिम अपडेट: {new Date(data.last_updated).toLocaleDateString()}</div>
        </div>
        <div>
          <button className="lang-btn" onClick={()=>setLang(lang==='hi'?'en':'hi')}>
            {lang==='hi' ? 'English' : 'हिन्दी'}
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12}}>
          <div style={{fontWeight:700}}>{lang==='hi'?'मुख्य संकेतक':'Key indicators'}</div>
          <button className="small" onClick={()=>speak(lang==='hi'?`इसे ${name} के लिए पढ़ें`: `Read for ${name}`)}>▶</button>
        </div>

        <div className="big-tiles">
          <div className="tile">
            <div className="num">{latest.jobs}</div>
            <div className="label">{lang==='hi'?'नौकरी मिली (इस महीने)':'Jobs (this month)'}</div>
          </div>
          <div className="tile">
            <div className="num">₹{(latest.wages/100000).toFixed(1)}L</div>
            <div className="label">{lang==='hi'?'कुल मजदूरी':'Total wages'}</div>
          </div>
          <div className="tile">
            <div className="num">{latest.workdays}</div>
            <div className="label">{lang==='hi'?'वर्क-डेज़':'Workdays'}</div>
          </div>
        </div>

        <div style={{marginTop:14}}>
          <div style={{fontWeight:700, marginBottom:8}}>{lang==='hi'?'रुझान (पिछले महीने)':'Trend (last months)'}</div>
          <div className="note">{data.trend.map(t=> `${t.month}/${t.year}: ${t.jobs} लोग`).join(' • ')}</div>
        </div>

        <div style={{marginTop:12}}>
          <div style={{fontWeight:700, marginBottom:8}}>{lang==='hi'?'क्या मतलब है?' : 'What it means'}</div>
          <div className="note">
            {lang==='hi' ?
              'नौकरी = कितने लोगों को काम मिला। मजदूरी = कुल भुगतान। वर्क-डेज़ = कुल कार्य-दिवस।' :
              'Jobs = number of people who got work. Wages = total payment. Workdays = total days of work.'}
          </div>
        </div>

        <div style={{marginTop:12}}>
          <button className="button" onClick={()=>speak(lang==='hi'?`${name} में इस महीने ${latest.jobs} लोगों को काम मिला और कुल मजदूरी ${Math.round(latest.wages)} रुपये रही`:
            `${name} had ${latest.jobs} jobs this month and total wages ${Math.round(latest.wages)} rupees`
          )}>
            {lang==='hi'?'ऑडियो में सुनें':'Play audio'}
          </button>
        </div>

      </div>

      <div style={{textAlign:'center', marginTop:14}}>
        <Link href="/" className="note">← {lang==='hi'?'वापस':'Back'}</Link>
      </div>
    </div>
  )
}
