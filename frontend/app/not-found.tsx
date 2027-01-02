import type { Metadata } from 'next';
import { Notice } from '@/components/Notice';

export const metadata: Metadata = { title: 'Page introuvable' };

export default function NotFound() {
  return <Notice kind="notFound" />;
}
