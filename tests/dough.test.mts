import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateDough, formatGrams, formatRecipeText } from '../lib/dough.ts'

test('calculates baker percentages and ingredient weights for 6 x 16" regular dough', () => {
  const recipe = calculateDough({
    sizeInches: 16,
    count: 6,
    thickness: 'regular',
    glutenFree: false,
  })

  assert.equal(recipe.hydrationPercent, 62)
  assert.equal(recipe.ballGrams, 484)
  assert.deepEqual(
    recipe.ingredients.map(item => [item.id, item.grams, item.percent]),
    [
      ['flour', 1705, 100],
      ['water', 1057, 62],
      ['yeast', 6.8, 0.4],
      ['salt', 43, 2.5],
      ['sugar', 34, 2],
      ['oil', 56, 3.3],
    ],
  )
})

test('scales dough ball weight across thin, regular, and thick crusts', () => {
  const thin = calculateDough({ sizeInches: 12, count: 2, thickness: 'thin', glutenFree: false })
  const regular = calculateDough({ sizeInches: 12, count: 2, thickness: 'regular', glutenFree: false })
  const thick = calculateDough({ sizeInches: 12, count: 2, thickness: 'thick', glutenFree: false })

  assert.ok(thin.ballGrams < regular.ballGrams)
  assert.ok(regular.ballGrams < thick.ballGrams)
})

test('gluten-free mode adjusts flour, default hydration, and yeast ratio', () => {
  const gf = calculateDough({ sizeInches: 12, count: 2, thickness: 'regular', glutenFree: true })

  assert.equal(gf.hydrationPercent, 75)
  assert.equal(gf.ingredients[0]?.name, 'Gluten-free pizza flour')
  assert.equal(gf.ingredients[1]?.percent, 75)
  assert.equal(gf.ingredients[2]?.percent, 1.5)
})

test('clamps out-of-range inputs and formats recipe text', () => {
  const clamped = calculateDough({
    sizeInches: 99,
    count: 0,
    thickness: 'regular',
    glutenFree: false,
  })

  assert.equal(clamped.sizeInches, 24)
  assert.equal(clamped.count, 1)
  assert.equal(clamped.hydrationPercent, 62)
  assert.equal(formatGrams(1705), '1,705 g')
  assert.equal(formatGrams(6.8), '6.8 g')

  const text = formatRecipeText(clamped)
  assert.match(text, /1 × 24" Regular \(Standard, 62% hydration\)/)
  assert.match(text, /Bread flour:/)
})
