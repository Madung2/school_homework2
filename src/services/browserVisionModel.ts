import type { ModelOutput, Tensor } from '@huggingface/transformers'
import type { AnalysisOptions } from '../types'

const MODEL_ID = 'onnx-community/FastVLM-0.5B-ONNX'
export const MODEL_LABEL = 'FastVLM 0.5B (WebGPU)'

type TransformersModule = typeof import('@huggingface/transformers')
type ModelBundle = {
  processor: Awaited<ReturnType<TransformersModule['AutoProcessor']['from_pretrained']>>
  model: Awaited<ReturnType<TransformersModule['AutoModelForImageTextToText']['from_pretrained']>>
}

type ProgressInfo = {
  status?: string
  progress?: number
  file?: string
}

let modelBundlePromise: Promise<ModelBundle> | null = null
let transformersModulePromise: Promise<TransformersModule> | null = null

async function loadTransformers() {
  if (!transformersModulePromise) {
    transformersModulePromise = import('@huggingface/transformers')
  }

  return transformersModulePromise
}

function getSequenceTensor(output: Tensor | ModelOutput) {
  if ('sequences' in output) {
    return output.sequences as Tensor
  }

  return output as Tensor
}

export function isWebGpuSupported() {
  return typeof navigator !== 'undefined' && 'gpu' in navigator
}

function emitProgress(info: ProgressInfo, onProgress?: (message: string) => void) {
  if (!onProgress) return

  if (info.status === 'progress' && typeof info.progress === 'number') {
    onProgress(`모델 다운로드 ${Math.round(info.progress)}%`)
    return
  }

  if (info.status === 'done' && info.file) {
    onProgress(`모델 파일 준비 완료: ${info.file}`)
  }
}

export async function ensureVisionModel(onProgress?: (message: string) => void) {
  if (!isWebGpuSupported()) {
    throw new Error('이 브라우저에서는 WebGPU를 사용할 수 없습니다. 최신 Chrome 또는 Edge를 사용해 주세요.')
  }

  if (!modelBundlePromise) {
    onProgress?.('브라우저 비전 모델을 초기화합니다...')
    modelBundlePromise = (async () => {
      const { AutoProcessor, AutoModelForImageTextToText } = await loadTransformers()

      const processor = await AutoProcessor.from_pretrained(MODEL_ID, {
        progress_callback: (info: ProgressInfo) => emitProgress(info, onProgress),
      })

      const model = await AutoModelForImageTextToText.from_pretrained(MODEL_ID, {
        device: 'webgpu',
        dtype: {
          embed_tokens: 'fp16',
          vision_encoder: 'q4',
          decoder_model_merged: 'q4',
        },
        progress_callback: (info: ProgressInfo) => emitProgress(info, onProgress),
      })

      return { processor, model }
    })().catch((error) => {
      modelBundlePromise = null
      throw error
    })
  }

  return modelBundlePromise
}

export async function runVisionInference({
  imageBlob,
  prompt,
  options,
  onProgress,
}: {
  imageBlob: Blob
  prompt: string
  options: AnalysisOptions
  onProgress?: (message: string) => void
}) {
  const { processor, model } = await ensureVisionModel(onProgress)
  const { RawImage } = await loadTransformers()
  const image = await RawImage.fromBlob(imageBlob)

  const messages = [
    {
      role: 'user',
      content: `<image>${prompt}`,
    },
  ]

  const chatPrompt = processor.apply_chat_template(messages, {
    add_generation_prompt: true,
  })

  const inputs = await processor(image, chatPrompt, {
    add_special_tokens: false,
  })

  const startedAt = performance.now()
  const outputs = await model.generate({
    ...inputs,
    max_new_tokens: Math.max(32, Math.floor(options.maxTokens)),
    do_sample: options.temperature > 0,
    temperature: Math.max(0, options.temperature),
  })
  const elapsedSec = Math.max((performance.now() - startedAt) / 1000, 0.001)
  const sequenceTensor = getSequenceTensor(outputs)

  const promptTokenCount = inputs.input_ids.dims.at(-1) ?? 0
  const generated = sequenceTensor.slice(null, [promptTokenCount, null])
  const decoded = processor.batch_decode(generated, {
    skip_special_tokens: true,
  })

  const generatedTokens = Math.max((sequenceTensor.dims.at(-1) ?? 0) - promptTokenCount, 0)

  return {
    text: decoded[0]?.trim() || '모델이 결과를 생성하지 못했습니다.',
    elapsedSec,
    generatedTokens,
    modelLabel: MODEL_LABEL,
  }
}
