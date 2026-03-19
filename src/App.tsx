import { useEffect, useMemo, useRef, useState } from 'react'
import AppLayout from './components/AppLayout'
import StatusBanner from './components/StatusBanner'
import VideoInputBar from './components/UrlDownloadBar'
import VideoPanel from './components/VideoPanel'
import AnalysisPanel from './components/AnalysisPanel'
import type { AnalysisOptions, AnalysisResult, FramePreview, LogEntry, VideoMeta } from './types'
import { DEFAULT_OPTIONS, DEFAULT_PROMPT } from './sample/mockData'
import { analyzeVideo, loadLocalVideo } from './services/videoService'
import { isWebGpuSupported } from './services/browserVisionModel'

function isSafeNumber(value: unknown, fallback: number) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value)
  return fallback
}

export default function App() {
  // 요구사항: 상태가 명확히 분리되어야 함
  const [modelReady, setModelReady] = useState(false)
  const [modelLoading, setModelLoading] = useState(false)
  const [modelError, setModelError] = useState<string | null>(null)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [loadingVideo, setLoadingVideo] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [options, setOptions] = useState<AnalysisOptions>(DEFAULT_OPTIONS)
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT)
  const [preview, setPreview] = useState<FramePreview | null>(null)
  const [videoMeta, setVideoMeta] = useState<VideoMeta | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const videoObjectUrlRef = useRef<string | null>(null)
  const previewObjectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    if (isWebGpuSupported()) {
      setModelReady(true)
      setModelError(null)
      return
    }

    setModelReady(false)
    setModelError('이 브라우저에서는 WebGPU를 사용할 수 없습니다. 최신 Chrome 또는 Edge를 사용해 주세요.')
  }, [])

  useEffect(() => {
    const nextUrl = videoMeta?.objectUrl ?? null
    const prevUrl = videoObjectUrlRef.current
    if (prevUrl && prevUrl !== nextUrl) {
      URL.revokeObjectURL(prevUrl)
    }
    videoObjectUrlRef.current = nextUrl
  }, [videoMeta?.objectUrl])

  useEffect(() => {
    const nextUrl = preview?.imageUrl ?? null
    const prevUrl = previewObjectUrlRef.current
    if (prevUrl && prevUrl !== nextUrl) {
      URL.revokeObjectURL(prevUrl)
    }
    previewObjectUrlRef.current = nextUrl
  }, [preview?.imageUrl])

  useEffect(() => {
    return () => {
      if (videoObjectUrlRef.current) URL.revokeObjectURL(videoObjectUrlRef.current)
      if (previewObjectUrlRef.current) URL.revokeObjectURL(previewObjectUrlRef.current)
    }
  }, [])

  const onFileSelect = async (file: File | null) => {
    if (!file) return

    setLoadingVideo(true)
    setVideoLoaded(false)
    setVideoMeta(null)
    setPreview(null)
    setResult(null)
    setLogs([])
    setAnalyzing(false)
    setLoadError(null)

    try {
      const res = await loadLocalVideo(file)
      setVideoMeta(res)
      setVideoLoaded(true)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : '영상을 불러오지 못했습니다.')
    } finally {
      setLoadingVideo(false)
    }
  }

  const onAnalyze = async () => {
    if (!videoMeta || !videoLoaded || !modelReady) return

    setAnalyzing(true)
    setModelLoading(true)
    setResult(null)
    setLogs([])
    setLoadError(null)

    try {
      const res = await analyzeVideo({
        videoMeta,
        prompt,
        options,
        onLog: (entry) => setLogs((prev) => [...prev, entry]),
      })
      setPreview(res.preview)
      setResult(res.result)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : '분석 중 오류가 발생했습니다.')
    } finally {
      setAnalyzing(false)
      setModelLoading(false)
    }
  }

  const canAnalyze = useMemo(
    () => videoLoaded && modelReady && !analyzing && !loadingVideo,
    [videoLoaded, modelReady, analyzing, loadingVideo],
  )

  return (
    <AppLayout>
      <StatusBanner
        modelReady={modelReady}
        modelLoading={modelLoading}
        modelError={modelError}
        videoLoaded={videoLoaded}
        analyzing={analyzing}
      />

      <VideoInputBar
        selectedFileName={videoMeta?.fileName ?? null}
        loading={loadingVideo || analyzing}
        onFileSelect={onFileSelect}
      />

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <VideoPanel
          videoMeta={videoMeta}
          videoLoaded={videoLoaded}
          analyzing={analyzing}
          canAnalyze={canAnalyze}
          errorMessage={loadError}
          onAnalyze={onAnalyze}
          logs={logs}
        />
        <AnalysisPanel
          analyzing={analyzing}
          prompt={prompt}
          onPromptChange={setPrompt}
          options={options}
          onOptionsChange={(next) => {
            // 숫자 안전성(추후 API 연결 시에도 방어적으로 처리)
            setOptions({
              maxTokens: Math.max(1, Math.floor(isSafeNumber(next.maxTokens, DEFAULT_OPTIONS.maxTokens))),
              temperature: isSafeNumber(next.temperature, DEFAULT_OPTIONS.temperature),
              imageSize: Math.max(64, Math.floor(isSafeNumber(next.imageSize, DEFAULT_OPTIONS.imageSize))),
            })
          }}
          preview={preview}
          result={result}
        />
      </div>
    </AppLayout>
  )
}

