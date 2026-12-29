import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

// Renders case-study markdown bodies. The `.prose` styles in globals.css
// brand every element via the design-system tokens. react-markdown runs fine
// in a Server Component (pure render, no client JS).
export function Markdown({ children, lang }: { children: string; lang?: string }) {
  return (
    <div className="prose" lang={lang}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  )
}
