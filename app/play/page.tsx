import type { Metadata } from 'next';
import { content } from '@/content';
import { pageMetadata } from '@/lib/seo';
import { PlayClient } from '@/components/play/PlayClient';

export const metadata: Metadata = pageMetadata({
  title: 'Play',
  path: '/play',
  description: content.profile.pitch,
});

export default function PlayPage() {
  return <PlayClient />;
}
