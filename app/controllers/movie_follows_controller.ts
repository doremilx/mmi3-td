import Movie from '#models/movie'
import MovieFollow from '#models/movie_follow'
import SendMovieFollowConfirmation from '#jobs/send_movie_follow_confirmation'
import type { HttpContext } from '@adonisjs/core/http'

export default class MovieFollowsController {
  async store({ auth, params, response, session }: HttpContext) {
    const user = auth.user
    if (!user) {
      return response.redirect().toRoute('session.create')
    }

    const movie = await Movie.findOrFail(params.id)
    if (!movie.isUpcoming) {
      session.flash('error', 'Ce film est déjà sorti ou sa date de sortie est inconnue.')
      return response.redirect().toRoute('movies.show', { id: movie.id })
    }

    const existingFollow = await MovieFollow.query()
      .where('userId', user.id)
      .where('movieId', movie.id)
      .first()

    if (existingFollow) {
      session.flash('error', 'Vous suivez déjà ce film.')
      return response.redirect().toRoute('movies.show', { id: movie.id })
    }

    const follow = await MovieFollow.create({
      userId: user.id,
      movieId: movie.id,
      alertSent: false,
    })

    await SendMovieFollowConfirmation.dispatch({
      userId: user.id,
      movieId: movie.id,
    }).toQueue('mails')

    session.flash('success', 'Vous suivrez ce film à sa sortie.')
    return response.redirect().toRoute('movies.show', { id: follow.movieId })
  }

  async destroy({ auth, params, response, session }: HttpContext) {
    const user = auth.user
    if (!user) {
      return response.redirect().toRoute('session.create')
    }

    const movie = await Movie.findOrFail(params.id)

    await MovieFollow.query().where('userId', user.id).where('movieId', movie.id).delete()

    session.flash('success', 'Vous ne suivez plus ce film.')
    return response.redirect().toRoute('movies.show', { id: movie.id })
  }
}
