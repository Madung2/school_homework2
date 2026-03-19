export type AnalysisOptions = {
  maxTokens: number
  temperature: number
  imageSize: number // px
}

export type LogEntry = {
  atSec: number
  line: string
}

export type VideoMeta = {
  fileName: string
  objectUrl: string
  mimeType: string
  sizeBytes: number
  durationSec: number
  width: number
  height: number
}

export type FramePreview = {
  imageUrl: string
  caption: string
  timestampSec: number
}

export type AnalysisResult = {
  tokens: number
  totalSeconds: number
  throughputTokensPerSec: number
  markdown: string
  modelLabel: string
}

export type AnalyzeVideoPayload = {
  videoMeta: VideoMeta
  prompt: string
  options: AnalysisOptions
  onLog?: (entry: LogEntry) => void
}

export type AnalyzeVideoResponse = {
  preview: FramePreview
  result: AnalysisResult
}

