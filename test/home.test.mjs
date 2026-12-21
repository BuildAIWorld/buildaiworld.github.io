import assert from 'node:assert/strict'
import test from 'node:test'
import { destination } from '../src/destination.ts'
import { preference, resolveLocale } from '../src/i18n.ts'

test('browser order, script and explicit preferences match the game', () => {
  assert.equal(resolveLocale('auto', ['invalid!', 'fr', 'ja_JP', 'ko']), 'ja')
  assert.equal(resolveLocale('auto', ['zh-Hans-HK']), 'zh-Hans')
  assert.equal(resolveLocale('auto', ['zh_TW']), 'zh-Hant')
  assert.equal(resolveLocale('ko', ['en']), 'ko')
  assert.equal(resolveLocale(preference('constructor'), ['fr']), 'en')
})

test('the public build only accepts configured HTTPS targets without credentials', () => {
  const site = 'buildaiworld.github.io'
  for (const value of [
    undefined,
    '',
    '/game',
    'http://example.org',
    'https://user@game.test',
    'https://127.0.0.1',
    'https://[::1]',
    'https://localhost',
    'https://localhost.',
    'https://[::]',
    'javascript:void(0)',
  ]) {
    assert.equal(destination(value, site, 5175), undefined)
  }
  assert.equal(destination('', '127.example.org', 5175), undefined)
  const url = 'https://example.org/council/#/'
  assert.equal(destination(url, site, 5173), url)
})

test('local previews can open both development servers and override defaults', () => {
  assert.equal(destination('', 'localhost', 5175), 'http://127.0.0.1:5175/')
  assert.equal(destination(undefined, '127.0.0.1', 5173), 'http://127.0.0.1:5173/')
  assert.equal(destination('http://localhost:6000', '[::1]', 5173), 'http://localhost:6000/')
  assert.equal(destination('file:///test', 'localhost', 5175), undefined)
})
