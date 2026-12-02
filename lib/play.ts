import { content } from '@/content';

/** The town is open when the feature flag says so. Browser tests (NEXT_PUBLIC_E2E=1, never set on deploy) can always enter. */
export function playIsOpen(): boolean {
  return content.features.play || process.env.NEXT_PUBLIC_E2E === '1';
}
