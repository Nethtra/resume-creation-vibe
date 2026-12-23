/**
 * PDF 文本排版工具（@react-pdf/renderer v4.9 / textkit 适配）：
 *
 * 1. normalizePdfText：
 *    HTML 预览默认 white-space: normal，表单 textarea 里粘贴自带的硬换行（\r?\n）
 *    在预览里会被折叠为空格；而 @react-pdf 的 <Text> 会把每个 \n 当作强制分段。
 *    统一把行内文本的换行折叠为单个空格，保证 PDF 与编辑器实时预览排版一致。
 *
 * 2. cjkHyphenationCallback：
 *    @react-pdf/textkit 4.x 内置断词器只按空格分词并走英文连字符词典，导致：
 *    - 连续无空格中文被当作单个不可断词块，撑出页面右边距；
 *    - 中英文紧贴（如 `DataWorks补数`、`配置使用RPA`）在 scriptItemizer 切 run 处
 *      被插入英文连字符 `-` 并异常提前换行。
 *    通过 Font.registerHyphenationCallback 在可断位置插入空串 `''`（textkit 会将其
 *    转成零宽 glue，不插入 `-` 且不在 PDF 文本层增加任何多余字符，保持 ATS 100% 纯净），
 *    同时做中文标点避头尾（Kinsoku）与长 URL/箭头链按分隔符断行。
 */

/** CJK 字符与全角标点（可逐字断行） */
const CJK_RE = /[\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF\u3000-\u303F]/

/** 避头标点：不可出现在行首，需粘附在前一词块末尾 */
const NO_START_RE = /^[，。、；：！？）》】」』”’·…—～.,;:!?)\]}%‰℃]+$/

/** 避尾标点：不可出现在行尾，需粘附在后一词块开头 */
const NO_END_RE = /^[（《【「『“‘(\[{]+$/

/** 非 CJK 长串中允许在其后断行的分隔符（如 URL、流程链、连字符） */
const BREAK_AFTER_RE = /^[/→|–—-]$/

/** 将行内文本中的硬换行折叠为空格，与 HTML 预览（white-space: normal）保持一致 */
export function normalizePdfText(text?: string): string {
  if (!text) return ''
  return text.replace(/\s*[\r\n]+\s*/g, ' ')
}

/**
 * 注册到 @react-pdf/renderer `Font.registerHyphenationCallback` 的中日韩混排断行器。
 */
export function cjkHyphenationCallback(word: string): string[] {
  if (!word || word.trim() === '') return [word]

  const chars = Array.from(word)
  const rawTokens: string[] = []
  let latinBuf = ''
  let hasCjk = false

  const flushLatin = () => {
    if (latinBuf) {
      rawTokens.push(latinBuf)
      latinBuf = ''
    }
  }

  for (const ch of chars) {
    if (CJK_RE.test(ch)) {
      hasCjk = true
      flushLatin()
      rawTokens.push(ch)
    } else if (BREAK_AFTER_RE.test(ch)) {
      latinBuf += ch
      flushLatin()
    } else {
      latinBuf += ch
    }
  }
  flushLatin()

  // 避头尾（Kinsoku）：先处理行尾禁止符号，再处理行首禁止符号
  const pass1: string[] = []
  let pendingPrefix = ''
  for (const tok of rawTokens) {
    if (NO_END_RE.test(tok)) {
      pendingPrefix += tok
    } else {
      pass1.push(pendingPrefix + tok)
      pendingPrefix = ''
    }
  }
  if (pendingPrefix) {
    if (pass1.length > 0) pass1[pass1.length - 1] += pendingPrefix
    else pass1.push(pendingPrefix)
  }

  const tokens: string[] = []
  for (const tok of pass1) {
    if (NO_START_RE.test(tok) && tokens.length > 0) {
      tokens[tokens.length - 1] += tok
    } else {
      tokens.push(tok)
    }
  }

  // 在相邻词块之间插入 ''（零宽 glue），允许无连字符断行
  const parts: string[] = []
  for (let i = 0; i < tokens.length; i += 1) {
    if (i > 0) parts.push('')
    parts.push(tokens[i])
  }

  // 跨 run 边界（如 Latin「DataWorks」紧贴 Han「补数」）：
  // 在含 CJK 的 run 首尾补 ''，防止 textkit 在不同 script run 之间插入 '-' 连字符
  if (hasCjk && tokens.length > 0) {
    if (!NO_START_RE.test(tokens[0])) parts.unshift('')
    if (!NO_END_RE.test(tokens[tokens.length - 1])) parts.push('')
  }

  return parts
}
