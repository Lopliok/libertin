import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as nodemailer from 'nodemailer'

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name)
  private transporter: nodemailer.Transporter

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get<string>('mail.host'),
      port: config.get<number>('mail.port'),
      auth: config.get('mail.user')
        ? { user: config.get('mail.user'), pass: config.get('mail.pass') }
        : undefined,
    })
  }

  async sendEmail(to: string, subject: string, html: string) {
    try {
      await this.transporter.sendMail({ from: this.config.get('mail.from'), to, subject, html })
    } catch (err) {
      this.logger.error(`Failed to send email to ${to}`, err)
    }
  }

  async sendVerificationEmail(to: string, token: string) {
    const url = `${this.config.get('app.frontendUrl')}/verify-email?token=${token}`
    await this.sendEmail(to, 'Ověření e-mailu — Libertin', `<a href="${url}">Ověřit e-mail</a>`)
  }

  async sendPasswordResetEmail(to: string, token: string) {
    const url = `${this.config.get('app.frontendUrl')}/reset-password?token=${token}`
    await this.sendEmail(to, 'Obnova hesla — Libertin', `<a href="${url}">Obnovit heslo</a>`)
  }
}
