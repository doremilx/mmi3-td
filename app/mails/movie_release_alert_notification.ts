import { BaseMail } from '@adonisjs/mail'

export default class MovieReleaseAlertNotification extends BaseMail {
  subject: string

  constructor(
    private recipient: string,
    private movieTitle: string
  ) {
    super()
    this.subject = `Il sort aujourd’hui : ${movieTitle}`
  }

  prepare() {
    this.message
      .to(this.recipient)
      .text(`Le film « ${this.movieTitle} » sort aujourd’hui. Bonne séance !`)
  }
}
