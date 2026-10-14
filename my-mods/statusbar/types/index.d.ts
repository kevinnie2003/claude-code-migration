export type Limit = { kind: string; percent: number; resetsAt?: string }
export type Snapshot = {
  model?: string
  effort?: string | number
  contextPercent?: number
  limits: Limit[]
}

declare module 'claude-code' {
  interface PluginState {
    statusbar: { snapshot: Snapshot; now: number }
  }
}
