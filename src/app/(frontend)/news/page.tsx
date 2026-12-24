export const revalidate = 60;

import NewsArchive from './NewsArchive';

export const metadata = { title: 'News' };

// First page. Later pages live at /news/page/[page] so every page can be cached
// (old ?page= links redirect in next.config.ts).
export default function Page() {
  return <NewsArchive currentPage={1} />;
}
