import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import MovieUpcomingService from '#services/movie_upcoming_service'

export default class SyncUpcomingMovies extends Job<Record<string, never>> {
  static options: JobOptions = {
    queue: 'tmdb',
    retry: {
      maxRetries: 3,
      backoff: exponentialBackoff(),
    },
  }

  async execute() {
    const result = await new MovieUpcomingService().import()

    logger.info(
      result,
      `Import TMDB terminé : ${result.added} film(s) ajouté(s), ${result.updated} mis à jour`
    )
  }

  async failed(error: Error) {
    logger.error({ err: error }, 'Échec définitif de l’import des prochaines sorties TMDB')
  }
}
