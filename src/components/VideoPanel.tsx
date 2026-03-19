import type { LogEntry, VideoMeta } from '../types'
import LogConsole from './LogConsole'

type Props = {
  videoMeta: VideoMeta | null
  videoLoaded: boolean
  analyzing: boolean
  canAnalyze: boolean
  errorMessage: string | null
  onAnalyze: () => void
  logs: LogEntry[]
}

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 animate-spin text-navy-950"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function formatDuration(sec: number) {
  const total = Math.max(0, Math.floor(sec))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function VideoPanel({
  videoMeta,
  videoLoaded,
  analyzing,
  canAnalyze,
  errorMessage,
  onAnalyze,
  logs,
}: Props) {
  return (
    <section className="rounded-3xl border border-line-soft/80 bg-panel-700/55 shadow-soft overflow-hidden">
      <div className="px-6 pt-6 pb-4">
        <h2 className="text-slate-200 font-semibold tracking-tight">영상 플레이어</h2>
      </div>

      <div className="px-6">
        <div className="aspect-video rounded-2xl border border-white/10 bg-navy-900/40 overflow-hidden relative">
          {videoLoaded && videoMeta ? (
            <video
              src={videoMeta.objectUrl}
              controls
              preload="metadata"
              className="h-full w-full object-contain bg-black"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-slate-400 text-sm">영상을 선택하면 여기에서 재생됩니다.</div>
                <div className="mt-2 text-xs text-slate-500 font-mono">local://video</div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="text-xs text-slate-300/90">
            {videoLoaded && videoMeta
              ? `로드 완료 · ${videoMeta.width}x${videoMeta.height} · ${formatDuration(videoMeta.durationSec)}`
              : '영상 없음'}
          </div>
          {videoLoaded && !analyzing ? (
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1">
              <svg aria-hidden="true" className="h-4 w-4 text-brand-purple2" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 7v10l10-5-10-5Z"
                  fill="currentColor"
                  fillOpacity="0.9"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </svg>
              <span className="text-xs text-slate-200">분석 준비 완료</span>
            </div>
          ) : null}
        </div>

        {videoMeta ? (
          <div className="mt-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-xs text-slate-300">
            <div>파일명: {videoMeta.fileName}</div>
            <div className="mt-1">형식: {videoMeta.mimeType || '알 수 없음'}</div>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-3 rounded-2xl border border-brand-coral/30 bg-brand-coral/10 px-4 py-3 text-sm text-rose-200">
            {errorMessage}
          </div>
        ) : null}

        <button
          type="button"
          onClick={onAnalyze}
          disabled={!canAnalyze}
          aria-label="화면 분석 시작"
          className="mt-5 mb-3 w-full h-12 rounded-2xl bg-brand-coral/90 px-5 font-bold text-navy-950 shadow-glow transition-colors hover:bg-brand-coral disabled:cursor-not-allowed disabled:opacity-45 flex items-center justify-center gap-2"
        >
          {analyzing ? <Spinner /> : null}
          {analyzing ? '분석 요청 중...' : '화면 분석'}
        </button>
      </div>

      <div className="px-6 pb-6">
        <LogConsole logs={logs} analyzing={analyzing} />
      </div>
    </section>
  )
}

