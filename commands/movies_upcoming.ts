import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import SyncUpcomingMovies from '#jobs/sync_upcoming_movies'
import MovieUpcomingService from '#services/movie_upcoming_service'

export default class MoviesUpcoming extends BaseCommand {
  static commandName = 'movies:upcoming'
  static description = 'Importe les prochaines sorties françaises depuis TMDB'
  static options: CommandOptions = { startApp: true }

  @flags.boolean({ description: 'Confier l’import au worker de la file TMDB' })
  declare queue: boolean

  async run() {
    if (this.queue) {
      await SyncUpcomingMovies.dispatch({}).toQueue('tmdb')
      this.logger.info('Import des prochaines sorties ajouté à la file TMDB.')
      return
    }

    const result = await new MovieUpcomingService().import()
    this.logger.info(
      `Import terminé : ${result.added} film(s) ajouté(s), ${result.updated} mis à jour.`
    )
  }
}
