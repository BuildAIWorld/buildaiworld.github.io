import assert from 'node:assert/strict'
import test from 'node:test'
import { cast, plots, story, timeline } from '../src/story.ts'

test('the crossing and the two handoffs happen with clear lanes and planted feet', () => {
  assert.ok(cast(6).lead.x < -3 && cast(12).lead.x > 3)
  for (const [start, end, other] of [
    [13, 15.9, 'partner'],
    [84, 90, 'buyer'],
  ]) {
    for (let t = start; t <= end; t += 0.1) {
      const poses = cast(t)
      assert.ok(poses.lead.x < poses[other].x)
      assert.ok(
        Math.abs(Math.sin(poses.lead.phase)) + Math.abs(Math.sin(poses[other].phase)) < 1e-10,
      )
    }
  }
  for (let i = 1; i < 1200; i++) {
    const t = i / 10
    const poses = cast(t),
      last = cast(t - 0.1)
    const visible = t >= 61 && t < 97 ? ['lead', 'partner', 'buyer'] : ['lead', 'partner']
    for (const [index, name] of visible.entries()) {
      const a = poses[name],
        b = last[name]
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.32)
      for (const other of visible.slice(index + 1)) {
        const c = poses[other]
        assert.ok(Math.hypot(a.x - c.x, a.z - c.z) > 1.22, 'hat collision at ' + t)
      }
    }
  }
})

test('three lots are listed before one sale and the buyer enters through the open door', () => {
  assert.deepEqual(
    plots.map((p) => p.price),
    [100, 300, 900],
  )
  for (const [index, p] of plots.entries()) {
    assert.ok(p.start > (plots[index - 1]?.list ?? 0) && p.list > p.start && p.list < 74)
    assert.ok(p.bounds[0] < p.sign && p.sign < p.bounds[1])
  }
  let sales = 0
  for (let i = 1; i < 1200; i++) {
    const t = i / 10,
      s = story(t)
    if (s.sold && !story(t - 0.1).sold) sales++
    assert.equal(s.sold, s.transfer >= 0.5)
    if (s.open || s.lamp || s.rain) assert.ok(s.sold)
    if (s.rain) assert.ok(s.night > 0)
    if (cast(t).buyer.z > 7.6 && cast(t).buyer.z < 8.45) assert.equal(s.open, 1)
  }
  assert.equal(sales, 1)
  assert.equal(story(109).rain, 1)
  assert.equal(story(119.99).veil, 1)
  assert.deepEqual(story(120), story(0))
})

test('the approach is continuous and only the river sequence repeats', () => {
  const initial = timeline(0, true)
  assert.equal(initial.approach, 1)
  assert.equal(initial.shot.veil, 0)
  assert.equal(timeline(4.5, true).shot.t, initial.shot.t)
  assert.equal(timeline(6, true).approach, 0)
  assert.equal(timeline(8, true).overhead, 0)
  assert.equal(timeline(0, false).approach, 0)
  for (let i = 1; i <= 800; i++) {
    const current = timeline(i / 100, true)
    const previous = timeline((i - 1) / 100, true)
    assert.equal(current.shot.veil, 0)
    for (const key of ['approach', 'overhead']) {
      const step = previous[key] - current[key]
      assert.ok(step >= 0 && step < 0.005)
    }
  }
  const repeat = timeline(124.5, true)
  assert.equal(repeat.approach, 0)
  assert.equal(repeat.shot.veil, 1)
  assert.deepEqual(timeline(52, true), timeline(172, true))
})
