import type { LanguageModelV3 } from "@ai-sdk/provider"
import { ClaudeCodeLanguageModel } from "./claude-code-language-model.js"
import type { ClaudeCodeEffort, ClaudeCodeProviderSettings } from "./types.js"

const EFFORT_LEVELS = new Set<ClaudeCodeEffort>([
  "auto",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
])

function resolveEffort(
  effort: ClaudeCodeProviderSettings["effort"],
): ClaudeCodeEffort | undefined {
  if (effort === undefined || effort === "auto") return undefined
  if (EFFORT_LEVELS.has(effort)) return effort
  throw new Error(
    `Invalid Claude Code effort '${effort}'. Expected one of: ${[
      ...EFFORT_LEVELS,
    ].join(", ")}`,
  )
}

export interface ClaudeCodeProvider {
  (modelId: string): LanguageModelV3
  readonly specificationVersion: "v3"
  languageModel(modelId: string): LanguageModelV3
}

export function createClaudeCode(
  settings: ClaudeCodeProviderSettings = {},
): ClaudeCodeProvider {
  const cliPath =
    settings.cliPath ?? process.env.CLAUDE_CLI_PATH ?? "claude"
  const cwd = settings.cwd ?? process.cwd()
  const providerName = settings.name ?? "claude-code"
  const effort = resolveEffort(settings.effort)

  const createModel = (modelId: string): LanguageModelV3 => {
    return new ClaudeCodeLanguageModel(modelId, {
      provider: providerName,
      cliPath,
      cwd,
      skipPermissions: settings.skipPermissions ?? true,
      effort,
    })
  }

  const provider = function (modelId: string) {
    return createModel(modelId)
  } as ClaudeCodeProvider

  Object.defineProperty(provider, "specificationVersion", {
    value: "v3",
    enumerable: true,
  })
  provider.languageModel = createModel

  return provider
}

export { ClaudeCodeLanguageModel } from "./claude-code-language-model.js"
export type {
  ClaudeCodeConfig,
  ClaudeCodeEffort,
  ClaudeCodeProviderSettings,
  ClaudeStreamMessage,
} from "./types.js"
