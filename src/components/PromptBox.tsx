type Props = {
  prompt: string
  onPromptChange: (value: string) => void
  disabled?: boolean
}

export default function PromptBox({ prompt, onPromptChange, disabled }: Props) {
  return (
    <div>
      <div className="text-xs text-slate-400 mb-2">프롬프트</div>
      <textarea
        aria-label="프롬프트 입력"
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        disabled={disabled}
        className="w-full min-h-28 rounded-2xl border border-white/10 bg-navy-900/40 px-4 py-3 text-slate-100 placeholder:text-slate-600 resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple2 disabled:opacity-70"
      />
    </div>
  )
}

