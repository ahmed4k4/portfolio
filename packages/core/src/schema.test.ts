import { describe, it, expect } from 'vitest'
import { ContentSchema, content } from './index'
describe('content schema', () => {
  it('accepts the seed content', () => expect(ContentSchema.safeParse(content).success).toBe(true))
  it('rejects an invalid brand color', () => expect(ContentSchema.safeParse({ ...content, theme: { ...content.theme, brand: 'red' } }).success).toBe(false))
  it('rejects a project with an unknown status', () =>
    expect(ContentSchema.safeParse({ ...content, projects: [{ ...content.projects[0], status: 'x' }] }).success).toBe(false))
})
