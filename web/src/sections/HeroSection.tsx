import { useEffect, useRef } from 'react'
import { useLocale } from '@/i18n/LocaleContext'

/**
 * Flavour slider hero (Gold / Diamond / Silver), ported from the standalone
 * /hero-demo2/ build (itself adapted from a Blendy-style slider spec). The
 * demo's own logo/nav/cart chrome is dropped here since <Header/> already
 * renders those above this section on the real page; only the flavour tabs,
 * the SHOP NOW CTA (now a real anchor to #products) and the prev/next arrows
 * remain. Everything else — the word sizer, the measured wipe transition,
 * idle leaf bob, opening sequence, autoplay, swipe/keyboard, the canvas
 * white-background removal — is the same logic, adapted to size itself off
 * its own container (ResizeObserver) instead of the full viewport, since
 * it's one section in the page flow here, not a fullscreen standalone page.
 */

const FLAVORS = [
  { key: 'gold', word: 'Gold', img: '/assets/gold.jpg', ar: 1000 / 750 },
  { key: 'diamond', word: 'Diamond', img: '/assets/diamond.jpg', ar: 1000 / 750 },
  { key: 'silver', word: 'Silver', img: '/assets/silver.jpg', ar: 1000 / 750 },
] as const

const BACKDROPS: Record<string, string> = { gold: '#F3DA8A', diamond: '#AEE0ED', silver: '#D7DCE6' }

const PACK = { x: 520, y: 135, w: 380 }
const SHADOWS = [
  { cx: 345, cy: 650, w: 170, h: 24 },
  { cx: 720, cy: 708, w: 320, h: 30 },
  { cx: 1318, cy: 638, w: 160, h: 22 },
  { cx: 1045, cy: 760, w: 150, h: 22 },
]
const LEAVES = [
  { x: 383, y: 178, w: 70, r: -20, layer: 'fruit' },
  { x: 960, y: 232, w: 62, r: 35, layer: 'fruit' },
  { x: 295, y: 478, w: 76, r: -8, layer: 'fruit' },
  { x: 1247, y: 455, w: 70, r: 15, layer: 'fruit' },
  { x: 968, y: 590, w: 64, r: 30, layer: 'fruit' },
  { x: -15, y: 590, w: 220, r: -10, layer: 'corner' },
  { x: 1282, y: 40, w: 200, r: 20, layer: 'corner' },
] as const
const LEAF_SVG =
  '<svg viewBox="0 0 24 24" fill="#2c7a5b"><path d="M12 2C6 4 3 9 3 14c0 4 4 7 9 7s9-3 9-7c0-5-3-10-9-12z"/></svg>'

const COVER_T = [0, 0.031, 0.134, 0.206, 0.278, 0.34, 0.412, 0.485, 0.546, 0.583, 0.62, 0.69, 0.79, 0.85, 0.93, 1]
const COVER_C = [0, 0.006, 0.012, 0.023, 0.047, 0.07, 0.105, 0.158, 0.246, 0.55, 0.825, 0.9, 0.94, 0.956, 0.975, 1]
function smoothstep(k: number) {
  return 3 * k * k - 2 * k * k * k
}
function cover(t: number) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  for (let i = 0; i < COVER_T.length - 1; i++) {
    if (t >= COVER_T[i] && t <= COVER_T[i + 1]) {
      const k = (t - COVER_T[i]) / (COVER_T[i + 1] - COVER_T[i])
      return COVER_C[i] + (COVER_C[i + 1] - COVER_C[i]) * smoothstep(k)
    }
  }
  return 1
}
function easeOutQuad(x: number) {
  x = Math.max(0, Math.min(1, x))
  return 1 - (1 - x) * (1 - x)
}

