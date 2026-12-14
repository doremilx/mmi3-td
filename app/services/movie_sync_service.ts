import type Movie from '#models/movie'
import tmdb, { type TmdbMovie } from '#services/tmdb_service'
import { DateTime } from 'luxon'

export type MovieAttributes = Pick<
  Movie,
  | 'tmdbId'
  | 'title'
  | 'originalTitle'
  | 'overview'
  | 'posterPath'
  | 'backdropPath'
  | 'releaseDate'
  | 'voteAverage'
  | 'voteCount'
  | 'popularity'
  | 'originalLanguage'
>

type MovieAttribute = keyof MovieAttributes
type MovieAttributeValue = MovieAttributes[MovieAttribute]

export interface MovieChange {
  attribute: MovieAttribute
  oldValue: MovieAttributeValue
  newValue: MovieAttributeValue
}

export function toMovieAttributes(movie: TmdbMovie): MovieAttributes {
  return {
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    overview: movie.overview || null,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseDate: movie.release_date ? DateTime.fromISO(movie.release_date) : null,
    voteAverage: movie.vote_average,
    voteCount: movie.vote_count,
    popularity: movie.popularity,
    originalLanguage: movie.original_language,
  }
}

function valuesAreEqual(oldValue: MovieAttributeValue, newValue: MovieAttributeValue): boolean {
  if (oldValue === newValue) {
    return true
  }

  if (DateTime.isDateTime(oldValue) && DateTime.isDateTime(newValue)) {
    return oldValue.toISODate() === newValue.toISODate()
  }

  return false
}

export default class MovieSyncService {
  async update(movie: Movie): Promise<MovieChange[]> {
    const attributes = toMovieAttributes(await tmdb.details(movie.tmdbId))
    const changes: MovieChange[] = []

    for (const attribute of Object.keys(attributes) as MovieAttribute[]) {
      const oldValue = movie[attribute]
      const newValue = attributes[attribute]

      if (!valuesAreEqual(oldValue, newValue)) {
        changes.push({ attribute, oldValue, newValue })
      }
    }

    if (changes.length > 0) {
      movie.merge(attributes)
      await movie.save()
    }

    return changes
  }
}
