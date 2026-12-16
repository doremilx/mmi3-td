import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import Movie from '#models/movie'
import User from '#models/user'
import NotifyMovieReleases from '#jobs/notify_movie_releases'
import MovieReleaseNotificationService from '#services/movie_release_notification_service'

export default class NotifyMovieReleasesCommand extends BaseCommand {
  static commandName = 'notify:movie-releases'
  static description = 'Met en file les alertes de sortie des films'
  static options: CommandOptions = { startApp: true }

  @flags.boolean({ description: 'Afficher les alertes à envoyer sans rien mettre en file' })
  declare dryRun: boolean

  async run() {
    const follows = await new MovieReleaseNotificationService().findPendingFollows()

    if (follows.length === 0) {
      this.logger.info('Aucune alerte de sortie à envoyer.')
      return
    }

    if (this.dryRun) {
      const table = this.ui.table()
      table.head(['Film', 'Email'])

      for (const follow of follows) {
        const [movie, user] = await Promise.all([
          Movie.findOrFail(follow.movieId),
          User.findOrFail(follow.userId),
        ])

        table.row([movie.title, user.email])
      }

      table.render()
      this.logger.info(`${follows.length} alerte(s) à envoyer (simulation, aucun email envoyé).`)
      return
    }

    await NotifyMovieReleases.dispatch({}).toQueue('mails')
    this.logger.info(
      `Vérification des alertes ajoutée à la file mails (${follows.length} alerte(s) candidate(s)).`
    )
  }
}
