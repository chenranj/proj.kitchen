import type { ReactNode } from 'react'

// 轻量内联 Markdown 渲染：支持 **粗体**、*斜体*、`代码` 以及 \* \` 转义。
// 注意：食材用量中存在作为乘号的裸 `*`（如 "300g * 2 人"），因此单个 `*`
// 只有紧贴文字（星号内侧无空格）且能找到配对时才视为斜体，其余原样输出。
function parseInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let buf = ''
  let key = 0

  const flush = () => {
    if (buf) {
      nodes.push(buf)
      buf = ''
    }
  }

  let i = 0
  while (i < text.length) {
    const ch = text[i]

    if (ch === '\\' && (text[i + 1] === '*' || text[i + 1] === '`')) {
      buf += text[i + 1]
      i += 2
      continue
    }

    if (ch === '`') {
      const end = text.indexOf('`', i + 1)
      if (end > i + 1) {
        flush()
        nodes.push(
          <code key={key++} className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]">
            {text.slice(i + 1, end)}
          </code>,
        )
        i = end + 1
        continue
      }
    }

    if (ch === '*' && text[i + 1] === '*') {
      const end = text.indexOf('**', i + 2)
      if (end !== -1 && text.slice(i + 2, end).trim()) {
        flush()
        nodes.push(<strong key={key++}>{parseInline(text.slice(i + 2, end))}</strong>)
        i = end + 2
        continue
      }
    }

    if (ch === '*' && text[i + 1] && text[i + 1] !== ' ' && text[i + 1] !== '*') {
      let end = -1
      for (let j = i + 1; j < text.length; j++) {
        if (text[j] === '*' && text[j - 1] !== ' ' && text[j - 1] !== '\\' && text[j + 1] !== '*') {
          end = j
          break
        }
      }
      if (end !== -1) {
        flush()
        nodes.push(<em key={key++}>{parseInline(text.slice(i + 1, end))}</em>)
        i = end + 1
        continue
      }
    }

    buf += ch
    i++
  }
  flush()
  return nodes
}

export function InlineMarkdown({ text }: { text: string }) {
  return <>{parseInline(text)}</>
}
