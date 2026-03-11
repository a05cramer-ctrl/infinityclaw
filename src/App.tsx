import { useEffect, useRef, useState } from 'react'
import logo from './assets/logo.png'
import './App.css'

// ── Particle network canvas ──────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      size: Math.random() * 1.4 + 0.4,
    }))

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(109,211,255,0.55)'
        ctx.fill()
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 130) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(109,211,255,${0.13 * (1 - d / 130)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }
      animId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
}

// ── Typewriter hook ──────────────────────────────────────────────────────────
function useTypewriter(text: string, speed = 50, delay = 900) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    let i = 0
    let timer: ReturnType<typeof setTimeout>
    const type = () => {
      if (i < text.length) {
        i++
        setDisplayed(text.slice(0, i))
        timer = setTimeout(type, speed)
      }
    }
    timer = setTimeout(type, delay)
    return () => clearTimeout(timer)
  }, [text, speed, delay])
  return displayed
}

// ── Animated counter ─────────────────────────────────────────────────────────
function useCounter(target: number, duration: number, active: boolean) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!active) return
    let current = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      current += step
      if (current >= target) { setValue(target); clearInterval(timer) }
      else setValue(Math.floor(current))
    }, 16)
    return () => clearInterval(timer)
  }, [active, target, duration])
  return value
}

// ── Stats section ─────────────────────────────────────────────────────────────
function Stats() {
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setOn(true) }, { threshold: 0.3 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const uptime  = useCounter(9995,  1400, on)
  const servers = useCounter(850,   1200, on)
  const users   = useCounter(2400,  1500, on)
  const regions = useCounter(8,     800,  on)
  return (
    <div ref={ref} className="stats-grid">
      <div className="stat"><span className="stat-value">{(uptime / 100).toFixed(2)}%</span><span className="stat-label">Uptime SLA</span></div>
      <div className="stat"><span className="stat-value">{servers.toLocaleString()}+</span><span className="stat-label">Active Servers</span></div>
      <div className="stat"><span className="stat-value">{users.toLocaleString()}+</span><span className="stat-label">Developers</span></div>
      <div className="stat"><span className="stat-value">{regions}</span><span className="stat-label">Global Regions</span></div>
    </div>
  )
}

// ── Feature card with mouse-spotlight ────────────────────────────────────────
function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div className="feature-card reveal" ref={ref} onMouseMove={onMove}>
      <div className="feature-card-spotlight" aria-hidden="true" />
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
function App() {
  const typed = useTypewriter('VPS with Infinite Usage')

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <>
      <header className="header">
        <nav className="nav">
          <a href="#" className="nav-logo">
            <img src={logo} alt="Infinity Claw" className="nav-logo-img" />
            <span>Infinity Claw</span>
          </a>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#pricing">Pricing</a>
            <a href="#contact">Contact</a>
            <a href="https://x.com/infinity_claww" target="_blank" rel="noopener noreferrer" className="nav-twitter" aria-label="Twitter">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="#" className="btn btn-primary">Get Started</a>
          </div>
        </nav>
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="hero">
          <ParticleCanvas />
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-content">
            <div className="hero-logo-wrap">
              <div className="hero-logo-ring" aria-hidden="true" />
              <div className="hero-logo-ring hero-logo-ring--2" aria-hidden="true" />
              <img src={logo} alt="Infinity Claw" className="hero-logo" />
            </div>
            <h1 className="hero-title">
              <span className="hero-title-main glitch" data-text="Infinity Claw">Infinity Claw</span>
              <span className="hero-title-sub">
                <span className="typed-text">{typed}</span>
                <span className="cursor" aria-hidden="true">|</span>
              </span>
            </h1>
            <p className="hero-desc reveal">
              Enterprise-grade virtual private servers with no usage limits.<br />
              Deploy, scale, and run without boundaries.
            </p>
            <div className="hero-cta reveal">
              <a href="#pricing" className="btn btn-primary btn-lg">Start Free Trial</a>
              <a href="#features" className="btn btn-ghost btn-lg">
                <span className="btn-ghost-text">Learn More</span>
              </a>
            </div>
          </div>
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-glow hero-glow--2" aria-hidden="true" />
        </section>

        {/* ── Stats ── */}
        <div className="stats-band reveal">
          <div className="stats-inner">
            <Stats />
          </div>
        </div>

        {/* ── Features ── */}
        <section id="features" className="section features">
          <h2 className="section-title reveal">Why Infinity Claw</h2>
          <p className="section-desc reveal">Unlimited resources. Zero compromises.</p>
          <div className="features-grid">
            <FeatureCard icon="∞" title="Infinite Usage"
              desc="No bandwidth caps, no storage limits. Use as much as you need — forever." />
            <FeatureCard icon="⚡" title="Instant Deploy"
              desc="Spin up servers in under 30 seconds. NVMe SSD-backed, globally distributed." />
            <FeatureCard icon="🛡️" title="Enterprise Security"
              desc="DDoS mitigation, encrypted storage, private networking and 99.99% uptime SLA." />
            <FeatureCard icon="🌐" title="Global Edge Network"
              desc="24 regions across 5 continents. Low-latency routing, always close to your users." />
            <FeatureCard icon="⚙️" title="Full Root Access"
              desc="Complete control — install any OS, any software stack, any custom config." />
            <FeatureCard icon="📊" title="Real-time Metrics"
              desc="Live dashboards for CPU, RAM, bandwidth and disk I/O. Included, no extras." />
          </div>
        </section>

        {/* ── Pricing ── */}
        <section id="pricing" className="section pricing">
          <h2 className="section-title reveal">Simple Pricing</h2>
          <p className="section-desc reveal">One plan. Infinite possibilities.</p>
          <div className="pricing-card reveal">
            <div className="pricing-card-inner">
              <div className="pricing-badge">Most Popular</div>
              <div className="pricing-header">
                <span className="pricing-name">Infinity Plan</span>
                <div className="pricing-price">
                  <span className="price-amount">$29</span>
                  <span className="price-period">/month</span>
                </div>
              </div>
              <ul className="pricing-features">
                <li><span className="check">✓</span> Unlimited bandwidth</li>
                <li><span className="check">✓</span> Unlimited storage</li>
                <li><span className="check">✓</span> Unlimited compute hours</li>
                <li><span className="check">✓</span> 4 vCPU · 8 GB RAM · 100 GB NVMe SSD</li>
                <li><span className="check">✓</span> 24 / 7 priority support</li>
                <li><span className="check">✓</span> Global edge — 24 regions</li>
              </ul>
              <a href="#" className="btn btn-primary btn-block">Get Started</a>
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="section cta">
          <div className="cta-content reveal">
            <h2>Ready to go <span className="text-glow">infinite?</span></h2>
            <p>Join thousands of developers who've broken free from usage limits.</p>
            <a href="#" className="btn btn-primary btn-lg">Start Free Trial</a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img src={logo} alt="Infinity Claw" className="footer-logo" />
            <span>Infinity Claw</span>
          </div>
          <div className="footer-links">
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="#">Status</a>
            <a href="#">Support</a>
          </div>
          <p className="footer-copy">© 2025 Infinity Claw. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default App
