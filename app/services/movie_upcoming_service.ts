import Movie from '#models/movie'
import { toMovieAttributes } from '#services/movie_sync_service'
import tmdb, { type TmdbMovie } from '#services/tmdb_service'
import { DateTime } from 'luxon'

const MAX_PAGES_TO_FETCH = 5

export interface UpcomingImportResult {
  added: number
  updated: number
}

export default class MovieUpcomingService {
  async import(): Promise<UpcomingImportResult> {
    const firstPage = await tmdb.upcoming()
    const movies = new Map<number, TmdbMovie>()
    const pageCount = Math.min(MAX_PAGES_TO_FETCH, Math.max(1, firstPage.total_pages))

    for (const movie of firstPage.results) {
      movies.set(movie.id, movie)
    }

    for (let page = 2; page <= pageCount; page++) {
      const pageResponse = await tmdb.upcoming(page)

      for (const movie of pageResponse.results) {
        movies.set(movie.id, movie)
      }
    }

    const today = DateTime.now().setZone('Europe/Paris').startOf('day')
    const upcomingMovies = [...movies.values()].filter((movie) => {
      if (!movie.release_date) {
        return false
      }

      const releaseDate = DateTime.fromISO(movie.release_date, { zone: 'Europe/Paris' })
      return releaseDate.isValid && releaseDate.startOf('day').toMillis() >= today.toMillis()
    })
    const payload = upcomingMovies.map(toMovieAttributes)

    if (payload.length === 0) {
      return { added: 0, updated: 0 }
    }

    const existingMovies = await Movie.query()
      .whereIn(
        'tmdbId',
        payload.map(({ tmdbId }) => tmdbId)
      )
      .select('tmdbId')
    const existingIds = new Set(existingMovies.map(({ tmdbId }) => tmdbId))
    const updated = payload.filter(({ tmdbId }) => existingIds.has(tmdbId)).length
    const added = payload.length - updated

    await Movie.updateOrCreateMany('tmdbId', payload)

    return { added, updated }
  }
}
