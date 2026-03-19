import { useMemo } from 'react'
import { MODEL_READY_TEXT } from '../sample/mockData'

type Props = {
  modelReady: boolean
  modelLoading: boolean
  modelError: string | null
  videoLoaded: boolean
  analyzing: boolean
}

export default function StatusBanner({ modelReady, modelLoading, modelError, videoLoaded, analyzing }: Props) {
  const progress = useMemo(() => {
    if (modelError) return 0.18
    if (!modelReady) return 0.18
    if (modelLoading) return 0.54
    if (analyzing) return 0.92
    if (videoLoaded) return 0.62
    return 0.45
  }, [modelError, modelReady, modelLoading, videoLoaded, analyzing])

  return (
    <section className="rounded-3xl border border-line-soft bg-panel-700/70 shadow-glow px-6 py-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={[
            'mt-1 inline-block h-3 w-3 rounded-full',
            modelError
              ? 'bg-brand-coral shadow-[0_0_0_4px_rgba(251,113,133,0.12)]'
              : modelReady
                ? 'bg-brand-green shadow-[0_0_0_4px_rgba(52,211,153,0.12)]'
                : 'bg-slate-600',
          ].join(' ')}
        />
        <div className="flex-1">
          <p className="text-slate-200 font-semibold tracking-tight">{MODEL_READY_TEXT}</p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full border border-line-soft/80 bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-purple to-brand-lavender transition-[width] duration-500"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-slate-400">
            {modelError
              ? modelError
              : analyzing
              ? '분석을 진행하는 중입니다...'
              : modelLoading
                ? '첫 분석을 위해 브라우저 모델을 불러오는 중입니다...'
              : videoLoaded
                ? '영상이 로드되었습니다. 화면 분석을 시작하세요.'
                : modelReady
                  ? '로컬 영상 파일을 선택하면 브라우저에서 직접 분석합니다.'
                  : '모델을 준비하는 중입니다...'}
          </div>
        </div>
      </div>
    </section>
  )
}

