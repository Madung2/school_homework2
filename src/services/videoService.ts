import type { AnalyzeVideoPayload, AnalyzeVideoResponse, LogEntry, VideoMeta } from '../types'
import { runVisionInference } from './browserVisionModel'

function createLogger(onLog?: (entry: LogEntry) => void) {
  const startedAt = performance.now()

  return (message: string) => {
    const atSec = Number(((performance.now() - startedAt) / 1000).toFixed(2))
    onLog?.({
      atSec,
      line: `[${atSec.toFixed(2)}s] ${message}`,
    })
  }
}

function formatTimestamp(sec: number) {
  const total = Math.max(0, Math.floor(sec))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function waitForEvent(target: HTMLMediaElement, eventName: 'loadedmetadata' | 'seeked') {
  return new Promise<void>((resolve, reject) => {
    const onSuccess = () => {
      cleanup()
      resolve()
    }

    const onError = () => {
      cleanup()
      reject(new Error(`비디오 처리 중 '${eventName}' 이벤트를 기다리는 데 실패했습니다.`))
    }

    const cleanup = () => {
      target.removeEventListener(eventName, onSuccess)
      target.removeEventListener('error', onError)
    }

    target.addEventListener(eventName, onSuccess, { once: true })
    target.addEventListener('error', onError, { once: true })
  })
}

async function loadMetadataFromObjectUrl(objectUrl: string) {
  const video = document.createElement('video')
  video.preload = 'metadata'
  video.muted = true
  video.playsInline = true
  video.src = objectUrl

  await waitForEvent(video, 'loadedmetadata')

  return {
    durationSec: Number.isFinite(video.duration) ? video.duration : 0,
    width: video.videoWidth,
    height: video.videoHeight,
  }
}

export async function loadLocalVideo(file: File): Promise<VideoMeta> {
  const objectUrl = URL.createObjectURL(file)

  try {
    const meta = await loadMetadataFromObjectUrl(objectUrl)

    return {
      fileName: file.name,
      objectUrl,
      mimeType: file.type || 'video/mp4',
      sizeBytes: file.size,
      durationSec: meta.durationSec,
      width: meta.width,
      height: meta.height,
    }
  } catch (error) {
    URL.revokeObjectURL(objectUrl)
    throw error
  }
}

async function extractRepresentativeFrame(videoMeta: VideoMeta, targetSize: number) {
  const video = document.createElement('video')
  video.preload = 'auto'
  video.muted = true
  video.playsInline = true
  video.src = videoMeta.objectUrl

  await waitForEvent(video, 'loadedmetadata')

  const safeDuration = Number.isFinite(videoMeta.durationSec) ? videoMeta.durationSec : video.duration
  const targetTime = Math.min(Math.max(safeDuration * 0.35, 0), Math.max(safeDuration - 0.05, 0))
  video.currentTime = targetTime

  await waitForEvent(video, 'seeked')

  const longestEdge = Math.max(video.videoWidth, video.videoHeight, 1)
  const scale = targetSize / longestEdge
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale))
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale))

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('프레임 추출에 필요한 canvas 컨텍스트를 만들지 못했습니다.')
  }

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((nextBlob) => {
      if (nextBlob) {
        resolve(nextBlob)
        return
      }

      reject(new Error('추출된 프레임을 이미지로 저장하지 못했습니다.'))
    }, 'image/jpeg', 0.92)
  })

  return {
    imageBlob: blob,
    imageUrl: URL.createObjectURL(blob),
    timestampSec: targetTime,
    caption: `대표 프레임 · ${formatTimestamp(targetTime)}`,
  }
}

export async function analyzeVideo(payload: AnalyzeVideoPayload): Promise<AnalyzeVideoResponse> {
  const { videoMeta, prompt, options, onLog } = payload
  const log = createLogger(onLog)

  log(`영상 로드 완료: ${videoMeta.fileName}`)
  log('대표 프레임을 추출하는 중입니다...')

  const preview = await extractRepresentativeFrame(videoMeta, options.imageSize)
  log(`대표 프레임 추출 완료 (${formatTimestamp(preview.timestampSec)})`)
  log('브라우저 비전 모델로 프레임을 분석합니다...')

  const inference = await runVisionInference({
    imageBlob: preview.imageBlob,
    prompt,
    options,
    onProgress: (message) => log(message),
  })

  log(`추론 완료: ${inference.generatedTokens}토큰 생성`)

  return {
    preview: {
      imageUrl: preview.imageUrl,
      caption: preview.caption,
      timestampSec: preview.timestampSec,
    },
    result: {
      tokens: inference.generatedTokens,
      totalSeconds: Number(inference.elapsedSec.toFixed(1)),
      throughputTokensPerSec: Number((inference.generatedTokens / inference.elapsedSec).toFixed(1)),
      modelLabel: inference.modelLabel,
      markdown: [
        '### 프레임 분석',
        '',
        inference.text,
        '',
        '### 분석 메타데이터',
        '',
        `- 모델: ${inference.modelLabel}`,
        `- 대표 시점: ${formatTimestamp(preview.timestampSec)}`,
        `- 원본 해상도: ${videoMeta.width}x${videoMeta.height}`,
        `- 파일명: ${videoMeta.fileName}`,
      ].join('\n'),
    },
  }
}

