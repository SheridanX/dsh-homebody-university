/**
 * Thin adapter over the DSH model service (`ctx.llm`).
 *
 * The plugin never holds credentials: it asks the Host for the configured
 * default provider/model and streams one request through it. Everything here
 * is provider-neutral so the rest of the assessment code can stay plain.
 */

const FALLBACK_PROVIDER = 'deepseek-official'
const FALLBACK_MODEL = 'deepseek-flash'

export class LlmUnavailableError extends Error {
  constructor(message) {
    super(message)
    this.name = 'LlmUnavailableError'
    this.code = 'LLM_UNAVAILABLE'
  }
}

function textOf(chunk) {
  return chunk && chunk.type === 'text-delta' && typeof chunk.text === 'string' ? chunk.text : ''
}

function finishError(reason) {
  if (!reason) return null
  if (reason.kind === 'error' || reason.kind === 'aborted') {
    const failure = reason.failure || {}
    const message = failure.message || (reason.kind === 'aborted' ? '模型调用被取消' : '模型调用失败')
    const error = new Error(message)
    error.code = failure.code || (reason.kind === 'aborted' ? 'ABORTED' : 'LLM_FAILED')
    error.status = failure.status
    return error
  }
  if (reason.kind === 'max-tokens') {
    const error = new Error('模型输出达到长度上限，内容可能不完整')
    error.code = 'MAX_TOKENS'
    return error
  }
  return null
}

/**
 * Resolve the provider/model a user has configured for new agents.
 * Falls back to the shipped DeepSeek route so an unconfigured profile still works.
 * Auxiliary assessment calls deliberately avoid the profile's interactive
 * reasoning effort (often `max`): they are short, latency-bound tasks.
 */
export function resolveTarget(ctx) {
  let selection = null
  try {
    const defaults = typeof ctx.get === 'function' ? ctx.get('agentDefaultModel') : undefined
    selection = defaults && typeof defaults.currentSelection === 'function' ? defaults.currentSelection() : null
  } catch { /* fall through to the shipped default */ }
  const environmentEffort = typeof process.env.DSH_HOMEBODY_UNIVERSITY_REASONING === 'string'
    ? process.env.DSH_HOMEBODY_UNIVERSITY_REASONING.trim()
    : ''
  const reasoningEffort = environmentEffort || 'low'
  if (selection && selection.provider && selection.model) {
    return { provider: String(selection.provider), model: String(selection.model), reasoningEffort }
  }
  return { provider: FALLBACK_PROVIDER, model: FALLBACK_MODEL, reasoningEffort }
}

/** One call deadline; a slow or hung model must not hold an HTTP request open forever. */
function deadlineSignal(signal, timeoutMs = 120_000) {
  const timeout = AbortSignal.timeout(timeoutMs)
  if (!signal) return timeout
  try { return AbortSignal.any([signal, timeout]) } catch { return signal }
}

export function createLlm(ctx) {
  function service() {
    return typeof ctx.get === 'function' ? ctx.get('llm') : undefined
  }

  function available() {
    return Boolean(service() && typeof service().stream === 'function')
  }

  function requireService() {
    const llm = service()
    if (!llm || typeof llm.stream !== 'function') {
      throw new LlmUnavailableError('当前 DSH 环境没有可用的模型服务，无法进行 AI 测评')
    }
    return llm
  }

  function target() {
    return resolveTarget(ctx)
  }

  /**
   * Stream one completion, yielding text deltas.
   * @param {{system?: string, messages?: Array<{role: string, content: Array<{type: 'text', text: string}>}>, maxTokens?: number, temperature?: number, signal?: AbortSignal}} input
   */
  async function* streamText(input) {
    const llm = requireService()
    const route = target()
    const messages = Array.isArray(input.messages) && input.messages.length
      ? input.messages
      : [{ role: 'user', content: [{ type: 'text', text: input.prompt || '' }] }]
    const base = {
      provider: route.provider,
      model: route.model,
      ...(input.system ? { system: input.system } : {}),
      messages,
      ...(Number.isFinite(input.maxTokens) ? { maxTokens: input.maxTokens } : {}),
      ...(Number.isFinite(input.temperature) ? { temperature: input.temperature } : {}),
      signal: deadlineSignal(input.signal, input.timeoutMs),
    }
    // A model that does not advertise the requested effort rejects the call;
    // drop it once, before any text has been shown, instead of failing the user.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      let emitted = false
      try {
        const stream = llm.stream({
          ...base,
          ...(attempt === 0 && route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {}),
        })
        for await (const chunk of stream) {
          const delta = textOf(chunk)
          if (delta) {
            emitted = true
            yield delta
          }
          if (chunk && chunk.type === 'finish') {
            const error = finishError(chunk.reason)
            if (error) {
              error.partial = emitted
              throw error
            }
          }
        }
        return
      } catch (error) {
        const unsupported = error && (error.code === 'UNSUPPORTED_REASONING_EFFORT' || /reasoning effort/i.test(error.message || ''))
        if (attempt === 0 && !emitted && unsupported) continue
        throw error
      }
    }
  }

  async function completeText(input) {
    let out = ''
    for await (const delta of streamText(input)) out += delta
    if (!out.trim()) throw new Error('模型没有返回任何内容，请重试')
    return out
  }

  return { available, target, streamText, completeText }
}

/* ------------------------------------------------------------------ */
/* JSON helpers                                                        */
/* ------------------------------------------------------------------ */

/**
 * Pull the first complete JSON object out of a model reply.
 * Tolerates code fences, leading prose, and trailing commentary.
 */
export function extractJsonObject(raw) {
  if (typeof raw !== 'string' || !raw.trim()) throw new Error('模型没有返回内容')
  let text = raw.trim()
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) text = fence[1].trim()
  const start = text.indexOf('{')
  if (start < 0) throw new Error('模型回复里没有 JSON')
  let depth = 0
  let inString = false
  let escaped = false
  for (let index = start; index < text.length; index += 1) {
    const char = text[index]
    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
      continue
    }
    if (char === '"') { inString = true; continue }
    if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) {
        const candidate = text.slice(start, index + 1)
        try { return JSON.parse(candidate) } catch (error) {
          throw new Error('模型返回的 JSON 无法解析：' + (error instanceof Error ? error.message : String(error)))
        }
      }
    }
  }
  throw new Error('模型返回的 JSON 不完整')
}

/**
 * Ask for one JSON object and validate it; retries once with a repair note.
 * @param {{completeText: Function, streamText: Function}} llm
 */
export async function completeJson(llm, input, validate) {
  let lastError = null
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const repair = attempt === 0
      ? ''
      : '\n\n上一次的回复无法使用（' + (lastError instanceof Error ? lastError.message : String(lastError)) + '）。只输出一个合法的 JSON 对象，不要代码围栏，不要任何解释。'
    const raw = await llm.completeText({
      ...input,
      messages: [{ role: 'user', content: [{ type: 'text', text: (input.prompt || '') + repair }] }],
    })
    try {
      const parsed = extractJsonObject(raw)
      const data = typeof validate === 'function' ? validate(parsed) : parsed
      return { data, raw }
    } catch (error) {
      lastError = error
    }
  }
  const message = lastError instanceof Error ? lastError.message : String(lastError)
  throw new Error('模型返回的测评内容不合法：' + message)
}
