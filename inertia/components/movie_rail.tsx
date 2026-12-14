import MovieCard from '~/components/movie_card'
import { type Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'

type MovieSummary = Data.Movie.Variants['toSummary'] | Data.Movie.Variants['toUpcomingSummary']

type MovieRailProps = {
  title: string
  movies: MovieSummary[]
  upcoming?: boolean
  showAllLink?: boolean
}

export default function MovieRail({
  title,
  movies,
  upcoming = false,
  showAllLink = true,
}: MovieRailProps) {
  if (movies.length === 0) {
    return null
  }

  return (
    <section className="rail">
      <div className="rail-header">
        <h2>{title}</h2>
        {showAllLink && <Link route="movies.index">Tout voir ›</Link>}
      </div>

      <ul className="movie-grid">
        {movies.map((movie) => (
          <li key={movie.id}>
            <MovieCard movie={movie} upcoming={upcoming} />
          </li>
        ))}
      </ul>
    </section>
  )
}
