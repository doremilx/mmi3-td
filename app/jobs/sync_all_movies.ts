import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import Movie from '#models/movie'
import SyncMovie from '#jobs/sync_movie'

export default class SyncAllMovies extends Job<Record<string, never>> {
  static options: JobOptions = {
    queue: 'tmdb',
    retry: {
      maxRetries: 3,
      backoff: exponentialBackoff(),
    },
  }

  async execute() {
    const movies = await Movie.query().select('id')

    if (movies.length === 0) {
      logger.info('Aucun film à synchroniser')
      return
    }

    await SyncMovie.dispatchMany(movies.map(({ id }) => ({ movieId: id })))
      .toQueue('tmdb')
      .run()

    logger.info(
      { count: movies.length },
      'Jobs de synchronisation des films ajoutés à la file TMDB'
    )
  }

  async failed(error: Error) {
    logger.error(
      { err: error },
      'Échec définitif de la mise en file de la synchronisation complète'
    )
  }
}
