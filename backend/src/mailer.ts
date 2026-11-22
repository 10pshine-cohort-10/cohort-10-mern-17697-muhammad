import mailer from "nodemailer";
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
    .then(() => console.log("Email sent to ", to))
    .catch(() => console.log("Couldn't send mail to ", to));
}
