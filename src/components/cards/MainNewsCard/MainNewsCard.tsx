import { HERO_QUALITY, NEWS_BLUR_DATA_URL, type NewsPhoto } from '@/lib/image'
import { thumbnailUrlForCdn } from '@/lib/photo-preview'
import Link from 'next/link'
import NewsImage from '@/components/NewsImage'
import styles from './MainNewsCard.module.css'
import { formatInEasternTime } from '@/lib/date-time'

interface MainNewsCardProps {
  title: string
  slug: string
  heroImage?: NewsPhoto
  publishedAt?: string
  isMain?: boolean
  priority?: boolean
}

export default function MainNewsCard({
  title,
  slug,
  heroImage,
  publishedAt,
  isMain = false,
  priority,
}: MainNewsCardProps) {
  const formattedDate = publishedAt
    ? formatInEasternTime(publishedAt, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null

  const thumbnailUrl = isMain ? null : heroImage?.sizes?.thumbnail?.url
  const imageUrl = thumbnailUrl ?? heroImage?.url ?? null

  const imageAlt = heroImage?.alt || title

  return (
    <Link href={`/news/${slug}`} className={styles.card}>
      {/* Background Image */}
      {imageUrl ? (
        <NewsImage
          cdnSrc={thumbnailUrl ? thumbnailUrlForCdn(heroImage, 'thumbnail') : undefined}
          fill
          placeholder="blur"
          blurDataURL={heroImage?.blurDataURL || NEWS_BLUR_DATA_URL}
          quality={HERO_QUALITY}
          src={imageUrl}
          alt={imageAlt}
          className={styles.image}
          priority={priority ?? isMain}
          loading={(priority ?? isMain) ? undefined : 'eager'}
          unoptimized={!!thumbnailUrl}
          sizes={
            isMain
              ? '(max-width: 991px) 100vw, (max-width: 1280px) 70vw, 875px'
              : '(max-width: 991px) 100vw, (max-width: 1280px) 30vw, 430px'
          }
          style={{
            objectPosition:
              heroImage?.focalX != null && heroImage?.focalY != null
                ? `${heroImage.focalX}% ${heroImage.focalY}%`
                : '50% 25%',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
          <span className="text-white">No image</span>
        </div>
      )}

      {/* Text Wrapper + Red Bar */}
      <div className={styles.textWrapper}>
        <h3 className={styles.title}>{title}</h3>
        {formattedDate && <span className={styles.meta}>{formattedDate}</span>}
      </div>
    </Link>
  )
}
