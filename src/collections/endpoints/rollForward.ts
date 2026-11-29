import type { Endpoint } from 'payload'

/**
 * POST /api/years/:id/roll-forward  { fromSeasonId }
 * Copies last season's returning players into this season. Players who graduated at the end of the
 * source season are skipped; captain and All-American are not carried over. Safe to run twice.
 */
export const rollForward: Endpoint = {
  path: '/:id/roll-forward',
  method: 'post',
  handler: async (req) => {
    const { payload, user } = req
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const targetId = req.routeParams?.id as string
    let fromId: number | string | undefined
    try {
      fromId = ((await req.json?.()) as { fromSeasonId?: number | string } | undefined)?.fromSeasonId
    } catch {
      // empty or invalid body: handled below
    }
    if (!targetId || !fromId || String(fromId) === String(targetId)) {
      return Response.json({ error: 'Choose a different season to copy from.' }, { status: 400 })
    }

    const source = await payload.findByID({ collection: 'years', id: fromId, depth: 0, req })
    const [from, existing] = await Promise.all([
      payload.find({
        collection: 'roster-entries',
        where: { season: { equals: fromId } },
        limit: 500,
        depth: 2, // entry -> player -> graduationYear
        pagination: false,
        req,
      }),
      payload.find({
        collection: 'roster-entries',
        where: { season: { equals: targetId } },
        limit: 500,
        depth: 0,
        pagination: false,
        req,
      }),
    ])

    const already = new Set(existing.docs.map((e) => String(typeof e.player === 'object' ? e.player.id : e.player)))
    let added = 0
    let graduated = 0
    let skipped = 0

    for (const e of from.docs) {
      const player = typeof e.player === 'object' ? e.player : null
      if (!player) continue
      const gradYear = typeof player.graduationYear === 'object' ? Number(player.graduationYear?.year) : NaN
      if (!Number.isNaN(gradYear) && gradYear <= Number(source.year)) {
        graduated++
        continue
      }
      if (already.has(String(player.id))) {
        skipped++
        continue
      }
      await payload.create({
        collection: 'roster-entries',
        data: {
          season: Number(targetId),
          player: player.id,
          jerseyNumber: e.jerseyNumber ?? undefined,
          position: e.position ?? player.position ?? undefined,
        },
        req,
      })
      added++
    }

    return Response.json({ added, graduated, alreadyThere: skipped })
  },
}
