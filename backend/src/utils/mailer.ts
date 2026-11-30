import mailer from "nodemailer";
import logger from "./logger.js";
const transporter = mailer.createTransport({
  secure: true,
  host: "smtp.google.com",
  port: 465,
  auth: {
    user: process.env.MAILER_MAIL,
    pass: process.env.MAILER_PASS,
  },
});
export default function sendMail(to: string, subject: string, html: string) {
  transporter
    .sendMail({
      to,
      subject,
      html,
    })
    .then(() => logger.info(`Email sent to ${to}`))
    .catch(() => logger.error(`Couldn't send mail to ${to}`));
}
