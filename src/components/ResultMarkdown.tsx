import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Props = {
  markdown: string | null
  loading?: boolean
}

export default function ResultMarkdown({ markdown, loading }: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black/20 overflow-hidden">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="text-xs text-slate-400">결과 텍스트</div>
        {loading ? <div className="text-xs text-brand-lavender">생성 중...</div> : null}
      </div>

      <div className="px-4 pb-4">
        <div className="max-h-72 overflow-auto rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
          {markdown ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h3: ({ ...props }) => (
                  <h3
                    {...props}
                    className="mt-4 text-lg font-semibold text-slate-100"
                  />
                ),
                strong: ({ ...props }) => (
                  <strong {...props} className="font-semibold text-slate-100" />
                ),
                p: ({ ...props }) => (
                  <p {...props} className="text-slate-300 leading-relaxed mb-2" />
                ),
                ul: ({ ...props }) => (
                  <ul {...props} className="list-disc pl-5 space-y-1" />
                ),
                li: ({ ...props }) => (
                  <li {...props} className="text-slate-300 leading-relaxed" />
                ),
              }}
            >
              {markdown}
            </ReactMarkdown>
          ) : (
            <div className="text-slate-500 text-sm">
              {loading ? '분석 결과를 생성하는 중입니다.' : '아직 결과가 없습니다.'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

