import type { AnalysisOptions } from '../types'

export const DEFAULT_PROMPT =
  '이 프레임을 자세히 분석해서 한국어로 설명해 주세요. 보이는 사람, 물체, 배경, 행동, 분위기, 텍스트를 가능한 구체적으로 묘사해 주세요.'

export const DEFAULT_OPTIONS: AnalysisOptions = {
  maxTokens: 512,
  temperature: 0,
  imageSize: 448,
}

export const MODEL_READY_TEXT = '브라우저 비전 분석 (FastVLM 0.5B - WebGPU)'

