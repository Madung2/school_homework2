import type { FramePreview } from '../types'

type Props = {
  preview: FramePreview | null
}

export default function ResultPreview({ preview }: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-navy-900/30 overflow-hidden">
      {preview ? (
        <>
          <div className="relative">
            <img
              src={preview.imageUrl}
              alt="분석 대상 프레임 미리보기"
              className="w-full h-auto object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          </div>
          <div className="p-3 flex justify-end">
            <span className="text-[12px] text-slate-300/90 bg-white/5 border border-white/10 rounded-full px-3 py-1">
              {preview.caption}
            </span>
          </div>
        </>
      ) : (
        <div className="p-6 text-center">
          <div className="text-slate-500 text-sm">분석 시작 전에는 미리보기가 표시되지 않습니다.</div>
        </div>
      )}
    </div>
  )
}

