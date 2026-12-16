import { BaseMail } from '@adonisjs/mail'

export default class MovieFollowConfirmationNotification extends BaseMail {
  subject: string

  constructor(
    private recipient: string,
    private movieTitle: string
  ) {
    super()
    this.subject = `Alerte de sortie activée : ${movieTitle}`
  }

  prepare() {
    this.message
      .to(this.recipient)
      .text(
        `Votre suivi pour le film « ${this.movieTitle} » est activé. Nous vous avertirons à sa sortie.`
      )
  }
}
