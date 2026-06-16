// フェーズ2: Claude API を使ったAIアノテーション生成
// フェーズ1では getMockAnnotations() を使用する

import type { AIAnalysisRequest, AIAnalysisResult } from './types'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function analyzeWithClaude(_req: AIAnalysisRequest): Promise<AIAnalysisResult> {
  throw new Error('フェーズ2で実装予定')
}
