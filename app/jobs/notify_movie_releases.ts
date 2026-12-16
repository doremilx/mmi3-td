import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import MovieReleaseNotificationService from '#services/movie_release_notification_service'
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
    const follows = await new MovieReleaseNotificationService().findPendingFollows()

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
