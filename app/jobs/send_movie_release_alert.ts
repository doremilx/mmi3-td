import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'
import Movie from '#models/movie'
import MovieFollow from '#models/movie_follow'
import User from '#models/user'
import MovieReleaseAlertNotification from '#mails/movie_release_alert_notification'

interface SendMovieReleaseAlertPayload {
  movieFollowId: number
}

export default class SendMovieReleaseAlert extends Job<SendMovieReleaseAlertPayload> {
  static options: JobOptions = {
    queue: 'mails',
    retry: {
      maxRetries: 3,
      backoff: exponentialBackoff(),
    },
  }

  async execute() {
    const follow = await MovieFollow.find(this.payload.movieFollowId)
    if (!follow || follow.alertSent) {
      return
    }

    const [user, movie] = await Promise.all([User.find(follow.userId), Movie.find(follow.movieId)])

    if (!user || !movie) {
      logger.warn(this.payload, 'Alerte de sortie ignorée : utilisateur ou film introuvable')
      return
    }

    const today = DateTime.now().setZone('Europe/Paris').toISODate()
    const releaseDate = movie.releaseDate?.toISODate()
    if (!today || !releaseDate || releaseDate > today) {
      logger.info(this.payload, 'Alerte de sortie reportée : le film ne sort pas encore')
      return
    }

    await mail.send(new MovieReleaseAlertNotification(user.email, movie.title))

    follow.alertSent = true
    await follow.save()
  }

  async failed(error: Error) {
    logger.error(
      { err: error, ...this.payload },
      'Échec définitif de l’envoi de l’alerte de sortie'
    )
  }
}
