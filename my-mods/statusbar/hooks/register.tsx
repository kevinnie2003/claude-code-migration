import { atom, read, update } from 'claude-code'
import type { Register, SessionRateLimit } from 'claude-code'

import type { Limit, Snapshot } from '../types'
import { barCells, level, pickDensity, prettyModel, untilReset } from './format'
import type { Meter } from './format'

const snapshot = atom({ plugin: 'statusbar', key: 'snapshot' } as const, { limits: [] } as Snapshot)
const now = atom({ plugin: 'statusbar', key: 'now' } as const, 0)

const toLimits = (rateLimits: readonly SessionRateLimit[]): Limit[] =>
  rateLimits.map(r => ({ kind: r.kind, percent: r.percentUsed, resetsAt: r.resetsAt }))

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    $.ui.status(undefined) // clear the plain-text line the previous version pinned
    const usage = await $.session.usage()
    await update($, snapshot, s => ({ ...s, contextPercent: usage.context.percent, limits: toLimits(usage.rateLimits) }))
    await update($, now, () => Date.now())
    // Keep the reset countdowns current.
    $.clock.every(60_000, () => void update($, now, () => Date.now()))
    return result
  })

  // Main-thread requests only: a subagent's model shouldn't replace the session's.
  on('turn.step', async function* ($, e, next) {
    if (e.agentId === undefined) {
      await update($, snapshot, s =>
        s.model === e.model && s.effort === e.effort ? s : { ...s, model: e.model, effort: e.effort },
      )
    }
    return yield* next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, snapshot, s => ({ ...s, contextPercent: e.context.percent, limits: toLimits(e.rateLimits) }))
    await update($, now, () => Date.now())
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const s = await read($, snapshot)
    const t = (await read($, now)) || Date.now()
    const { Box, Text } = $.ui.resolve(e)

    const limit = (kind: string) => s.limits.find(l => l.kind === kind)
    const fiveHour = limit('five_hour')
    const weekly = limit('seven_day')
    const meters: Meter[] = [
      { label: 'ctx', percent: s.contextPercent },
      { label: '5h', percent: fiveHour?.percent, resetsAt: fiveHour?.resetsAt },
      { label: 'Weekly', percent: weekly?.percent, resetsAt: weekly?.resetsAt },
    ]
    const model = s.model ? prettyModel(s.model) : '--'
    const effort = String(s.effort ?? '--')
    const d = pickDensity(`${model} · ${effort}`, meters, t, e.props.bodyColumns)

    const bar = (percent: number | undefined, color: string) => {
      if (d.barWidth === 0) return null
      if (percent === undefined) return <Text dimColor> {'░'.repeat(d.barWidth)}</Text>
      const [filled, empty] = barCells(percent, d.barWidth)
      return (
        <Text>
          {' '}
          <Text color={color}>{'█'.repeat(filled)}</Text>
          <Text dimColor>{'░'.repeat(empty)}</Text>
        </Text>
      )
    }

    const meter = ({ label, percent, resetsAt }: Meter) => {
      const color = percent === undefined ? 'inactive' : level(percent)
      const reset = untilReset(resetsAt, t, d.isTight)
      return (
        <Text>
          <Text dimColor>{label}</Text>
          {bar(percent, color)}
          <Text color={color}> {percent === undefined ? '--' : `${Math.round(percent)}%`}</Text>
          {reset ? <Text dimColor> ↻{d.isTight ? '' : ' '}{reset}</Text> : null}
        </Text>
      )
    }

    return (
      <Box>
        <Text wrap="truncate-end">
          <Text color="claude" bold>{model}</Text>
          <Text dimColor> · </Text>
          <Text color="suggestion">{effort}</Text>
          {meters.map(m => (
            <Text>
              <Text dimColor>{d.sep}</Text>
              {meter(m)}
            </Text>
          ))}
        </Text>
      </Box>
    )
  })
}
