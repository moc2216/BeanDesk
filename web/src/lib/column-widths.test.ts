import { describe, expect, test } from 'bun:test'

import { resizeColumns } from '@/lib/column-widths'

const widths = [9, 13, 21, 26, 26, 5]

describe('column widths', () => {
  test('moves width from the next column', () => {
    const next = resizeColumns(widths, 1, 4)
    expect(next[1]).toBeCloseTo(17)
    expect(next[2]).toBeCloseTo(17)
    expect(next.reduce((sum, value) => sum + value, 0)).toBeCloseTo(100)
  })

  test('stops when the next column reaches the minimum', () => {
    const next = resizeColumns(widths, 1, 40)
    expect(next[2]).toBeCloseTo(4)
    expect(next[1]).toBeCloseTo(30)
  })

  test('stops when the dragged column reaches the minimum', () => {
    const next = resizeColumns(widths, 1, -40)
    expect(next[1]).toBeCloseTo(4)
    expect(next[2]).toBeCloseTo(30)
  })

  test('leaves the last column and unknown indices alone', () => {
    expect(resizeColumns(widths, widths.length - 1, 10)).toEqual(widths)
    expect(resizeColumns(widths, -1, 10)).toEqual(widths)
  })
})
