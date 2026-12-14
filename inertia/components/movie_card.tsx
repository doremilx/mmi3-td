import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'

const releaseDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

type MovieCardData = Data.Movie.Variants['toSummary'] | Data.Movie.Variants['toUpcomingSummary']

type MovieCardProps = {
  movie: MovieCardData
  upcoming?: boolean
}

export default function MovieCard({ movie, upcoming = false }: MovieCardProps) {
  const releaseInfo =
    upcoming && 'releaseDate' in movie && movie.releaseDate
      ? `Sortie le ${releaseDateFormatter.format(new Date(movie.releaseDate))}`
      : `${movie.releaseYear ?? '—'} · ${movie.voteAverage.toFixed(1)}/10`

  return (
    <Link route="movies.show" routeParams={{ id: movie.id }}>
      {movie.posterUrl ? (
        <img src={movie.posterUrl} alt={movie.title} loading="lazy" />
      ) : (
        <div className="poster-placeholder">Pas d&apos;affiche</div>
      )}
      <h3>{movie.title}</h3>
      <p>{releaseInfo}</p>
    </Link>
  )
}
