import { args, BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import Movie from '#models/movie'
import SyncAllMovies from '#jobs/sync_all_movies'
import SyncMovie from '#jobs/sync_movie'
import MovieSyncService, { type MovieChange } from '#services/movie_sync_service'
import { HTTPError } from 'ky'
import { DateTime } from 'luxon'

const MAX_OVERVIEW_LENGTH = 60

function displayValue(value: MovieChange['oldValue'], attribute: MovieChange['attribute']) {
  if (value === null) {
    return '(vide)'
  }

  if (DateTime.isDateTime(value)) {
    return value.toISODate() ?? ''
  }

  const text = String(value)

  if (attribute === 'overview' && text.length > MAX_OVERVIEW_LENGTH) {
    return `${text.slice(0, MAX_OVERVIEW_LENGTH - 3)}...`
  }

  return text
}

export default class MoviesSync extends BaseCommand {
  static commandName = 'movies:sync'
  static description = 'Synchronise un film ou le catalogue depuis TMDB'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'Identifiant local du film', required: false })
  declare movieId?: string

  @flags.boolean({ description: 'Mettre le job du film en file' })
  declare queue: boolean

  @flags.boolean({ description: 'Synchroniser tout le catalogue' })
  declare all: boolean

  async run() {
    if (this.all) {
      if (this.movieId) {
        this.fail('Indique soit un identifiant de film, soit --all, pas les deux.')
        return
      }

      await SyncAllMovies.dispatch({}).toQueue('tmdb')
      this.logger.info('Synchronisation complète ajoutée à la file TMDB.')
      return
    }

    if (!this.movieId) {
      this.fail('Indique un identifiant local de film ou utilise --all.')
      return
    }

    const movieId = Number(this.movieId)

    if (!Number.isSafeInteger(movieId) || movieId < 1) {
      this.fail(`Identifiant de film invalide : "${this.movieId}".`)
      return
    }

    const movie = await Movie.find(movieId)

    if (!movie) {
      this.fail(`Aucun film local ne possède l'identifiant ${movieId}.`)
      return
    }

    if (this.queue) {
      await SyncMovie.dispatch({ movieId: movie.id }).toQueue('tmdb')
      this.logger.info(`Synchronisation du film ${movie.id} ajoutée à la file TMDB.`)
      return
    }

    let changes: MovieChange[]

    try {
      changes = await new MovieSyncService().update(movie)
    } catch (error) {
      if (error instanceof HTTPError && error.response.status === 404) {
        this.fail(`Le film ${movie.id} (TMDB ${movie.tmdbId}) est introuvable sur TMDB.`)
        return
      }

      throw error
    }

    if (changes.length === 0) {
      this.logger.info(`Le film ${movie.id} est déjà à jour.`)
      return
    }

    const table = this.ui.table()
    table.head(['Champ', 'Ancienne valeur', 'Nouvelle valeur'])

    for (const change of changes) {
      table.row([
        change.attribute,
        displayValue(change.oldValue, change.attribute),
        displayValue(change.newValue, change.attribute),
      ])
    }

    table.render()
  }

  private fail(message: string) {
    this.logger.error(message)
    this.exitCode = 1
  }
}
