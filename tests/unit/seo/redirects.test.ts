import { expect, it } from 'vitest'
import nextConfig from '../../../next.config'

it('/resume permanently redirects home', async () => {
  expect(await nextConfig.redirects!()).toEqual([{ source: '/resume', destination: '/', permanent: true }])
})
