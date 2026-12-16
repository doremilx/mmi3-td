import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import { DateTime } from 'luxon'
import MovieFollow from '#models/movie_follow'
import SendMovieReleaseAlert from '#jobs/send_movie_release_alert'

export default class NotifyMovieReleases extends Job<Record<string, never>> {
  static options: JobOptions = {
    queue: 'mails',
    retry: {
      maxRetries: 3,
      backoff: exponentialBackoff(),
    },
  }

  async execute() {
    const today = DateTime.now().setZone('Europe/Paris').toISODate()
    if (!today) {
      throw new Error('Impossible de déterminer la date du jour à Paris')
    }

    const follows = await MovieFollow.query()
      .select('movie_follows.id')
      .join('movies', 'movies.id', 'movie_follows.movie_id')
      .where('movie_follows.alert_sent', false)
      .whereNotNull('movies.release_date')
      .where('movies.release_date', '<=', today)

    let queuedCount = 0

    for (const follow of follows) {
      const result = await SendMovieReleaseAlert.dispatch({
        movieFollowId: follow.id,
      })
        .dedup({ id: `movie-release-follow-${follow.id}` })
        .toQueue('mails')
        .run()

      if (result.deduped === 'added') {
        queuedCount++
      }
    }

    logger.info(
      { eligibleCount: follows.length, queuedCount },
      'Jobs d’alerte de sortie ajoutés à la file mails'
    )
  }

  async failed(error: Error) {
    logger.error({ err: error }, 'Échec définitif de la mise en file des alertes de sortie')
  }
}
