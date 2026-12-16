/*
|--------------------------------------------------------------------------
| Scheduler
|--------------------------------------------------------------------------
|
| This file is used to define scheduled jobs. You can schedule jobs to run
| at specific intervals using cron expressions or duration strings.
|
| Example:
|
|   import SendWeeklyReport from '#jobs/send_weekly_report'
|
|   SendWeeklyReport.schedule({ userId: 1 })
|     .cron('0 9 * * MON')
|     .run()
|
*/

import SyncAllMovies from '#jobs/sync_all_movies'
import SyncUpcomingMovies from '#jobs/sync_upcoming_movies'
import NotifyMovieReleases from '#jobs/notify_movie_releases'

await SyncUpcomingMovies.schedule({})
  .id('sync-upcoming-movies-nightly')
  .cron('0 2 * * *')
  .timezone('Europe/Paris')
  .run()

await SyncAllMovies.schedule({})
  .id('sync-all-movies-nightly')
  .cron('0 3 * * *')
  .timezone('Europe/Paris')
  .run()

await NotifyMovieReleases.schedule({})
  .id('notify-movie-releases-daily')
  .cron('0 8 * * *')
  .timezone('Europe/Paris')
  .run()
