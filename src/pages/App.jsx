import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'
import { PLAN_LIMITS, getPlan, generatePDF } from '../lib/utils'
import {
  Building2, LogOut, History, Plus, Upload, X, Download,
  ChevronRight, ChevronLeft, Loader2, TrendingUp, AlertCircle
} from 'lucide-react'

const TIPOS = ['Departamento', 'Casa', 'PH', 'Terreno', 'Local comercial', 'Oficina']
const AMENITIES = ['Cochera', 'Piscina', 'Quincho', 'Jardín', 'Balcón', 'Terraza', 'Seguridad 24h', 'SUM', 'Gimnasio', 'Laundry', 'Vista al río']
const LOADING_MSGS = [
  'Analizando ubicación y mercado...',
  'Procesando fotos con visión IA...',
  'Comparando con propiedades similares...',
  'Calculando rangos de precio...',
  'Redactando informe de valuación...',
]

function Chip({ label, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm border transition-all ${selected
        ? 'bg-gray-900 text-white border-gray-900'
        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
      }`}
    >
      {label}
    </button>
  )
}

function StepBar({ current }) {
  const steps = ['Propiedad', 'Fotos', 'Detalles', 'Resultado']
  return (
    <div className="flex gap-1 mb-6">
      {steps.map((s, i) => (
        <div key={i} className="flex-1">
          <div className={`h-1 rounded-full transition-all ${i <= current ? 'bg-gray-900' : 'bg-gray-100'}`} />
          <div className={`text-xs mt-1.5 ${i === current ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>{s}</div>
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [view, setView] = useState('valuacion') // 'valuacion' | 'historial'

  // Form state
  const [tipo, setTipo] = useState('Departamento')
  const [barrio, setBarrio] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [calle, setCalle] = useState('')
  const [supCubierta, setSupCubierta] = useState('')
  const [supDesc, setSupDesc] = useState('')
  const [supTerreno, setSupTerreno] = useState('')
  const [ambientes, setAmbientes] = useState('')
  const [dormitorios, setDormitorios] = useState('')
  const [banos, setBanos] = useState('')
  const [antiguedad, setAntiguedad] = useState('')
  const [estado, setEstado] = useState('')
  const [amenities, setAmenities] = useState([])
  const [adicional, setAdicional] = useState('')
  const [photos, setPhotos] = useState([])

  // Result state
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [result, setResult] = useState(null)
  const [historial, setHistorial] = useState([])
  const [historialLoading, setHistorialLoading] = useState(false)
  const [planError, setPlanError] = useState('')

  const plan = getPlan(user)
  const limits = PLAN_LIMITS[plan]

  useEffect(() => {
    if (!user) navigate('/auth')
  }, [user])

  useEffect(() => {
    if (view === 'historial') loadHistorial()
  }, [view])

  async function loadHistorial() {
    if (!user) return
    setHistorialLoading(true)
    const { data } = await supabase
      .from('valuaciones')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    setHistorial(data || [])
    setHistorialLoading(false)
  }

  async function checkLimit() {
    if (!user) return true
    const startOfMonth = new Date()
    startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)
    const { count } = await supabase
      .from('valuaciones')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', startOfMonth.toISOString())
    return (count || 0) < limits.valuaciones
  }

  function toggleAmenity(a) {
    setAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])
  }

  function handlePhotos(e) {
    const files = Array.from(e.target.files).slice(0, 10 - photos.length)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = ev => setPhotos(prev => [...prev, { name: file.name, data: ev.target.result }])
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  function removePhoto(i) { setPhotos(prev => prev.filter((_, idx) => idx !== i)) }

  async function valuar() {
    if (!barrio || !ciudad) return alert('Completá al menos el barrio y la ciudad.')
    setPlanError('')

    const canProceed = await checkLimit()
    if (!canProceed) {
      setPlanError(`Alcanzaste el límite de ${limits.valuaciones} valuaciones del plan ${plan}. Actualizá tu plan para continuar.`)
      return
    }

    setStep(3)
    setResult(null)
    setLoading(true)

    let msgIdx = 0
    setLoadingMsg(LOADING_MSGS[0])
    const interval = setInterval(() => {
      msgIdx++
      setLoadingMsg(LOADING_MSGS[msgIdx % LOADING_MSGS.length])
    }, 2000)

    const datos = `Tipo: ${tipo}\nUbicación: ${calle ? calle + ', ' : ''}${barrio}, ${ciudad}, Argentina\nSup. cubierta: ${supCubierta || 'no especificado'} m²\nSup. descubierta: ${supDesc || '0'} m²\nSup. terreno: ${supTerreno || '0'} m²\nAmbientes: ${ambientes || 'no especificado'}\nDormitorios: ${dormitorios || 'no especificado'}\nBaños: ${banos || 'no especificado'}\nAntigüedad: ${antiguedad || 'no especificado'}\nEstado: ${estado || 'no especificado'}\nAmenities: ${amenities.length ? amenities.join(', ') : 'ninguno'}\nInfo adicional: ${adicional || 'ninguna'}`

    const messages = []
    const usePhotos = limits.fotos && photos.length > 0

    if (usePhotos) {
      const content = []
      photos.slice(0, 5).forEach((p, i) => {
        const mediaType = p.data.startsWith('data:image/png') ? 'image/png' : p.data.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg'
        content.push({ type: 'image', source: { type: 'base64', media_type: mediaType, data: p.data.split(',')[1] } })
        content.push({ type: 'text', text: `Foto ${i + 1}` })
      })
      content.push({ type: 'text', text: `Datos:\n${datos}` })
      messages.push({ role: 'user', content })
    } else {
      messages.push({ role: 'user', content: `Datos:\n${datos}\n${!limits.fotos ? '(Plan sin análisis de fotos)' : 'Sin fotos subidas.'}` })
    }

    const system = `Sos un experto tasador inmobiliario argentino con profundo conocimiento del mercado de CABA y GBA. Analizá los datos${usePhotos ? ' y fotos' : ''} y devolvé ÚNICAMENTE un JSON válido (sin backticks ni markdown) con esta estructura exacta:
{"precio_central":número,"precio_min":número,"precio_max":número,"precio_m2":número,"zona_referencia":"string","posicion_mercado":"Por debajo del mercado"|"En línea con el mercado"|"Por encima del mercado","confiabilidad":número0-100,"analisis_mercado":"párrafo","factores":[{"tipo":"positivo"|"negativo"|"neutro","texto":"string"}],"observaciones_fotos":"párrafo","recomendaciones":"párrafo"}`

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, system, messages })
      })
      const data = await res.json()
      const raw = data.content.map(b => b.text || '').join('').replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(raw)
      setResult(parsed)

      // Save to Supabase
      if (user) {
        await supabase.from('valuaciones').insert({
          user_id: user.id,
          tipo, barrio, ciudad,
          sup_cubierta: supCubierta || null,
          precio_central: parsed.precio_central,
          precio_min: parsed.precio_min,
          precio_max: parsed.precio_max,
          confiabilidad: parsed.confiabilidad,
          resultado: parsed,
        })
      }
    } catch (err) {
      console.error(err)
      alert('Error al procesar la valuación. Intentá de nuevo.')
      setStep(2)
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }

  function reset() {
    setStep(0); setResult(null); setPhotos([])
    setBarrio(''); setCiudad(''); setCalle('')
    setSupCubierta(''); setSupDesc(''); setSupTerreno('')
    setAmbientes(''); setDormitorios(''); setBanos('')
    setAntiguedad(''); setEstado(''); setAmenities([]); setAdicional('')
  }

  const fmt = n => 'USD ' + Number(n).toLocaleString('es-AR')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 size={20} className="text-gray-900" />
          <span className="font-semibold text-gray-900">ValuarMi</span>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full ml-1 capitalize">{plan}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setView('valuacion'); reset() }} className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${view === 'valuacion' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}>
            <Plus size={15} /> Nueva
          </button>
          <button onClick={() => setView('historial')} className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${view === 'historial' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}>
            <History size={15} /> Historial
          </button>
          <button onClick={signOut} className="text-gray-400 hover:text-gray-600 ml-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <LogOut size={15} />
          </button>
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-4 py-8">

        {/* HISTORIAL */}
        {view === 'historial' && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-5">Mis valuaciones</h2>
            {!limits.historial ? (
              <div className="card text-center py-10">
                <AlertCircle size={32} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-4">El historial está disponible en el plan Pro.</p>
                <button className="btn-primary text-sm py-2 px-5 rounded-xl">Actualizar plan</button>
              </div>
            ) : historialLoading ? (
              <div className="flex justify-center py-12"><Loader2 size={24} className="text-gray-400 animate-spin" /></div>
            ) : historial.length === 0 ? (
              <div className="card text-center py-12 text-gray-400 text-sm">
                No tenés valuaciones guardadas todavía.
              </div>
            ) : (
              <div className="space-y-3">
                {historial.map(h => (
                  <div key={h.id} className="card flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{h.tipo} · {h.barrio}, {h.ciudad}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{new Date(h.created_at).toLocaleDateString('es-AR')}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900 text-sm">{fmt(h.precio_central)}</div>
                      <div className="text-xs text-gray-400">{h.confiabilidad}% confiabilidad</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VALUACION */}
        {view === 'valuacion' && (
          <div>
            {step < 3 && <StepBar current={step} />}

            {planError && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4 text-sm text-red-700">{planError}</div>
            )}

            {/* STEP 0 */}
            {step === 0 && (
              <div className="space-y-4">
                <div className="card">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Tipo de propiedad</div>
                  <div className="flex flex-wrap gap-2">
                    {TIPOS.map(t => <Chip key={t} label={t} selected={tipo === t} onClick={() => setTipo(t)} />)}
                  </div>
                </div>
                <div className="card space-y-3">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Ubicación</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Barrio / Localidad *</label>
                      <input className="input-field" placeholder="Palermo, Ramos Mejía..." value={barrio} onChange={e => setBarrio(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Ciudad / Partido *</label>
                      <input className="input-field" placeholder="CABA, La Matanza..." value={ciudad} onChange={e => setCiudad(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Calle y altura (opcional)</label>
                    <input className="input-field" placeholder="Av. Santa Fe 3200" value={calle} onChange={e => setCalle(e.target.value)} />
                  </div>
                </div>
                <div className="card">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Superficie (m²)</div>
                  <div className="grid grid-cols-3 gap-3">
                    {[['Cubierta', supCubierta, setSupCubierta], ['Descubierta', supDesc, setSupDesc], ['Terreno', supTerreno, setSupTerreno]].map(([label, val, set]) => (
                      <div key={label}>
                        <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                        <input type="number" className="input-field" placeholder="0" min="0" value={val} onChange={e => set(e.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => setStep(1)} className="btn-primary w-full rounded-xl flex items-center justify-center gap-2">
                  Continuar <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="card">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Fotos de la propiedad</div>
                  {!limits.fotos ? (
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 text-center">
                      <p className="text-sm text-gray-500 mb-3">El análisis de fotos está disponible en el plan Pro.</p>
                      <button className="btn-primary text-sm py-2 px-4 rounded-xl">Actualizar plan</button>
                    </div>
                  ) : (
                    <>
                      <label htmlFor="photoInput" className="block border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all">
                        <Upload size={28} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">Hacé clic para subir fotos</p>
                        <p className="text-xs text-gray-400 mt-1">Hasta 10 fotos · JPG, PNG, WEBP</p>
                      </label>
                      <input id="photoInput" type="file" accept="image/*" multiple className="hidden" onChange={handlePhotos} />
                      {photos.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {photos.map((p, i) => (
                            <div key={i} className="relative rounded-xl overflow-hidden aspect-square bg-gray-100">
                              <img src={p.data} alt="" className="w-full h-full object-cover" />
                              <button onClick={() => removePhoto(i)} className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center text-white">
                                <X size={10} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(0)} className="btn-secondary rounded-xl flex items-center gap-1"><ChevronLeft size={16} /> Atrás</button>
                  <button onClick={() => setStep(2)} className="btn-primary flex-1 rounded-xl flex items-center justify-center gap-2">Continuar <ChevronRight size={16} /></button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="card space-y-3">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Características</div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      ['Ambientes', ambientes, setAmbientes, ['1', '2', '3', '4', '5+']],
                      ['Dormitorios', dormitorios, setDormitorios, ['Monoambiente', '1', '2', '3', '4+']],
                      ['Baños', banos, setBanos, ['1', '2', '3+']],
                    ].map(([label, val, set, opts]) => (
                      <div key={label}>
                        <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                        <select className="select-field" value={val} onChange={e => set(e.target.value)}>
                          <option value="">–</option>
                          {opts.map(o => <option key={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ['Antigüedad', antiguedad, setAntiguedad, ['A estrenar', 'Menos de 5 años', '5-10 años', '10-20 años', '20-40 años', 'Más de 40 años']],
                      ['Estado', estado, setEstado, ['Excelente', 'Muy bueno', 'Bueno', 'A reciclar']],
                    ].map(([label, val, set, opts]) => (
                      <div key={label}>
                        <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                        <select className="select-field" value={val} onChange={e => set(e.target.value)}>
                          <option value="">–</option>
                          {opts.map(o => <option key={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Amenities</div>
                  <div className="flex flex-wrap gap-2">
                    {AMENITIES.map(a => <Chip key={a} label={a} selected={amenities.includes(a)} onClick={() => toggleAmenity(a)} />)}
                  </div>
                </div>
                <div className="card">
                  <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Info adicional (opcional)</div>
                  <textarea
                    className="w-full text-sm px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 resize-none"
                    rows={3}
                    placeholder="Refaccionada en 2023, piso de madera, muy luminosa..."
                    value={adicional}
                    onChange={e => setAdicional(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-secondary rounded-xl flex items-center gap-1"><ChevronLeft size={16} /> Atrás</button>
                  <button onClick={valuar} className="btn-primary flex-1 rounded-xl flex items-center justify-center gap-2">
                    <TrendingUp size={16} /> Valuar con IA
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Loading / Result */}
            {step === 3 && (
              <div>
                {loading && (
                  <div className="card text-center py-14">
                    <Loader2 size={36} className="text-gray-400 mx-auto mb-4 animate-spin" />
                    <p className="text-gray-900 font-medium mb-2">Analizando tu propiedad...</p>
                    <p className="text-sm text-gray-400">{loadingMsg}</p>
                  </div>
                )}
                {result && !loading && (
                  <div className="space-y-4">
                    {/* Price card */}
                    <div className="bg-gray-900 rounded-2xl p-6 text-white">
                      <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Valor estimado de mercado</div>
                      <div className="text-4xl font-semibold mb-1">{fmt(result.precio_central)}</div>
                      <div className="text-sm text-gray-400">
                        {fmt(result.precio_min)} — {fmt(result.precio_max)}
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-700">
                        <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                          <span>Confiabilidad del análisis</span>
                          <span>{result.confiabilidad}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-white rounded-full" style={{ width: result.confiabilidad + '%' }} />
                        </div>
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        ['Precio/m²', fmt(result.precio_m2)],
                        ['Zona', result.zona_referencia],
                        ['Posición', result.posicion_mercado?.replace('del mercado', '').trim()],
                      ].map(([label, val]) => (
                        <div key={label} className="bg-gray-50 rounded-xl p-3">
                          <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</div>
                          <div className="text-sm font-medium text-gray-900 leading-snug">{val}</div>
                        </div>
                      ))}
                    </div>

                    {/* Analysis */}
                    <div className="card">
                      <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Análisis del mercado</div>
                      <p className="text-sm text-gray-600 leading-relaxed">{result.analisis_mercado}</p>
                    </div>

                    {/* Factors */}
                    <div className="card">
                      <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Factores que inciden en el valor</div>
                      <ul className="space-y-2.5">
                        {(result.factores || []).map((f, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600">
                            <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${f.tipo === 'positivo' ? 'bg-green-400' : f.tipo === 'negativo' ? 'bg-red-400' : 'bg-gray-300'}`} />
                            {f.texto}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {result.observaciones_fotos && (
                      <div className="card">
                        <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Observaciones de las fotos</div>
                        <p className="text-sm text-gray-600 leading-relaxed">{result.observaciones_fotos}</p>
                      </div>
                    )}

                    <div className="card">
                      <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Recomendaciones</div>
                      <p className="text-sm text-gray-600 leading-relaxed">{result.recomendaciones}</p>
                    </div>

                    <p className="text-xs text-gray-400 text-center leading-relaxed px-4">
                      Estimación orientativa generada por IA. No reemplaza la tasación de un martillero matriculado.
                    </p>

                    <div className="flex gap-3">
                      <button onClick={reset} className="btn-secondary flex-1 rounded-xl">Nueva valuación</button>
                      {limits.pdf ? (
                        <button
                          onClick={() => generatePDF(result, { tipo, barrio, ciudad })}
                          className="btn-primary flex-1 rounded-xl flex items-center justify-center gap-2"
                        >
                          <Download size={15} /> Descargar PDF
                        </button>
                      ) : (
                        <button className="btn-secondary flex-1 rounded-xl text-gray-400 cursor-default" title="Disponible en plan Pro">
                          PDF (solo Pro)
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
