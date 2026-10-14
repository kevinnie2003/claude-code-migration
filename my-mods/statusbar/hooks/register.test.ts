import { expect, test } from 'claude-code/testing'
import { barCells, DENSITIES, level, pickDensity, prettyModel, untilReset } from './format'

test('prettifies model ids', () => {
  expect(prettyModel('claude-opus-5-5')).toBe('Opus 5.5')
  expect(prettyModel('claude-sonnet-5-5[1m]')).toBe('Sonnet 5.5 [1m]')
  expect(prettyModel('weird-model')).toBe('weird-model')
})

test('bar cells stay within the width', () => {
  expect(barCells(0, 10)).toEqual([0, 10])
  expect(barCells(9, 10)).toEqual([1, 9])
  expect(barCells(61, 5)).toEqual([3, 2])
  expect(barCells(130, 5)).toEqual([5, 0])
})

test('colors by threshold', () => {
  expect(level(10)).toBe('success')
  expect(level(50)).toBe('warning')
  expect(level(80)).toBe('error')
})

test('formats time until reset', () => {
  const now = Date.parse('2026-10-12T12:00:00Z')
  expect(untilReset('2026-10-12T15:12:00Z', now)).toBe('3h 12m')
  expect(untilReset('2026-10-16T18:30:00Z', now)).toBe('4d 6h')
  expect(untilReset('2026-10-12T12:07:30Z', now)).toBe('7m')
  expect(untilReset('2026-10-12T11:00:00Z', now)).toBeUndefined()
  expect(untilReset(undefined, now)).toBeUndefined()
})

test('picks the roomiest layout that fits', () => {
  const now = Date.parse('2026-10-12T12:00:00Z')
  const head = 'Opus 5.5 · medium'
  const meters = [
    { label: 'ctx', percent: 10 },
    { label: '5h', percent: 13, resetsAt: '2026-10-12T16:24:00Z' },
    { label: 'Weekly', percent: 1, resetsAt: '2026-10-16T18:00:00Z' },
  ]
  expect(pickDensity(head, meters, now, 200)).toBe(DENSITIES[0])
  // The width the band had when the full line was cut off.
  const d = pickDensity(head, meters, now, 78)
  expect(d.barWidth).toBe(5)
  expect(pickDensity(head, meters, now, 20)).toBe(DENSITIES[DENSITIES.length - 1])
})
