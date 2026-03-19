import type { AnalysisOptions, AnalysisResult, FramePreview } from '../types'
import PromptBox from './PromptBox'
import OptionsRow from './OptionsRow'
import ResultPreview from './ResultPreview'
import ResultMarkdown from './ResultMarkdown'

type Props = {
  analyzing: boolean
  prompt: string
  onPromptChange: (value: string) => void
  options: AnalysisOptions
  onOptionsChange: (next: AnalysisOptions) => void
  preview: FramePreview | null
  result: AnalysisResult | null
}

function formatStatus(result: AnalysisResult) {
  const seconds = result.totalSeconds.toFixed(1)
  const throughput = result.throughputTokensPerSec.toFixed(1)
  return `${result.tokens}토큰 / ${seconds}초 (${throughput} t/s)`
}

export default function AnalysisPanel({
  analyzing,
  prompt,
  onPromptChange,
  options,
  onOptionsChange,
  preview,
  result,
}: Props) {
  return (
    <section className="rounded-3xl border border-line-soft/80 bg-panel-700/55 shadow-soft overflow-hidden">
      <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4">
        <h2 className="text-slate-200 font-semibold tracking-tight">분석 결과</h2>
        <div className="text-sm text-slate-400 whitespace-nowrap">
          {result ? (formatStatus(result) as string) : analyzing ? '분석 중...' : '대기 중'}
        </div>
      </div>

      <div className="px-6 pb-6">
        <div>
          <PromptBox prompt={prompt} onPromptChange={onPromptChange} disabled={analyzing} />
        </div>

        <div className="mt-4">
          <OptionsRow options={options} onOptionsChange={onOptionsChange} disabled={analyzing} />
        </div>

        <div className="mt-4">
          <ResultPreview preview={preview} />
        </div>

        <div className="mt-4">
          <ResultMarkdown markdown={result?.markdown ?? null} loading={analyzing} />
        </div>
      </div>
    </section>
  )
}

