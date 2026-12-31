// Uses DATABASE_URL and the application's R2 environment. Dry run unless --apply is supplied.
import 'dotenv/config'
import { createHash } from 'node:crypto'
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'
import sharp from 'sharp'
import { HERO_AVIF_EFFORT, HERO_AVIF_QUALITY, HERO_WIDTHS, heroSizeName } from '../src/lib/image'

async function run() {
  const apply = process.argv.includes('--apply')
  const {
    R2_BUCKET: bucket,
    R2_ENDPOINT: endpoint,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
  } = process.env
  if (!bucket || !endpoint || !accessKeyId || !secretAccessKey)
    throw new Error('Missing R2 configuration')

  const storage = new S3Client({
    endpoint,
    region: 'auto',
    credentials: { accessKeyId, secretAccessKey },
  })
  process.env.PAYLOAD_MIGRATING = 'true'
  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config, disableOnInit: true })
  try {
    const db = payload.db.drizzle
    const { rows } = await db.execute<{ id: number; filename: string; revision: string }>(sql`
      SELECT DISTINCT m.id, m.filename, m.updated_at::text AS revision
      FROM media m JOIN posts p ON p.hero_image_id = m.id
      WHERE p._status = 'published'
        AND m.mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/tiff')
        AND to_jsonb(m)->>'sizes_avif640_filename' IS NULL
      ORDER BY m.id
    `)

    let prepared = 0
    let skipped = 0
    for (const row of rows) {
      const object = await storage.send(new GetObjectCommand({ Bucket: bucket, Key: row.filename }))
      if (!object.Body) throw new Error(`R2 object missing for media ${row.id}`)
      const source = Buffer.from(await object.Body.transformToByteArray())
      const metadata = await sharp(source).metadata()
      if ((metadata.pages ?? 1) > 1) {
        skipped++
        continue
      }

      const width = metadata.autoOrient.width
      const widths = HERO_WIDTHS.filter((size, index) => index === 0 || size <= width)
      const assignments = []
      for (const size of widths) {
        const { data, info } = await sharp(source)
          .rotate()
          .resize({ width: size, withoutEnlargement: true })
          .avif({ quality: HERO_AVIF_QUALITY, effort: HERO_AVIF_EFFORT })
          .toBuffer({ resolveWithObject: true })
        if (!apply) continue

        const hash = createHash('sha256').update(data).digest('hex').slice(0, 20)
        const filename = `news-hero-${row.id}-${size}-${hash}.avif`
        await storage.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: filename,
            Body: data,
            ContentType: 'image/avif',
            CacheControl: 'public, max-age=31536000, immutable',
          }),
        )
        const prefix = `sizes_${heroSizeName(size)}_`
        const fields = {
          filename,
          width: info.width,
          height: info.height,
          filesize: info.size,
          mime_type: 'image/avif',
          url: `/api/media/file/${filename}`,
        }
        for (const [field, value] of Object.entries(fields)) {
          assignments.push(sql`${sql.identifier(prefix + field)} = ${value}`)
        }
      }

      if (apply) {
        const result = await db.execute(sql`
          UPDATE media SET ${sql.join(assignments, sql`, `)}
          WHERE id = ${row.id} AND updated_at = ${row.revision}::timestamptz
            AND sizes_avif640_filename IS NULL
          RETURNING id
        `)
        if (!result.rows.length)
          throw new Error(`Media ${row.id} changed during the backfill. Rerun the command.`)
      }
      prepared++
      console.log(`Media ${row.id}: ${widths.length} AVIF sizes ${apply ? 'saved' : 'verified'}`)
    }
    console.log(
      `${prepared} photos ${apply ? 'backfilled' : 'checked'}, ${skipped} animated images skipped`,
    )
  } finally {
    storage.destroy()
    await payload.destroy()
  }
}
await run()
process.exit(0)
