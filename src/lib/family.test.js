import { describe, expect, it } from 'vitest'
import { SAMPLE_FAMILY } from '../data/sampleFamily'
import { buildTree, getGenerationCount, getRelations } from './family'

describe('family helpers', () => {
  it('keeps the transcribed chart internally consistent', () => {
    const ids = new Set(SAMPLE_FAMILY.map((person) => person.id))
    const referencedParents = SAMPLE_FAMILY.flatMap((person) => [person.fatherId, person.motherId]).filter(Boolean)
    expect(SAMPLE_FAMILY).toHaveLength(95)
    expect(ids.size).toBe(95)
    expect(SAMPLE_FAMILY.filter((person) => !person.fatherId && !person.motherId).map((person) => person.name)).toEqual(['Bhaggu'])
    expect(referencedParents.every((parentId) => ids.has(parentId))).toBe(true)
  })

  it('finds spouse, parents, and children', () => {
    const person = SAMPLE_FAMILY.find((item) => item.name === 'Dhanesaree')
    const relations = getRelations(person, SAMPLE_FAMILY)
    expect(relations.spouse).toBeNull()
    expect(relations.parents.map((item) => item.name)).toEqual(['Sukhdev'])
    expect(relations.children.map((item) => item.name)).toEqual(['Jagjeevan', 'Jagdeesh'])
  })

  it('includes the confirmed children of Umesh and Dinesh', () => {
    const umesh = SAMPLE_FAMILY.find((item) => item.name === 'Umesh')
    const dinesh = SAMPLE_FAMILY.find((item) => item.name === 'Dinesh')
    expect(getRelations(umesh, SAMPLE_FAMILY).children.map((item) => item.name)).toEqual(['Utkarsh', 'Vicky'])
    expect(getRelations(dinesh, SAMPLE_FAMILY).children.map((item) => item.name)).toEqual(['Mayank'])
  })

  it('creates a nested tree with the family root', () => {
    const tree = buildTree(SAMPLE_FAMILY)
    expect(tree.name).toBe('Bhaggu')
    expect(tree.children.some((child) => child.name === 'Ramphal')).toBe(true)
    expect(getGenerationCount(SAMPLE_FAMILY)).toBe(7)
  })
})
