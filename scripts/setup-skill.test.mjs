import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('setup distinguishes current Wine discovery from the legacy catalog', () => {
  const setup = readFileSync(new URL('../plugins/wine-project/skills/setup/SKILL.md', import.meta.url), 'utf8')
  for (const name of ['list_wines', 'add_wine', 'update_wine', 'delete_wine']) {
    assert.ok(setup.includes('`' + name + '`'), name)
  }
  assert.match(setup, /legacy `manage_wines`/)
  assert.match(setup, /no cellar reads or test writes/)
})