function removeWhiteBackground(img: HTMLImageElement): Promise<string> {
  return new Promise((resolve) => {
    try {
      const c = document.createElement('canvas')
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      const ctx = c.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const frameData = ctx.getImageData(0, 0, c.width, c.height)
      const d = frameData.data
      for (let i = 0; i < d.length; i += 4) {
        const minC = Math.min(d[i], d[i + 1], d[i + 2])
        if (minC > 232) {
          const t = Math.min(1, (minC - 232) / 18)
          d[i + 3] = Math.round(d[i + 3] * (1 - t))
        }
      }
      ctx.putImageData(frameData, 0, 0)
      resolve(c.toDataURL('image/png'))
    } catch {
      resolve(img.src)
    }
  })
}

export default function HeroSection() {
  const { t } = useLocale()
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const rootMaybeNull = rootRef.current
    if (!rootMaybeNull) return
    // Explicit non-null type (not a narrowed `HTMLDivElement | null`) so the
    // nested `function runOpening(){}` declaration and setTimeout/.then
    // callbacks below — each its own control-flow unit — don't need their
    // own null checks or `!` assertions to use it.
    const root: HTMLDivElement = rootMaybeNull
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const FRAME_W = 1440
    const FRAME_H = 900

    const stage = root.querySelector<HTMLDivElement>('.mt-slider-stage')!
    const slides = Array.from(root.querySelectorAll<HTMLElement>('.mt-slide'))
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('.mt-tabs button'))
    const underline = root.querySelector<HTMLElement>('.mt-underline')!
    let cur = 0
    let animating = false
    let mobile = false
    const srcByKey: Record<string, string> = {}

    function setUnit() {
      const rect = stage.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      mobile = w <= 560
      let u: number
      let fy = 0
      if (mobile) {
        u = Math.min(w / 640, (h - 60) / 620)
        fy = 4
      } else {
        u = Math.min(w / FRAME_W, h / FRAME_H)
      }
      root.style.setProperty('--u', u + 'px')
      root.querySelectorAll<HTMLElement>('.mt-frame').forEach((f) => f.style.setProperty('--fy', fy + 'px'))
    }

    function measureInk(word: string, px: number): number {
      const c = (measureInk as unknown as { _c?: CanvasRenderingContext2D })._c ||
        ((measureInk as unknown as { _c?: CanvasRenderingContext2D })._c = document.createElement('canvas').getContext('2d')!)
      c.font = `700 ${px}px 'Poppins'`
      const m = c.measureText(word)
      return (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0)
    }

    function wordSize(word: string, visibleW: number | null) {
      const maxInk = visibleW ? visibleW * 0.92 : 1330
      const targetInk = visibleW ? visibleW * 0.92 : 1400
      let F = 445
      let ls = '0.005em'
      const ink445 = measureInk(word, 445) * (445 / 100)
      if (ink445 > maxInk) {
        ls = '-0.035em'
        const inkAt100 = measureInk(word, 100)
        const scale = targetInk / inkAt100
        F = Math.min(445, scale * 100)
      }
      return { F, ls }
    }

    function layoutSlide(slide: HTMLElement, flavor: (typeof FLAVORS)[number]) {
      const frame = slide.querySelector<HTMLElement>('.mt-frame')!
      const visW = mobile ? Math.min(FRAME_W, stage.getBoundingClientRect().width / parseFloat(root.style.getPropertyValue('--u') || '1')) : null
      const sz = wordSize(flavor.word, visW)
      const { F } = sz
      const baseline = 403.5 + (0.698 * F) / 2
      const top = baseline - 0.85 * F
      const w = frame.querySelector<HTMLElement>('.mt-word-l')!
      w.innerHTML = `<span class="mt-word" style="font-size:${F}px;letter-spacing:${sz.ls};top:${top}px">${flavor.word}</span>`

      const sh = frame.querySelector<HTMLElement>('.mt-shadow-l')!
      sh.innerHTML = SHADOWS.map(
        (s) => `<div class="mt-shadow" style="left:${s.cx - s.w / 2}px;top:${s.cy - s.h / 2}px;width:${s.w}px;height:${s.h}px"></div>`,
      ).join('')

      const pk = frame.querySelector<HTMLElement>('.mt-pack-l')!
      const ph = PACK.w * flavor.ar
      const src = srcByKey[flavor.key] || flavor.img
      pk.innerHTML = `<div class="mt-pack" style="left:${PACK.x}px;top:${PACK.y}px;width:${PACK.w}px;height:${ph}px"><img src="${src}" alt="Mughal ${flavor.word} pack"></div>`

      const fr = frame.querySelector<HTMLElement>('.mt-fruit-l')!
      const co = frame.querySelector<HTMLElement>('.mt-corner-l')!
      fr.innerHTML = ''
      co.innerHTML = ''
      LEAVES.forEach((p) => {
        const dur = (3.2 + Math.random() * 1.8).toFixed(2)
        const delay = (-Math.random() * 4).toFixed(2)
        const html = `<div class="mt-leaf${p.layer === 'corner' ? ' mt-corner' : ''}" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.w}px"><div class="mt-in" style="--r0:${p.r - 3}deg;--r1:${p.r + 3}deg;--rb:${p.r}deg;${p.layer === 'fruit' ? `animation-duration:${dur}s;animation-delay:${delay}s;` : `transform:rotate(${p.r}deg);`}">${LEAF_SVG}</div></div>`
        ;(p.layer === 'corner' ? co : fr).innerHTML += html
      })
    }

    function buildAll() {
      slides.forEach((slide, i) => layoutSlide(slide, FLAVORS[i]))
    }

    function setLayerX(frame: HTMLElement, px: number) {
      ;['.mt-word-l', '.mt-shadow-l', '.mt-pack-l', '.mt-fruit-l', '.mt-corner-l'].forEach((sel) => {
        ;(frame.querySelector(sel) as HTMLElement).style.transform = `translateX(${px}px)`
      })
    }
    function clearLayerX(frame: HTMLElement) {
      ;['.mt-word-l', '.mt-shadow-l', '.mt-pack-l', '.mt-fruit-l', '.mt-corner-l'].forEach((sel) => {
        ;(frame.querySelector(sel) as HTMLElement).style.transform = ''
      })
    }

    function updateUnderline(i: number) {
      const btn = tabs[i]
      underline.style.width = btn.offsetWidth + 'px'
      underline.style.transform = `translateX(${btn.offsetLeft}px)`
    }

    function go(target: number, dir: 1 | -1) {
      if (animating || target === cur) return
      animating = true
      updateUnderline(target)
      tabs.forEach((b, i) => b.setAttribute('aria-current', i === target ? 'true' : 'false'))

      const A = slides[cur]
      const B = slides[target]
      const fA = A.querySelector<HTMLElement>('.mt-frame')!
      const fB = B.querySelector<HTMLElement>('.mt-frame')!
      const frameW = fA.getBoundingClientRect().width || FRAME_W * parseFloat(root.style.getPropertyValue('--u') || '1')

      if (reduced) {
        A.classList.remove('mt-cur')
        B.classList.add('mt-cur')
        clearLayerX(fA)
        clearLayerX(fB)
        fA.style.clipPath = ''
        fB.style.clipPath = ''
        cur = target
        animating = false
        return
      }

      stage.appendChild(A)
      A.classList.add('mt-cur', 'mt-under')
      B.classList.add('mt-under')
      const FACTORS: Record<string, number> = { word: 0.4, shadow: 0.3, pack: 0.15, fruit: 0.55, corner: 0.75 }
      const start = performance.now()
      const DUR = 970

      function frame(now: number) {
        const t = (now - start) / DUR
        const c = cover(Math.min(t, 1))
        fA.style.clipPath = dir > 0 ? `inset(0 ${c * 100}% 0 0)` : `inset(0 0 0 ${c * 100}%)`
        setLayerX(fA, -dir * c * 0.14 * frameW)

        const k = easeOutQuad((t - 0.5) / 0.42)
        ;['word', 'shadow', 'pack', 'fruit', 'corner'].forEach((name) => {
          const off = dir * (1 - k) * FACTORS[name] * frameW
          ;(fB.querySelector(`.mt-${name}-l`) as HTMLElement).style.transform = `translateX(${off}px)`
        })

        if (t < 1 || k < 1) {
          requestAnimationFrame(frame)
        } else {
          A.classList.remove('mt-cur', 'mt-under')
          fA.style.clipPath = ''
          clearLayerX(fA)
          B.classList.remove('mt-under')
          B.classList.add('mt-cur')
          clearLayerX(fB)
          cur = target
          animating = false
        }
      }
      requestAnimationFrame(frame)
    }

    function next() {
      go(((cur + 1) % 3) as 0 | 1 | 2, 1)
    }
    function prev() {
      go(((cur + 2) % 3) as 0 | 1 | 2, -1)
    }

    let lastInteract = 0
    function markInteract() {
      lastInteract = Date.now()
    }
    const nextBtn = root.querySelector<HTMLButtonElement>('.mt-next')!
    const prevBtn = root.querySelector<HTMLButtonElement>('.mt-prev')!
    const onNext = () => {
      markInteract()
      next()
    }
    const onPrev = () => {
      markInteract()
      prev()
    }
    nextBtn.addEventListener('click', onNext)
    prevBtn.addEventListener('click', onPrev)

    const tabClickHandlers = tabs.map((btn, i) => {
      const fn = () => {
        markInteract()
        if (i === cur) return
        go(i as 0 | 1 | 2, i > cur ? 1 : -1)
      }
      btn.addEventListener('click', fn)
      return fn
    })

    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        markInteract()
        next()
      } else if (e.key === 'ArrowLeft') {
        markInteract()
        prev()
      }
    }
    document.addEventListener('keydown', onKeydown)

    let startX = 0
    let startY = 0
    let dragActive = false
    const onPointerDown = (e: PointerEvent) => {
      startX = e.clientX
      startY = e.clientY
      dragActive = true
    }
    const onPointerUp = (e: PointerEvent) => {
      if (!dragActive) return
      dragActive = false
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        markInteract()
        if (dx < 0) next()
        else prev()
      }
    }
    stage.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)

    const autoplayTimer = window.setInterval(() => {
      if (document.hidden) return
      if (Date.now() - lastInteract < 6000) return
      next()
    }, 2600)

    function initLayout() {
      setUnit()
      buildAll()
      updateUnderline(cur)
      slides[0].classList.add('mt-cur')
    }

    const ro = new ResizeObserver(() => {
      setUnit()
      buildAll()
      updateUnderline(cur)
    })
    ro.observe(stage)

    function runOpening() {
      if (reduced) {
        root.querySelectorAll<HTMLElement>('.mt-ui-rise').forEach((el) => {
          el.style.opacity = '1'
          el.style.translate = '0 0'
        })
        return
      }
      const frame0 = slides[0].querySelector<HTMLElement>('.mt-frame')!
      const frameWpx = FRAME_W * parseFloat(root.style.getPropertyValue('--u'))
      const FACTORS: Array<[string, number]> = [
        ['.mt-word-l', 0.4],
        ['.mt-shadow-l', 0.3],
        ['.mt-pack-l', 0.15],
        ['.mt-fruit-l', 0.55],
        ['.mt-corner-l', 0.75],
      ]
      FACTORS.forEach(([sel, factor]) => {
        const el = frame0.querySelector<HTMLElement>(sel)!
        el.style.transition = 'none'
        el.style.transform = `translateX(${factor * frameWpx}px)`
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.transition = 'transform 900ms cubic-bezier(.22,.8,.3,1)'
            el.style.transform = 'translateX(0)'
          })
        })
        setTimeout(() => {
          el.style.transition = ''
          el.style.transform = ''
        }, 950)
      })
      const UI: Array<[string, number]> = [
        ['.mt-tabs', 250],
        ['.mt-prev', 410],
        ['.mt-shopnow', 490],
        ['.mt-next', 570],
      ]
      UI.forEach(([sel, delay]) => {
        const el = root.querySelector<HTMLElement>(sel)!
        el.style.opacity = '0'
        el.style.translate = '0 14px'
        setTimeout(() => {
          el.style.transition = 'opacity 1000ms cubic-bezier(.22,.8,.3,1), translate 1000ms cubic-bezier(.22,.8,.3,1)'
          el.style.opacity = '1'
          el.style.translate = '0 0'
        }, delay)
      })
      setTimeout(() => {
        root.querySelectorAll<HTMLElement>('.mt-ui-rise').forEach((el) => {
          el.style.opacity = '1'
          el.style.translate = '0 0'
        })
      }, 3000)
    }

    // React 18 StrictMode (dev only) mounts this effect, cleans it up, then
    // mounts it again on the same DOM — but cleanup can't cancel an in-flight
    // Promise chain. Without this guard, the first mount's image/font
    // preprocessing can still resolve after the second mount is already set
    // up, re-running initLayout/runOpening against live state. Production
    // builds don't double-invoke effects, so this is dev-hygiene, not a
    // production bug — but cheap and correct to guard regardless.
    let cancelled = false

    Promise.all(
      FLAVORS.map(
        (f) =>
          new Promise<void>((resolve) => {
            const img = new Image()
            img.onload = () => {
              removeWhiteBackground(img).then((src) => {
                srcByKey[f.key] = src
                resolve()
              })
            }
            img.onerror = () => {
              srcByKey[f.key] = f.img
              resolve()
            }
            img.src = f.img
          }),
      ),
    )
      .then(() => (document.fonts && document.fonts.ready ? document.fonts.ready.then(() => undefined) : Promise.resolve()))
      .then(() => {
        if (cancelled) return
        initLayout()
        runOpening()
      })

    return () => {
      cancelled = true
      clearInterval(autoplayTimer)
      ro.disconnect()
      nextBtn.removeEventListener('click', onNext)
      prevBtn.removeEventListener('click', onPrev)
      tabs.forEach((btn, i) => btn.removeEventListener('click', tabClickHandlers[i]))
      document.removeEventListener('keydown', onKeydown)
      stage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  return (
    <section id="top" ref={rootRef} className="mt-slider-root" aria-label="Mughal Tea flavours">
      <style>{`
        .mt-slider-root{position:relative;height:clamp(460px,62vw,720px);overflow:hidden;background:#F3DA8A;--u:1px}
        .mt-slider-root *{box-sizing:border-box}
        .mt-slider-stage{position:absolute;inset:0;overflow:hidden;user-select:none}
        .mt-slide{position:absolute;inset:0;overflow:hidden;display:none}
        .mt-slide.mt-cur,.mt-slide.mt-under{display:block}
        .mt-frame{position:absolute;width:calc(1440 * var(--u));height:calc(900 * var(--u));
          left:calc(50% - 720 * var(--u));top:calc(50% - 450 * var(--u) + var(--fy,0px))}
        .mt-inner{position:absolute;left:0;top:0;width:1440px;height:900px;transform:scale(calc(var(--u) / 1px));transform-origin:0 0}
        .mt-layer{position:absolute;inset:0}
        .mt-word{position:absolute;left:0;width:100%;text-align:center;font:700 100px 'Poppins',sans-serif;
          line-height:1;white-space:nowrap;color:#fff}
        .mt-shadow{position:absolute;border-radius:50%;filter:blur(4px);
          background:radial-gradient(closest-side,rgba(60,40,80,.22),transparent)}
        .mt-pack{position:absolute}
        .mt-pack img{width:100%;height:auto;display:block}
        .mt-leaf{position:absolute}
        .mt-leaf.mt-corner{filter:blur(9px)}
        .mt-leaf .mt-in{width:100%;height:100%;animation:mt-bob 4s ease-in-out infinite alternate}
        .mt-leaf.mt-corner .mt-in{animation:none}
        .mt-leaf svg{width:100%;height:100%;display:block}
        @keyframes mt-bob{from{transform:translateY(-7px) rotate(var(--r0))}to{transform:translateY(7px) rotate(var(--r1))}}
        @media(prefers-reduced-motion:reduce){.mt-leaf .mt-in{animation:none!important;transform:rotate(var(--rb,0deg))!important}}

        .mt-ui{position:absolute;inset:0;pointer-events:none}
        .mt-ui button,.mt-ui a{pointer-events:auto;background:none;border:0;color:#fff;font-family:'Hind Siliguri',system-ui,sans-serif;
          cursor:pointer;text-shadow:0 1px 6px rgba(90,70,40,.18)}
        .mt-tabs{position:absolute;left:50%;top:22px;transform:translateX(-50%);display:flex;gap:28px}
        .mt-tabs button{font:600 15px/1.2 'Hind Siliguri',sans-serif;padding:6px 2px}
        .mt-underline{position:absolute;height:2px;background:#fff;border-radius:2px;top:calc(100% + 2px);
          transition:transform .6s cubic-bezier(.65,0,.35,1),width .6s cubic-bezier(.65,0,.35,1)}
        .mt-shopnow{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);
          font:700 14px/1.2 'Hind Siliguri',sans-serif;letter-spacing:.15em;padding:10px 20px;
          border:1.5px solid rgba(255,255,255,.6);border-radius:999px}
        .mt-shopnow:hover{background:rgba(255,255,255,.12)}
        .mt-arrow{position:absolute;bottom:26px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%}
        .mt-arrow:hover{background:rgba(255,255,255,.14)}
        .mt-prev{left:20px} .mt-next{right:20px}
        .mt-arrow svg{width:22px;height:22px}
        @media(max-width:560px){
          .mt-tabs{gap:16px;top:14px} .mt-tabs button{font-size:13px}
          .mt-shopnow{font-size:12px;bottom:16px;padding:8px 16px}
          .mt-arrow{width:38px;height:38px;bottom:12px}
          .mt-arrow svg{width:18px;height:18px}
          .mt-prev{left:10px} .mt-next{right:10px}
        }
      `}</style>

      <div className="mt-slider-stage">
        {FLAVORS.map((f) => (
          <section key={f.key} className="mt-slide" data-flavor={f.key} style={{ background: BACKDROPS[f.key] }}>
            <div className="mt-frame">
              <div className="mt-inner">
                <div className="mt-layer mt-word-l" />
                <div className="mt-layer mt-shadow-l" />
                <div className="mt-layer mt-pack-l" />
                <div className="mt-layer mt-fruit-l" />
                <div className="mt-layer mt-corner-l" />
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-ui">
        <nav className="mt-tabs mt-ui-rise" aria-label="Flavours">
          {FLAVORS.map((f, i) => (
            <button key={f.key} type="button" data-i={i} aria-current={i === 0 ? 'true' : 'false'}>
              {f.word}
            </button>
          ))}
          <span className="mt-underline" />
        </nav>
        <a className="mt-shopnow mt-ui-rise" href="#products">
          {t({ bn: 'কিনুন', en: 'SHOP NOW' })}
        </a>
        <button type="button" className="mt-arrow mt-prev mt-ui-rise" aria-label="Previous flavour">
          <svg viewBox="0 0 28 28" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M24 14H4M12 6l-8 8 8 8" />
          </svg>
        </button>
        <button type="button" className="mt-arrow mt-next mt-ui-rise" aria-label="Next flavour">
          <svg viewBox="0 0 28 28" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 14h20M16 6l8 8-8 8" />
          </svg>
        </button>
      </div>
    </section>
  )
}
