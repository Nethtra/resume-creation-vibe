import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, ScanText, ShieldCheck } from 'lucide-react'
import ResumePaper from '../components/ResumePaper'
import Reveal from '../components/Reveal'
import ThemeToggle from '../components/ThemeToggle'
import { ACCENTS, DEFAULT_SPACING, type TemplateVariant, type Typography } from '../lib/resume'

/** SPA 内导航回来时恢复首页标题（编辑器页会改写 document.title） */
const HOME_TITLE = '素页简历 PlainPage — 免费、无水印、ATS 友好的在线简历工具'

const features = [
  {
    icon: ShieldCheck,
    title: '数据不出浏览器',
    desc: '无账号、无上传，简历只保存在你浏览器的 localStorage 里，断网也能继续编辑，随时导出 JSON 备份。',
  },
  {
    icon: ScanText,
    title: 'ATS 友好导出',
    desc: 'PDF 是真实文本层，可选中、可检索、阅读顺序清晰——机器初筛不会丢掉你写下的任何内容。',
  },
  {
    icon: BadgeCheck,
    title: '真免费无水印',
    desc: '开源项目，所有模板免费导出，没有导出次数墙，也不加任何水印。',
  },
]

const templates: { variant: TemplateVariant; name: string; desc: string; tag: string; accent: string }[] = [
  { variant: 'classic', name: '经典单栏', desc: '单栏高密度排版，方点标题与利落分割线，国内外大厂机筛解析最稳，默认推荐。', tag: '最稳 ATS', accent: 'terra' },
  { variant: 'sidebar', name: '双栏简洁', desc: '浅色侧栏收纳联系方式与技能，主栏聚焦经历；支持直接拖动中缝实时调整分栏宽度。', tag: '可调分栏', accent: 'indigo' },
  { variant: 'blocks', name: '简约色块', desc: '单栏排版搭配柔和色块标题条与图标，在保持机筛友好的同时视觉层次清晰利落。', tag: '色块标题', accent: 'pine' },
  { variant: 'centered', name: '居中雅致', desc: '姓名与头栏居中对称，细线分隔每个板块，克制舒展的编辑部衬线气质。', tag: '居中极简', accent: 'wine' },
  { variant: 'dark', name: '深色商务', desc: '近黑侧栏反白排版搭配主题色微点缀，沉稳干练的商务双栏结构。', tag: '深色侧栏', accent: 'steel' },
  { variant: 'band', name: '顶部色带', desc: '全宽柔和主题色带头栏，第一眼突出你的姓名与求职意向名片位。', tag: '色带头部', accent: 'amber' },
]

/* 注意：FAQ 文案必须与 index.html 的 FAQPage JSON-LD 保持逐字一致 */
const faqs = [
  {
    q: '真的免费吗？导出有水印吗？',
    a: '完全免费、无水印、无导出次数限制。项目开源，模板与导出功能不设付费墙。',
  },
  {
    q: '我的简历数据存在哪里？',
    a: '只存在你自己浏览器的 localStorage 里，不上传任何服务器。可以随时导出 JSON 备份，也可以一键清除全部数据。',
  },
  {
    q: '「ATS 友好」是什么意思？',
    a: 'ATS 是企业用来初筛简历的机器系统。本站导出的 PDF 是真实文本（可选中、可复制、顺序清晰），机筛解析不丢内容——不少图形化简历工具的 PDF 会在这一步丢分。',
  },
  {
    q: '支持导出 Word 吗？',
    a: '当前版本支持 PDF 与 PNG；Word 格式已在路线图中。',
  },
]

const MINI_PAPER_W = 794
const STAGE_PAPER_W = 794

