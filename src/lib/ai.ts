import { db } from './db'

interface AIPlatform {
  id: string
  name: string
  baseUrl: string
  models: string[]
  defaultModel: string
  apiKeyHeader?: string
}

const PLATFORMS: AIPlatform[] = [
  { id: 'qwen', name: '通义千问', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen4-max', 'qwen3.7-plus', 'qwen3.8-flash', 'qwen-max', 'qwen-long'], defaultModel: 'qwen3.8-flash' },
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com', models: ['deepseek-flash', 'deepseek-v4-pro'], defaultModel: 'deepseek-flash' },
  { id: 'kimi', name: 'Kimi', baseUrl: 'https://api.moonshot.cn/v1', models: ['kimi-k3.2-flash', 'kimi-k3.1-pro', 'kimi-k3.1-pro-highspeed', 'kimi-k3', 'kimi-k2.7-code-highspeed', 'kimi-k2.7-code', 'kimi-k2.6'], defaultModel: 'kimi-k3.2-flash' },
  { id: 'minimax', name: 'MiniMax', baseUrl: 'https://api.minimax.chat/v1', models: ['MiniMax-M4', 'MiniMax-M3.1-Flash', 'MiniMax-M3', 'MiniMax-M2.7', 'MiniMax-M2.5'], defaultModel: 'MiniMax-M4' },
  { id: 'mimo', name: '小米 MiMo', baseUrl: 'https://token-plan-cn.xiaomimimo.com/v1', models: ['mimo-v2.6-pro', 'mimo-v2.6-flash', 'mimo-v2.5-pro', 'mimo-v2.5', 'mimo-v2.5-mini'], defaultModel: 'mimo-v2.6-pro', apiKeyHeader: 'api-key' },
  { id: 'zhipu', name: '智谱 GLM', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-5.4', 'glm-5.3', 'glm-5.3-flash', 'glm-5.3-flashx', 'glm-5.2', 'glm-5.1', 'glm-4.7-flashx', 'glm-4.7'], defaultModel: 'glm-5.3-flash' },
  { id: 'doubao', name: '豆包（火山方舟）', baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', models: ['doubao-seed-2-2-turbo-261215', 'doubao-seed-2-1-pro-260915', 'doubao-seed-2-1-lite-260915', 'doubao-seed-2-1-turbo-260628', 'doubao-seed-2-0-lite-260428', 'doubao-seed-2-0-mini-260428'], defaultModel: 'doubao-seed-2-2-turbo-261215' },
  { id: 'siliconflow', name: '硅基流动', baseUrl: 'https://api.siliconflow.cn/v1', models: ['deepseek-ai/DeepSeek-V4.1-Flash', 'deepseek-ai/DeepSeek-V4-Pro', 'zai-org/GLM-5.3', 'zai-org/GLM-5.3-Flash', 'moonshotai/Kimi-K2.7-Code', 'MiniMaxAI/MiniMax-H3', 'Qwen/Qwen3.8-27B'], defaultModel: 'deepseek-ai/DeepSeek-V4.1-Flash' },
  { id: 'hunyuan', name: '腾讯混元', baseUrl: 'https://api.hunyuan.cloud.tencent.com/v1', models: ['hy4-flash', 'hy4', 'hy3', 'hunyuan-turbos-latest', 'hunyuan-lite'], defaultModel: 'hy4-flash' },
  { id: 'qianfan', name: '百度千帆', baseUrl: 'https://qianfan.baidubce.com/v2', models: ['ernie-5.5-flash-preview', 'ernie-5.1', 'ernie-5.0', 'ernie-4.5-turbo-128k', 'ernie-speed-128k'], defaultModel: 'ernie-5.5-flash-preview' },
  { id: 'spark', name: '讯飞星火', baseUrl: 'https://spark-api-open.xf-yun.com/v1', models: ['4.0Ultra', 'generalv3.5', 'max-32k', 'pro-128k', 'generalv3', 'lite'], defaultModel: '4.0Ultra' },
]

function authHeaders(p: AIPlatform, apiKey: string): Record<string, string> {
  var headers: Record<string, string> = { 'Authorization': 'Bearer ' + apiKey }
  if (p.apiKeyHeader) headers[p.apiKeyHeader] = apiKey
  return headers
}

export function getPlatforms() {
  return PLATFORMS
}

export async function fetchModels(platform: string, apiKey: string): Promise<string[]> {
  var p = PLATFORMS.find(function(p) { return p.id === platform })
  if (!p) return []

  try {
    var res = await fetch(p.baseUrl + '/models', {
      headers: authHeaders(p, apiKey),
    })
    if (!res.ok) return p.models
    var data = await res.json()
    // OpenAI-compatible response: { data: [{ id: 'model-name', ... }, ...] }
    if (data.data && Array.isArray(data.data)) {
      var ids = data.data.map(function(m: any) { return m.id })
      return ids.length > 0 ? ids : p.models
    }
    return p.models
  } catch (e) {
    return p.models
  }
}

export async function chat(platform: string, apiKey: string, messages: { role: string; content: string }[], model?: string) {
  var p = PLATFORMS.find(function(p) { return p.id === platform })
  if (!p) throw new Error('不支持的AI平台')

  var startTime = Date.now()
  var useModel = model || p.defaultModel

  var response = await fetch(p.baseUrl + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(p, apiKey),
    },
    body: JSON.stringify({
      model: useModel,
      messages: [
        { role: 'system', content: '你是古诗词教师助手，擅长诗词讲解、字词释义和创作背景。用简洁易懂的语言回答，适合学生理解。' },
        ...messages,
      ],
      stream: false,
    }),
  })

  var duration = Date.now() - startTime

  if (!response.ok) {
    var err = await response.json().catch(function() { return {} })
    throw new Error(err.error?.message || '请求失败: ' + response.status)
  }

  var data = await response.json()
  var usage = data.usage || {}

  try {
    await db.aiCallLogs.add({
      platform: platform,
      model: useModel,
      promptTokens: usage.prompt_tokens || 0,
      completionTokens: usage.completion_tokens || 0,
      totalTokens: usage.total_tokens || 0,
      duration: duration,
      createdAt: new Date(),
    })
  } catch (e) {
    // silent
  }

  return data.choices[0]?.message?.content || ''
}
