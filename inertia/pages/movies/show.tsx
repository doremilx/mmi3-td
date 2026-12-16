import { type Data } from '@generated/data'
import { type InertiaProps } from '~/types'
import { Form, Link } from '@adonisjs/inertia/react'

type PageProps = InertiaProps<{
  movie: Data.Movie
  isUpcoming: boolean
  isFollowing: boolean
  isAuthenticated: boolean
}>

export default function MovieShow({ movie, isUpcoming, isFollowing, isAuthenticated }: PageProps) {
  return (
    <article className="movie-detail">
      {movie.backdropUrl && (
        <div className="backdrop">
          <img src={movie.backdropUrl} alt="" />
        </div>
      )}

      <div className="movie-detail-body">
        {movie.posterUrl && <img className="poster" src={movie.posterUrl} alt={movie.title} />}

        <div>
          <Link route="movies.index" className="back-link">
            ‹ Retour aux films
          </Link>

          <h1>{movie.title}</h1>
          {movie.originalTitle && movie.originalTitle !== movie.title && (
            <p className="original-title">Titre original : {movie.originalTitle}</p>
          )}

          <ul className="meta">
            <li>{movie.releaseDate ?? 'Date inconnue'}</li>
            <li>
              {movie.voteAverage.toFixed(1)}/10 ({movie.voteCount} votes)
            </li>
            {movie.originalLanguage && <li>{movie.originalLanguage.toUpperCase()}</li>}
          </ul>

          <p className="overview">{movie.overview || 'Aucun synopsis disponible.'}</p>
<br></br>
          {isUpcoming &&
            (isAuthenticated ? (
              isFollowing ? (
                <Form route="movie_follows.destroy" routeParams={{ id: movie.id }}>
                  <button type="submit" className="button">
                    Ne plus suivre
                  </button>
                </Form>
              ) : (
                <Form route="movie_follows.store" routeParams={{ id: movie.id }}>
                  <button type="submit" className="button">
                    M’avertir à la sortie
                  </button>
                </Form>
              )
            ) : (
              <p>
                <Link route="session.create">Connectez-vous</Link> pour être averti à la sortie.
              </p>
            ))}
        </div>
      </div>
    </article>
  )
}