/** 首屏右侧双列反向瀑布流中的真实简历迷你卡片 */
function WaterfallCard({ t, dup = false }: { t: (typeof templates)[number]; dup?: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.42)

  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / MINI_PAPER_W))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const accent = ACCENTS.find((a) => a.id === t.accent) ?? ACCENTS[0]
  // 严格按导出 PDF 的 A4 纸张比例（210 × 297）展示整页简历
  const previewH = Math.round(((MINI_PAPER_W * 297) / 210) * scale)

  return (
    <Link
      to={`/editor?template=${t.variant}&accent=${t.accent}`}
      tabIndex={dup ? -1 : undefined}
      aria-hidden={dup || undefined}
      className="group block min-w-0 rounded-xl border border-line bg-surface p-2.5 paper-shadow transition-[transform,border-color,box-shadow] duration-300 ease-out hover:scale-[1.03] hover:border-accent"
    >
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <span className="font-display text-xs font-semibold text-ink transition-colors group-hover:text-accent-strong">
          {t.name}
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{ background: accent.soft, color: accent.strong }}
        >
          {t.tag}
        </span>
      </div>
      <div ref={boxRef} className="relative w-full overflow-hidden rounded-md border border-line/80 bg-white" style={{ height: previewH }}>
        <div
          className="absolute left-0 top-0"
          style={{ width: MINI_PAPER_W, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        >
          <ResumePaper variant={t.variant} accent={accent} hideEmpty />
        </div>
      </div>
    </Link>
  )
}

