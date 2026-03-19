import type { LogEntry } from '../types'

type Props = {
  logs: LogEntry[]
  analyzing: boolean
}

export default function LogConsole({ logs, analyzing }: Props) {
  return (
    <div className="mt-3 rounded-3xl border border-white/10 bg-black/25 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-400">로그 콘솔</div>
        {analyzing ? <div className="text-xs text-brand-lavender">분석 진행 중...</div> : null}
      </div>

      <div
        className="mt-2 max-h-44 overflow-auto rounded-2xl border border-white/10 bg-black/45 px-3 py-2"
        role="log"
        aria-label="분석 로그"
      >
        {logs.length === 0 ? (
          <div className="font-mono text-[13px] text-slate-500">아직 로그가 없습니다.</div>
        ) : (
          logs.map((l, idx) => (
            <div
              key={`${l.atSec}-${idx}`}
              className="font-mono text-[13px] text-slate-300 whitespace-pre-wrap leading-relaxed py-0.5"
            >
              {l.line}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

