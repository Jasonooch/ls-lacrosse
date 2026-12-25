export const revalidate = 60;

import { notFound, permanentRedirect } from 'next/navigation';
import NewsArchive from '../../NewsArchive';

export const metadata = { title: 'News' };

// Built on first visit, then served from the CDN
export function generateStaticParams(): { page: string }[] {
  return [];
}

export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (page === '1') permanentRedirect('/news');
  if (!/^[1-9]\d*$/.test(page)) notFound();

  return <NewsArchive currentPage={Number(page)} />;
}
