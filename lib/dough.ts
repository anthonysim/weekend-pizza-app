export const pizzaSizes = [10, 12, 14, 16, 18, 20] as const
export type PizzaSize = (typeof pizzaSizes)[number]

export const crustThicknesses = ['thin', 'regular', 'thick'] as const
export type CrustThickness = (typeof crustThicknesses)[number]

export interface DoughInput {
  sizeInches: number
  count: number
  thickness: CrustThickness
  glutenFree: boolean
}

export interface DoughIngredient {
  id: 'flour' | 'water' | 'yeast' | 'salt' | 'sugar' | 'oil'
  name: string
  note: string
  grams: number
  percent: number
}

export interface DoughRecipe {
  sizeInches: number
  count: number
  thickness: CrustThickness
  glutenFree: boolean
  hydrationPercent: number
  ballGrams: number
  totalGrams: number
  ingredients: DoughIngredient[]
}

const densityByThickness: Record<CrustThickness, number> = {
  thin: 1.85,
  regular: 2.405,
  thick: 3.05,
}

export const defaultHydration: Record<'standard' | 'glutenFree', number> = {
  standard: 62,
  glutenFree: 75,
}

export const doughBounds = {
  minSize: 8,
  maxSize: 24,
  minCount: 1,
  maxCount: 24,
} as const

function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.round(value)))
}

function roundWeight(grams: number): number {
  return grams < 10 ? Math.round(grams * 10) / 10 : Math.round(grams)
}

export function formatGrams(grams: number): string {
  const formatted = grams < 10 && grams % 1 !== 0
    ? grams.toFixed(1)
    : Math.round(grams).toLocaleString('en-US')
  return `${formatted} g`
}

export function calculateDough(input: DoughInput): DoughRecipe {
  const sizeInches = clampInt(input.sizeInches, doughBounds.minSize, doughBounds.maxSize, 12)
  const count = clampInt(input.count, doughBounds.minCount, doughBounds.maxCount, 2)
  const thickness: CrustThickness = crustThicknesses.includes(input.thickness) ? input.thickness : 'regular'
  const glutenFree = Boolean(input.glutenFree)
  const hydrationPercent = glutenFree ? defaultHydration.glutenFree : defaultHydration.standard

  const ratios = glutenFree
    ? { yeast: 1.5, salt: 2.2, sugar: 2.5, oil: 4.0 }
    : { yeast: 0.4, salt: 2.5, sugar: 2.0, oil: 3.3 }

  const radius = sizeInches / 2
  const areaSqIn = Math.PI * radius * radius
  const targetBatchGrams = areaSqIn * densityByThickness[thickness] * count
  const totalBakerFactor = (100 + hydrationPercent + ratios.yeast + ratios.salt + ratios.sugar + ratios.oil) / 100
  const flourGrams = targetBatchGrams / totalBakerFactor

  const ingredients: DoughIngredient[] = [
    {
      id: 'flour',
      name: glutenFree ? 'Gluten-free pizza flour' : 'Bread flour',
      note: glutenFree ? '1:1 GF pizza blend' : '12–14% protein',
      grams: roundWeight(flourGrams),
      percent: 100,
    },
    {
      id: 'water',
      name: 'Water',
      note: glutenFree ? 'Warm (~100°F)' : 'Cold (under 60°F)',
      grams: roundWeight(flourGrams * (hydrationPercent / 100)),
      percent: hydrationPercent,
    },
    {
      id: 'yeast',
      name: 'Active dry yeast',
      note: glutenFree ? 'Bloomed in warm water' : 'Dissolved in cold water',
      grams: roundWeight(flourGrams * (ratios.yeast / 100)),
      percent: ratios.yeast,
    },
    {
      id: 'salt',
      name: 'Fine sea salt',
      note: 'Added after initial mix',
      grams: roundWeight(flourGrams * (ratios.salt / 100)),
      percent: ratios.salt,
    },
    {
      id: 'sugar',
      name: 'Sugar',
      note: 'Aids browning',
      grams: roundWeight(flourGrams * (ratios.sugar / 100)),
      percent: ratios.sugar,
    },
    {
      id: 'oil',
      name: 'Olive oil',
      note: 'Extra virgin',
      grams: roundWeight(flourGrams * (ratios.oil / 100)),
      percent: ratios.oil,
    },
  ]

  const totalGrams = Math.round(ingredients.reduce((sum, item) => sum + item.grams, 0))
  const ballGrams = Math.round(totalGrams / count)

  return {
    sizeInches,
    count,
    thickness,
    glutenFree,
    hydrationPercent,
    ballGrams,
    totalGrams,
    ingredients,
  }
}

export function formatRecipeText(recipe: DoughRecipe): string {
  const thicknessLabel = recipe.thickness[0].toUpperCase() + recipe.thickness.slice(1)
  const style = recipe.glutenFree ? 'Gluten-Free' : 'Standard'
  const lines = [
    `Weekend Crust Pizza — Dough Recipe`,
    `${recipe.count} × ${recipe.sizeInches}" ${thicknessLabel} (${style}, ${recipe.hydrationPercent}% hydration)`,
    `Dough ball: ${formatGrams(recipe.ballGrams)} each · Total batch: ${formatGrams(recipe.totalGrams)}`,
    '',
    ...recipe.ingredients.map(item => `- ${item.name}: ${formatGrams(item.grams)} (${item.percent}%)`),
  ]
  return lines.join('\n')
}
