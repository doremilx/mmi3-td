import { DateTime } from 'luxon'
import MovieFollow from '#models/movie_follow'

export default class MovieReleaseNotificationService {
  async findPendingFollows() {
    const today = DateTime.now().setZone('Europe/Paris').toISODate()
    if (!today) {
      throw new Error('Impossible de déterminer la date du jour à Paris')
    }

    return MovieFollow.query()
      .select('movie_follows.*')
      .join('movies', 'movies.id', 'movie_follows.movie_id')
      .where('movie_follows.alert_sent', false)
      .whereNotNull('movies.release_date')
      .where('movies.release_date', '<=', today)
  }
}
