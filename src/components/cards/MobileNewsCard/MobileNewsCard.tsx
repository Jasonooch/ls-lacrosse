import styles from './MobileNewsCard.module.css';
import NewsImage from '@/components/NewsImage';
import Link from 'next/link';
import { NEWS_BLUR_DATA_URL, thumbnailUrlForCdn, type NewsPhoto } from '@/lib/image';
import { Card } from '@/components/ui/card';
import { formatInEasternTime } from '@/lib/date-time';

interface MobileNewsCardProps {
  title: string;
  slug: string;
  heroImage?: NewsPhoto;
  publishedAt: string;
}

export default function MobileNewsCard({
  title,
  slug,
  heroImage,
  publishedAt,
}: MobileNewsCardProps) {
  const monthDay = publishedAt
    ? formatInEasternTime(publishedAt, { month: 'long', day: 'numeric' })
    : '';
  const year = publishedAt
    ? formatInEasternTime(publishedAt, { year: 'numeric' })
    : '';

  const microUrl = heroImage?.sizes?.micro?.url;
  const imageUrl = microUrl ?? heroImage?.url ?? null;

  const imageAlt = heroImage?.alt || title;

  return (
    <Card className={styles.card}>
      <Link href={`/news/${slug}`}>
        <div className={styles.flexWrap}>
          <div className={styles.imageWrap}>
            {imageUrl ? (
              <NewsImage
                cdnSrc={microUrl ? thumbnailUrlForCdn(heroImage, 'micro') : undefined}
                className={styles.image}
                fill
                src={imageUrl}
                alt={imageAlt}
                sizes="75px"
                unoptimized={!!microUrl}
                placeholder="blur"
                blurDataURL={heroImage?.blurDataURL || NEWS_BLUR_DATA_URL}
                style={{
                  objectPosition: heroImage?.focalX != null && heroImage?.focalY != null
                    ? `${heroImage.focalX}% ${heroImage.focalY}%`
                    : 'center',
                }}
              />
            ) : (
              <div className={styles.placeholderImage}></div>
            )}
          </div>
          <div className={styles.contentWrap}>
            <h2 className={styles.title}>{title}</h2>
            <div className={styles.playerInfo}>
              <div className={styles.monthContainer}>
                <span className={styles.month}>{monthDay}</span>
              </div>
              <div className={styles.yearContainer}>
                <span className={styles.year}>{year}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </Card>
  );
};
