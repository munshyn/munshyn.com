import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GrassDivider } from '@/components/home/GrassDivider';

describe('GrassDivider', () => {
  it('is aria-hidden', () => {
    const { container } = render(<GrassDivider />);
    expect(container.querySelector('.grass-divider')?.getAttribute('aria-hidden')).toBe('true');
  });
});
