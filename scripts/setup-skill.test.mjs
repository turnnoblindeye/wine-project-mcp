import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('setup names the listed tool, its actions and the earlier names', () => {
  const setup = readFileSync(new URL('../plugins/wine-project/skills/setup/SKILL.md', import.meta.url), 'utf8')
  for (const name of ['list_wines', 'add_wine', 'update_wine', 'delete_wine']) {
    assert.ok(setup.includes('`' + name + '`'), name)
  }
  const [tool] = JSON.parse(readFileSync(new URL('../catalog/tools.json', import.meta.url), 'utf8'))
  assert.ok(setup.includes('`' + tool.name + '`, the only tool'))
  for (const action of tool.inputSchema.properties.action.enum)
    assert.ok(setup.includes('`' + action + '`'), action)
  assert.match(setup, /no cellar reads or test writes/)
})
