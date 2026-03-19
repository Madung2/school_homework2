import type { AnalysisOptions } from '../types'

type Props = {
  options: AnalysisOptions
  onOptionsChange: (next: AnalysisOptions) => void
  disabled?: boolean
}

function NumberInput({
  label,
  value,
  onChange,
  step,
  min,
  disabled,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  step?: number
  min?: number
  disabled?: boolean
}) {
  return (
    <div>
      <div className="text-xs text-slate-400 mb-1">{label}</div>
      <input
        aria-label={label}
        type="number"
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        step={step}
        min={min}
        disabled={disabled}
        className="h-12 w-full rounded-2xl border border-white/10 bg-navy-900/40 px-4 text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple2"
      />
    </div>
  )
}

export default function OptionsRow({ options, onOptionsChange, disabled }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className={disabled ? 'opacity-70' : ''}>
        <NumberInput
          label="Max Tokens"
          value={options.maxTokens}
          min={1}
          step={1}
          onChange={(value) => onOptionsChange({ ...options, maxTokens: value })}
          disabled={disabled}
        />
      </div>

      <div className={disabled ? 'opacity-70' : ''}>
        <NumberInput
          label="Temperature"
          value={options.temperature}
          step={0.1}
          min={0}
          onChange={(value) => onOptionsChange({ ...options, temperature: value })}
          disabled={disabled}
        />
      </div>

      <div className={disabled ? 'opacity-70' : ''}>
        <div>
          <div className="text-xs text-slate-400 mb-1">이미지 크기</div>
          <select
            aria-label="이미지 크기"
            value={options.imageSize}
            disabled={disabled}
            onChange={(e) => onOptionsChange({ ...options, imageSize: Number(e.target.value) })}
            className="h-12 w-full rounded-2xl border border-white/10 bg-navy-900/40 px-4 text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple2"
          >
            <option value={224}>224px</option>
            <option value={448}>448px</option>
            <option value={768}>768px</option>
          </select>
        </div>
      </div>
    </div>
  )
}

