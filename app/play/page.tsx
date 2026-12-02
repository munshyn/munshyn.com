import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { content } from '@/content';
import { pageMetadata } from '@/lib/seo';
import { playIsOpen } from '@/lib/play';
import { PlayClient } from '@/components/play/PlayClient';

export const metadata: Metadata = pageMetadata({
  title: 'Play',
  path: '/play',
  description: content.profile.pitch,
});

export default function PlayPage() {
  // Closed for now: the Play buttons say "Coming soon", so send anyone who types the URL home.
  if (!playIsOpen()) redirect('/');
  return <PlayClient />;
}
