import { describe, expect, it } from 'vitest'
import { SAMPLE_FAMILY } from '../data/sampleFamily'
import { buildTree, getRelations } from './family'

describe('family helpers', () => {
  it('finds spouse, parents, and children', () => {
    const person = SAMPLE_FAMILY.find((item) => item.id === 'p7')
    const relations = getRelations(person, SAMPLE_FAMILY)
    expect(relations.spouse.name).toBe('Sami Nasser')
    expect(relations.parents.map((item) => item.name)).toEqual(['Karim Rahman', 'Layla Haddad'])
    expect(relations.children.map((item) => item.name)).toContain('Adam Nasser')
  })

  it('creates a nested tree with the family root', () => {
    const tree = buildTree(SAMPLE_FAMILY)
    expect(tree.name).toBe('Youssef Rahman')
    expect(tree.children.some((child) => child.name === 'Karim Rahman')).toBe(true)
  })
})
