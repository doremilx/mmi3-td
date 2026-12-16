import { Job, exponentialBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'
import Movie from '#models/movie'
import MovieFollowConfirmationNotification from '#mails/movie_follow_confirmation_notification'

interface SendMovieFollowConfirmationPayload {
  userId: number
  movieId: number
}

export default class SendMovieFollowConfirmation extends Job<SendMovieFollowConfirmationPayload> {
  static options: JobOptions = {
    queue: 'mails',
    retry: {
      maxRetries: 3,
      backoff: exponentialBackoff(),
    },
  }

  async execute() {
    const [user, movie] = await Promise.all([
      User.find(this.payload.userId),
      Movie.find(this.payload.movieId),
    ])

    if (!user || !movie) {
      logger.warn(this.payload, 'Confirmation de suivi ignorée : utilisateur ou film introuvable')
      return
    }

    await mail.send(new MovieFollowConfirmationNotification(user.email, movie.title))
  }

  async failed(error: Error) {
    logger.error(
      { err: error, ...this.payload },
      'Échec définitif de l’envoi du courriel de confirmation de suivi'
    )
  }
}
