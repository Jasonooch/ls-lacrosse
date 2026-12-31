// app/news/[slug]/page.tsx
export const revalidate = 3600;

import Image, { type ImageProps } from 'next/image';
import PreviewAvifHero from '@/components/PreviewAvifHero';
import sjpHeroPreview from '@/lib/sjp-hero-preview.json';
import { HERO_QUALITY, NEWS_BLUR_DATA_URL } from '@/lib/image';
import { withPhotoPreview } from '@/lib/photo-preview';
import { notFound } from 'next/navigation';
import HeadingUnderline from '@/components/ui/HeadingUnderline/HeadingUnderline';
import RichTextComponent from '@/components/RichText';
import NextGameCard from '@/components/cards/NextGameCard';
import Link from 'next/link';
import styles from './newsPage.module.css';
import RelatedNewsCard from '@/components/cards/RelatedNewsCard/RelatedNewsCard';
import { Button } from '@/components/ui/button';

import { getPosts } from '@/lib/api/posts';
import { getNextGame } from '@/lib/api/games/games'; // ← Only need this one
import { formatInEasternTime } from '@/lib/date-time';

// Without this, a dynamic segment renders on every request and `revalidate` is ignored.
// Articles published after a deploy are built on first visit.
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const { docs } = await getPosts({ limit: 1000, select: { slug: true } });
  return docs.filter((post) => post.slug).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPosts({ limit: 1, slug });
  const post = data.docs[0];
  return { title: post?.title ?? 'News' };
}

export default async function SinglePostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Parallel fetches: main post + related posts + next game
  const [mainPostData, relatedData, nextGame] = await Promise.all([
    // 1. Main post by slug
    getPosts({ limit: 1, slug: slug }),

    // 2. Related: latest 4 excluding current
    getPosts({ limit: 4, excludeSlug: slug, select: { id: true, title: true, slug: true, heroImage: true, publishedAt: true } }),

    // 3. Next game - using NEW API
    getNextGame(), // ← Changed from getNextVarsityGame()
  ]);

  const post = mainPostData.docs[0];
  if (!post) notFound();

  const [heroPhoto, relatedPosts] = await Promise.all([
    withPhotoPreview(post.heroImage),
    Promise.all(relatedData.docs.map(async (related) => ({
      ...related,
      heroImage: await withPhotoPreview(related.heroImage),
    }))),
  ]);

  const formattedDate = post.publishedAt
    ? formatInEasternTime(post.publishedAt, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'No date';

  const heroImageUrl = post.heroImage?.url ?? null;

  const heroProps: ImageProps | undefined = heroImageUrl ? {
    src: heroImageUrl,
    alt: post.heroImage?.alt || post.title,
    fill: true,
    placeholder: 'blur',
    blurDataURL: heroPhoto?.blurDataURL || NEWS_BLUR_DATA_URL,
    quality: HERO_QUALITY,
    sizes: '(max-width: 768px) 100vw, (max-width: 1280px) 70vw, 875px',
    style: {
      objectFit: 'cover',
      objectPosition: post.heroImage?.focalX != null && post.heroImage?.focalY != null
        ? `${post.heroImage.focalX}% ${post.heroImage.focalY}%`
        : '50% 25%',
    },
  } : undefined;
  const useSjpPreview = process.env.VERCEL_ENV !== 'production'
    && slug === sjpHeroPreview.slug
    && heroImageUrl === sjpHeroPreview.originalPath;

  return (
    <section className={styles.main}>
      <div className="container">
        <div className={styles.grid}>
          {/* Main Content Column */}
          <div className={styles.storyWrap}>
            <div className="relative">
              {/* Hero Image */}
              {heroProps ? (
                <div className={styles.heroImage}>
                  {useSjpPreview ? (
                    <PreviewAvifHero
                      {...heroProps}
                      avifSrcSet={sjpHeroPreview.variants.map(({ url, width }) => `${url} ${width}w`).join(', ')}
                    />
                  ) : (
                    <Image {...heroProps} alt={heroProps.alt} priority />
                  )}
                  <div className={styles.attribution}>
                    <span className="text-white font-bold text-[0.75rem] p-y-4">Photo By: {post.photoAttribution || 'Unknown'}</span>
                  </div>
                </div>
              ) : (
                <div className="h-[29rem] bg-gray-300 flex items-center justify-center">
                  <span className="text-gray-600">No hero image</span>
                </div>
              )}

              {/* Title + Date + Content */}
              <div className={styles.contentWrap}>
                <div className={styles.headingWrap}>
                  <h1 className={styles.heading}>{post.title}</h1>
                  <p className='text-[14px]'>{formattedDate}</p>
                </div>

                <RichTextComponent content={post.content} className="px-4 md:px-0 pb-8 leading-relaxed" />
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className={styles.sidebarWrap}>
            {/* Dynamic Next Game Card */}
            <div className="mb-[var(--space-xs)]">
              <NextGameCard game={nextGame} />
            </div>

            {/* Related News Section */}
            <div className={styles.relatedWrap}>
              <HeadingUnderline>Related News</HeadingUnderline>
              <div className="flex flex-col gap-y-4">
                {relatedPosts.map((relatedPost) => (
                  <RelatedNewsCard key={relatedPost.id} post={relatedPost} />
                ))}
              </div>

              <div className="w-full flex gap-y-3 items-start flex-row justify-around">
                <Link href="/news">
                  <Button>All News</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
