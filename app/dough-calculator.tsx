'use client'

import { useEffect, useRef, useState } from 'react'
import {
  calculateDough,
  crustThicknesses,
  doughBounds,
  formatGrams,
  formatRecipeText,
  pizzaSizes,
  type CrustThickness,
} from '../lib/dough'

const thicknessLabels: Record<CrustThickness, string> = {
  thin: 'Thin',
  regular: 'Regular',
  thick: 'Thick',
}

const standardSteps = [
  'Chill water below 60°F (15°C) to keep fermentation controlled during mixing.',
  'Stir active dry yeast into the cold water until dispersed.',
  'Add bread flour and olive oil, then mix on low for ~2 minutes until a shaggy dough forms.',
  'Add fine sea salt and sugar, then knead on low for 10 minutes until smooth and supple.',
  'Cover and rest at room temperature for 1 to 3 hours.',
  'Divide into equal dough balls, tucking and pinching the seams tightly underneath.',
  'Place in lightly oiled, sealed containers and cold-ferment for 2 to 4 days (3 days is optimal).',
  'Pull dough out 1 to 2 hours before baking so it reaches room temperature for stretching.',
]

const glutenFreeSteps = [
  'Warm water to ~100°F (38°C) so the yeast blooms quickly and binders hydrate evenly.',
  'Whisk active dry yeast and sugar into the warm water and rest 5 minutes until foamy.',
  'Combine gluten-free pizza flour and salt, then mix in the yeast water and olive oil.',
  'Beat on medium-low for 3 to 4 minutes until smooth and cohesive (no long gluten knead needed).',
  'Cover and rest at room temperature for 45 to 60 minutes until slightly puffy.',
  'Divide onto oiled parchment or lightly oiled pans and gently press outward with wet or oiled fingertips.',
]

export function DoughCalculator() {
  const [sizeInches, setSizeInches] = useState<number>(12)
  const [count, setCount] = useState<number>(2)
  const [thickness, setThickness] = useState<CrustThickness>('regular')
  const [glutenFree, setGlutenFree] = useState<boolean>(false)
  const [copied, setCopied] = useState<boolean>(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    }
  }, [])

  const recipe = calculateDough({
    sizeInches,
    count,
    thickness,
    glutenFree,
  })

  function stepCount(delta: number) {
    setCount(current => Math.min(doughBounds.maxCount, Math.max(doughBounds.minCount, current + delta)))
  }

  async function copyRecipe() {
    try {
      await navigator.clipboard.writeText(formatRecipeText(recipe))
      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const steps = glutenFree ? glutenFreeSteps : standardSteps

  return (
    <div className="dough-layout">
      <div className="panel dough-controls">
        <fieldset className="dough-field">
          <legend>Pizza size</legend>
          <div className="pill-group" role="group" aria-label="Pizza diameter in inches">
            {pizzaSizes.map(size => (
              <button
                key={size}
                type="button"
                className={`pill-button${sizeInches === size ? ' active' : ''}`}
                aria-pressed={sizeInches === size}
                onClick={() => setSizeInches(size)}
              >
                {size}″
              </button>
            ))}
          </div>
        </fieldset>

        <div className="dough-row">
          <div className="dough-field">
            <label htmlFor="dough-pizza-count">Number of pizzas</label>
            <div className="quantity">
              <button
                type="button"
                aria-label="Decrease number of pizzas"
                disabled={count <= doughBounds.minCount}
                onClick={() => stepCount(-1)}
              >
                −
              </button>
              <input
                id="dough-pizza-count"
                type="number"
                inputMode="numeric"
                className="count-input"
                min={doughBounds.minCount}
                max={doughBounds.maxCount}
                value={count}
                onChange={event => {
                  const parsed = Number.parseInt(event.target.value, 10)
                  if (Number.isNaN(parsed)) return
                  setCount(Math.min(doughBounds.maxCount, Math.max(doughBounds.minCount, parsed)))
                }}
              />
              <button
                type="button"
                aria-label="Increase number of pizzas"
                disabled={count >= doughBounds.maxCount}
                onClick={() => stepCount(1)}
              >
                +
              </button>
            </div>
          </div>

          <fieldset className="dough-field">
            <legend>Crust thickness</legend>
            <div className="pill-group" role="group" aria-label="Crust thickness">
              {crustThicknesses.map(option => (
                <button
                  key={option}
                  type="button"
                  className={`pill-button${thickness === option ? ' active' : ''}`}
                  aria-pressed={thickness === option}
                  onClick={() => setThickness(option)}
                >
                  {thicknessLabels[option]}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset className="dough-field">
          <legend>Flour style</legend>
          <div className="pill-group" role="group" aria-label="Flour style">
            <button
              type="button"
              className={`pill-button${!glutenFree ? ' active' : ''}`}
              aria-pressed={!glutenFree}
              onClick={() => setGlutenFree(false)}
            >
              Standard (62% hydration)
            </button>
            <button
              type="button"
              className={`pill-button${glutenFree ? ' active' : ''}`}
              aria-pressed={glutenFree}
              onClick={() => setGlutenFree(true)}
            >
              Gluten-Free (75% hydration)
            </button>
          </div>
        </fieldset>
      </div>

      <div className="panel dough-results">
        <div className="dough-stats">
          <div className="dough-stat">
            <span>Dough ball</span>
            <strong>{formatGrams(recipe.ballGrams)}</strong>
          </div>
          <div className="dough-stat">
            <span>Total batch</span>
            <strong>{formatGrams(recipe.totalGrams)}</strong>
          </div>
          <div className="dough-stat">
            <span>Hydration</span>
            <strong>{recipe.hydrationPercent}%</strong>
          </div>
        </div>

        <ul className="dough-ingredients" aria-label="Calculated dough ingredients">
          {recipe.ingredients.map(item => (
            <li key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.note}</span>
              </div>
              <div className="dough-measure">
                <strong>{formatGrams(item.grams)}</strong>
                <span>{item.percent}%</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="dough-actions">
          <button type="button" className="button outlined" onClick={copyRecipe}>
            {copied ? 'Copied recipe' : 'Copy recipe'}
          </button>
          <span className="sr-only" role="status">{copied ? 'Dough recipe copied to clipboard.' : ''}</span>
          <span className="dough-batch-label">
            {recipe.count} × {recipe.sizeInches}″ {thicknessLabels[recipe.thickness].toLowerCase()}
            {recipe.glutenFree ? ' · GF' : ''}
          </span>
        </div>

        <details className="dough-guide">
          <summary>{glutenFree ? 'Gluten-free mixing guide' : 'Cold-fermentation dough guide'}</summary>
          <ol>
            {steps.map(step => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  )
}
