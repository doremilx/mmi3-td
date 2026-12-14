import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import Movie from '#models/movie'
import MovieSyncService from '#services/movie_sync_service'
import { HTTPError } from 'ky'

interface SyncMoviePayload {
  movieId: number
}

export default class SyncMovie extends Job<SyncMoviePayload> {
  static options: JobOptions = {
    queue: 'tmdb',
    retry: {
      maxRetries: 5,
      backoff: exponentialBackoff(),
    },
  }

  async execute() {
    const movie = await Movie.find(this.payload.movieId)

    if (!movie) {
      logger.info(
        { movieId: this.payload.movieId },
        'Film supprimé avant sa synchronisation, job ignoré'
      )
      return
    }

    try {
      await new MovieSyncService().update(movie)
    } catch (error) {
      if (error instanceof HTTPError && error.response.status === 404) {
        logger.warn(
          { movieId: movie.id, tmdbId: movie.tmdbId },
          'Film introuvable sur TMDB, aucune nouvelle tentative ne sera effectuée'
        )
        return
      }

      throw error
    }
  }

  async failed(error: Error) {
    logger.error(
      { err: error, movieId: this.payload.movieId },
      'Échec définitif de la synchronisation du film'
    )
  }
}