/** 滑动胶囊指示器 + 真实简历翻页过渡展台 */
function EditorialShowcase() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [accentId, setAccentId] = useState(templates[0].accent)
  const [swapping, setSwapping] = useState(false)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 88 })
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.65)

  const current = templates[activeIdx]
  const accent = ACCENTS.find((a) => a.id === accentId) ?? ACCENTS[0]

  useLayoutEffect(() => {
    const updatePill = () => {
      const btn = tabRefs.current[activeIdx]
      if (!btn) return
      setPillStyle({ left: btn.offsetLeft, width: btn.offsetWidth })
    }
    updatePill()
    window.addEventListener('resize', updatePill)
    return () => window.removeEventListener('resize', updatePill)
  }, [activeIdx])

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => {
      const avail = Math.max(240, el.clientWidth - 32)
      setScale(Math.min(1, avail / STAGE_PAPER_W))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const selectTemplate = (idx: number) => {
    if (idx === activeIdx) return
    setSwapping(true)
    setTimeout(() => {
      setActiveIdx(idx)
      setAccentId(templates[idx].accent)
      setSwapping(false)
    }, 150)
  }

  const stageH = Math.min(500, Math.round(640 * scale) + 28)

  return (
    <div className="mt-8">
      {/* 顶部控制行：滑动胶囊标签 + 主题色点 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="选择展示模板"
          className="relative inline-flex max-w-full flex-wrap items-center rounded-xl border border-line bg-stage/70 p-1"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-1 top-1 rounded-lg bg-surface shadow-[0_2px_8px_rgba(25,25,25,0.08)] transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] max-sm:hidden"
            style={{ left: pillStyle.left, width: pillStyle.width }}
          />
          {templates.map((t, idx) => {
            const active = idx === activeIdx
            return (
              <button
                key={t.variant}
                ref={(el) => {
                  tabRefs.current[idx] = el
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTemplate(idx)}
                className={`relative z-10 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm ${
                  active ? 'text-ink max-sm:bg-surface' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {t.name}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-2">试换主题色</span>
          <div role="group" aria-label="试换主题色" className="flex items-center gap-1.5">
            {ACCENTS.slice(0, 7).map((a) => (
              <button
                key={a.id}
                type="button"
                aria-label={`主题色：${a.label}`}
                aria-pressed={accentId === a.id}
                title={a.label}
                onClick={() => setAccentId(a.id)}
                style={{ background: a.accent }}
                className={`h-4 w-4 cursor-pointer rounded-full transition-transform duration-150 ${
                  accentId === a.id
                    ? 'scale-115 ring-2 ring-ink ring-offset-2 ring-offset-paper'
                    : 'ring-1 ring-ink/20 hover:scale-115'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 展台主容器：左侧杂志风模板介绍 + 右侧实时翻页 A4 简历预览 */}
      <div className="mt-5 grid overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-[0.38fr_0.62fr]">
        <div
          className={`flex flex-col justify-between p-7 transition-[opacity,transform] duration-200 ease-out lg:border-r lg:border-line ${
            swapping ? 'translate-y-2 opacity-30' : 'translate-y-0 opacity-100'
          }`}
        >
          <div>
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{ background: accent.soft, color: accent.strong }}
            >
              {current.tag}
            </span>
            <h3 className="mt-4 font-display text-2xl font-semibold text-ink">{current.name}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">{current.desc}</p>
            <ul className="mt-6 space-y-2 border-t border-line pt-5 text-xs text-ink-2">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                真实矢量文本层 PDF，ATS 机筛不丢字
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                支持 5 款开源中文字体与 9 种主题色
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                页边距、字号、行距、列表符号逐项可调
              </li>
            </ul>
          </div>

          <div className="mt-8">
            <Link
              to={`/editor?template=${current.variant}&accent=${accentId}`}
              className="inline-flex items-center gap-2 rounded-lg bg-accent-strong px-5 py-2.5 text-sm font-medium text-paper transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-ink"
            >
              用「{current.name}」开始写 <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div
          ref={stageRef}
          style={{ height: stageH }}
          className="relative overflow-hidden bg-stage/60 px-4 pt-6 [mask-image:linear-gradient(180deg,black_78%,transparent_100%)]"
        >
          <div
            className={`relative mx-auto overflow-hidden transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              swapping ? 'translate-y-3 scale-[0.985] opacity-25' : 'translate-y-0 scale-100 opacity-100'
            }`}
            style={{ width: STAGE_PAPER_W * scale, height: stageH }}
          >
            <div
              className="paper-shadow absolute left-0 top-0 rounded-md"
              style={{ width: STAGE_PAPER_W, transform: `scale(${scale})`, transformOrigin: 'top left' }}
            >
              <ResumePaper
                variant={current.variant}
                accent={accent}
                hideEmpty
                typography={{ font: 'sans', size: 10, lineHeight: 1.65 } as Typography}
                spacing={{ ...DEFAULT_SPACING, secGap: 11 }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  useEffect(() => {
    document.title = HOME_TITLE
  }, [])

  const colLeft = [templates[0], templates[1], templates[2]]
  const colRight = [templates[3], templates[4], templates[5]]

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* 顶栏 */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link to="/" className="group flex items-center gap-2.5 font-display text-lg font-semibold tracking-wide">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full bg-accent transition-transform duration-300 group-hover:scale-125"
              aria-hidden
            />
            素页简历
          </Link>
          <nav className="flex items-center gap-4 text-sm text-ink-2 sm:gap-6">
            <a href="#templates" className="link-underline hidden hover:text-ink sm:inline">
              模板展台
            </a>
            <a href="#privacy" className="link-underline hidden hover:text-ink sm:inline">
              隐私说明
            </a>
            <a href="#faq" className="link-underline hidden hover:text-ink md:inline">
              FAQ
            </a>
            <ThemeToggle />
            <Link
              to="/editor"
              className="rounded-lg bg-ink px-4 py-2 font-medium text-paper transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-accent-strong"
            >
              开始制作
            </Link>
          </nav>
        </div>
      </header>

      {/* 杂志刊头首屏：左大标题 + 陶土手绘笔触动效 | 右双列反向流动真实简历瀑布流 */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 md:py-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12">
        <div>
          <p className="hero-in inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.12em] text-accent-deep">
            <span className="inline-block h-[1.5px] w-6 bg-accent" aria-hidden />
            为求职者做的轻量开源简历工具
          </p>
          <h1
            className="hero-in mt-5 font-display text-4xl font-semibold leading-[1.2] tracking-[-0.015em] md:text-[48px]"
            style={{ animationDelay: '80ms' }}
          >
            不用注册，不收钱，
            <br />
            做出真正
            <span className="relative inline-block px-1 text-accent-strong">
              能过机筛
              <svg
                aria-hidden
                className="pointer-events-none absolute -bottom-1.5 left-0 h-3.5 w-full"
                viewBox="0 0 240 16"
                preserveAspectRatio="none"
              >
                <path
                  className="brush-path"
                  d="M4 11 Q 64 3, 124 9 T 236 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            的简历
          </h1>
          <p
            className="hero-in mt-6 max-w-[46ch] text-[15px] leading-relaxed text-ink-2"
            style={{ animationDelay: '160ms' }}
          >
            六套出版级简历模板、五款开源中文字体。填写信息 → 选模板 → 导出真实文本层 PDF，全程免费无水印，数据只保存在你自己的浏览器里。
          </p>
          <div className="hero-in mt-8 flex flex-wrap items-center gap-4" style={{ animationDelay: '240ms' }}>
            <Link
              to="/editor"
              className="inline-flex items-center gap-2 rounded-lg bg-accent-strong px-6 py-3 text-sm font-medium text-paper shadow-[0_10px_26px_-10px_rgba(184,92,63,0.55)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-ink hover:shadow-[0_14px_30px_-12px_rgba(25,25,25,0.35)]"
            >
              开始填写简历 <ArrowRight size={16} />
            </Link>
            <a
              href="#templates"
              className="inline-flex items-center rounded-lg border border-line bg-surface px-5 py-3 text-sm font-medium text-ink transition-[border-color,background-color] duration-200 hover:border-ink-2 hover:bg-paper"
            >
              试用 6 套模板
            </a>
          </div>
          <p className="hero-in mt-6 text-xs text-ink-2" style={{ animationDelay: '310ms' }}>
            断网可用 · 零水印 · 支持 Markdown 与 JSON 导入导出 · 真实文本 PDF
          </p>
        </div>

        {/* 右侧双列反向流动瀑布流（悬停暂停 + 放大聚焦 + 点击直达对应模板） */}
        <div
          className="hero-in waterfall grid h-[420px] grid-cols-2 gap-4 overflow-hidden [mask-image:linear-gradient(180deg,transparent,black_12%,black_88%,transparent)] lg:h-[560px]"
          style={{ animationDelay: '180ms' }}
          title="悬停可暂停流动，点击任意模板直接开始填写"
        >
          <div className="min-w-0 overflow-hidden">
            <div className="waterfall-up flex flex-col gap-4 pb-4">
              {[...colLeft, ...colLeft].map((t, i) => (
                <WaterfallCard key={`l-${t.variant}-${i}`} t={t} dup={i >= colLeft.length} />
              ))}
            </div>
          </div>
          <div className="min-w-0 overflow-hidden">
            <div className="waterfall-down flex flex-col gap-4 pb-4">
              {[...colRight, ...colRight].map((t, i) => (
                <WaterfallCard key={`r-${t.variant}-${i}`} t={t} dup={i >= colRight.length} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 三大核心卖点 */}
      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 80}>
              <div className="h-full rounded-xl border border-line bg-surface p-6 transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_14px_34px_-22px_rgba(184,92,63,0.4)]">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-strong">
                  <Icon size={18} />
                </div>
                <h2 className="mt-4 font-display text-base font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 交互式滑动胶囊模板展台 */}
      <section id="templates" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-16">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-semibold">六套模板，实时试看</h2>
              <p className="mt-2 text-sm text-ink-2">
                全部免费、均为真实文本导出，点击下方标签与色点即时切换，满意直接带入编辑器。
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <EditorialShowcase />
        </Reveal>
      </section>

      {/* 隐私声明条 */}
      <section id="privacy" className="mx-auto max-w-6xl scroll-mt-16 px-5">
        <Reveal>
          <div className="rounded-r-xl border border-line border-l-4 border-l-accent bg-surface p-6 text-sm leading-relaxed">
            <b className="font-semibold text-ink">你的简历只保存在你自己的设备上。</b>
            <span className="text-ink-2">
              {' '}
              本站是纯静态应用：没有后端服务器、没有统计埋点、没有任何接口请求（字体也是本地加载）。清除浏览器数据即可彻底删除所有内容。
            </span>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-5 py-16">
        <Reveal>
          <h2 className="text-center font-display text-3xl font-semibold">FAQ</h2>
        </Reveal>
        <Reveal delay={80}>
          <div className="mt-8 border-t border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 font-medium transition-colors duration-200 hover:text-accent-strong">
                  {f.q}
                  <span aria-hidden className="text-lg text-ink-2 transition-transform duration-300 group-open:rotate-45">
                    ＋
                  </span>
                </summary>
                <p className="max-w-[70ch] pb-4 text-sm leading-relaxed text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 页脚 */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 素页简历 PlainPage · 为求职者做的免费开源工具</span>
          <span>基于 React / Tailwind CSS / @react-pdf 等开源库构建</span>
        </div>
      </footer>
    </div>
  )
}
