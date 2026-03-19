import { useId } from 'react'

type Props = {
  selectedFileName: string | null
  onFileSelect: (file: File | null) => void
  loading: boolean
}

export default function VideoInputBar({
  selectedFileName,
  onFileSelect,
  loading,
}: Props) {
  const inputId = useId()

  return (
    <section className="mt-4 rounded-3xl border border-line-soft/80 bg-panel-700/55 shadow-soft px-4 py-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label htmlFor={inputId} className="sr-only">
          로컬 영상 파일 선택
        </label>
        <input
          id={inputId}
          aria-label="로컬 영상 파일 선택"
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          className="sr-only"
          disabled={loading}
          onChange={(e) => {
            onFileSelect(e.target.files?.[0] ?? null)
            e.currentTarget.value = ''
          }}
        />

        <div className="flex-1 h-12 rounded-2xl border border-white/10 bg-navy-900/40 px-4 text-slate-100 flex items-center">
          <span className={selectedFileName ? 'text-slate-100' : 'text-slate-500'}>
            {selectedFileName ?? 'mp4 또는 webm 파일을 선택하세요.'}
          </span>
        </div>

        <label
          htmlFor={inputId}
          className={[
            'h-12 rounded-2xl bg-brand-purple2/90 px-5 font-semibold text-navy-950 shadow-glow transition-colors hover:bg-brand-purple2',
            'inline-flex cursor-pointer items-center justify-center',
            loading ? 'pointer-events-none opacity-45' : '',
          ].join(' ')}
        >
          {loading ? '불러오는 중...' : '영상 선택'}
        </label>
      </div>
    </section>
  )
}

