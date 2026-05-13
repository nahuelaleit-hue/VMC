import { useNavigate } from 'react-router-dom'
import { Home, TrendingUp, Camera, FileText, Shield, Zap, ChevronRight, Building2 } from 'lucide-react'

const features = [
  { icon: Camera, title: 'Análisis visual con IA', desc: 'Subí fotos y la IA las evalúa para una tasación más precisa.' },
  { icon: TrendingUp, title: 'Precio de mercado real', desc: 'Basado en zonas, metrajes, antigüedad y condiciones actuales.' },
  { icon: FileText, title: 'Informe PDF profesional', desc: 'Descargá un informe completo listo para compartir o negociar.' },
  { icon: Shield, title: 'Privado y seguro', desc: 'Tus datos no se comparten ni se venden a terceros.' },
]

const plans = [
  {
    name: 'Free',
    price: 'Gratis',
    sub: 'para siempre',
    features: ['2 valuaciones por mes', 'Datos básicos', 'Sin fotos', 'Sin PDF'],
    cta: 'Empezar gratis',
    highlight: false,
  },
  {
    name: 'Pro',
    price: 'USD 9',
    sub: 'por mes',
    features: ['15 valuaciones por mes', 'Análisis de fotos con IA', 'PDF descargable', 'Historial de valuaciones'],
    cta: 'Empezar Pro',
    highlight: true,
  },
  {
    name: 'Agencia',
    price: 'USD 29',
    sub: 'por mes',
    features: ['Valuaciones ilimitadas', 'Widget para tu web', 'Branding propio', 'Soporte prioritario'],
    cta: 'Contactar',
    highlight: false,
  },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <Building2 size={22} className="text-gray-900" />
          <span className="font-semibold text-gray-900 text-lg">ValuarMi</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/auth')} className="text-sm text-gray-600 hover:text-gray-900 transition-colors px-3 py-2">
            Ingresar
          </button>
          <button onClick={() => navigate('/auth?mode=signup')} className="btn-primary text-sm py-2 px-4 rounded-xl">
            Registrarse
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 pt-16 pb-20 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-full px-4 py-1.5 mb-6">
          <Zap size={13} className="text-gray-500" />
          <span className="text-xs text-gray-500 font-medium">Valuación con inteligencia artificial</span>
        </div>
        <h1 className="text-5xl font-semibold text-gray-900 leading-tight mb-5">
          ¿Cuánto vale<br />tu propiedad?
        </h1>
        <p className="text-lg text-gray-500 mb-8 max-w-xl mx-auto leading-relaxed">
          Subí fotos y datos de tu casa, departamento o terreno. La IA analiza el mercado y te da una estimación profesional en minutos.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate('/app')} className="btn-primary flex items-center justify-center gap-2 text-base py-3.5 px-8 rounded-xl">
            Valuar mi propiedad gratis
            <ChevronRight size={18} />
          </button>
          <button onClick={() => navigate('/auth')} className="btn-secondary text-base py-3.5 px-8 rounded-xl">
            Ya tengo cuenta
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-4">Sin tarjeta de crédito · 2 valuaciones gratis por mes</p>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold text-center text-gray-900 mb-10">¿Por qué ValuarMi?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {features.map((f, i) => (
              <div key={i} className="card flex gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <f.icon size={20} className="text-gray-700" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 mb-1">{f.title}</div>
                  <div className="text-sm text-gray-500 leading-relaxed">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold text-center text-gray-900 mb-2">Planes simples</h2>
          <p className="text-center text-gray-500 mb-10 text-sm">Empezá gratis, crecé cuando lo necesites</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {plans.map((p, i) => (
              <div key={i} className={`rounded-2xl p-6 border ${p.highlight ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-100 bg-white'}`}>
                {p.highlight && (
                  <div className="text-xs font-medium bg-white text-gray-900 rounded-full px-3 py-1 inline-block mb-4">Más popular</div>
                )}
                <div className={`text-sm font-medium mb-1 ${p.highlight ? 'text-gray-300' : 'text-gray-500'}`}>{p.name}</div>
                <div className={`text-3xl font-semibold mb-0.5 ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.price}</div>
                <div className={`text-xs mb-5 ${p.highlight ? 'text-gray-400' : 'text-gray-400'}`}>{p.sub}</div>
                <ul className="space-y-2.5 mb-6">
                  {p.features.map((f, j) => (
                    <li key={j} className={`flex items-start gap-2 text-sm ${p.highlight ? 'text-gray-300' : 'text-gray-600'}`}>
                      <span className={`mt-0.5 text-xs ${p.highlight ? 'text-gray-400' : 'text-gray-400'}`}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate(p.name === 'Agencia' ? 'mailto:hola@valuarmi.com.ar' : '/auth?mode=signup')}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all ${p.highlight ? 'bg-white text-gray-900 hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-gray-800'}`}
                >
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-gray-400" />
            <span className="text-sm text-gray-400">ValuarMi · Argentina</span>
          </div>
          <div className="text-xs text-gray-400 text-center">
            Estimaciones orientativas generadas por IA. No reemplazan la tasación de un martillero matriculado.
          </div>
        </div>
      </footer>
    </div>
  )
}
