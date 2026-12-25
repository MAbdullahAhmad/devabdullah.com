/** Longest body kept in a link; some mail apps cut long addresses. */
const MAX_BODY = 1500;

interface Mail {
  to: string;
  subject: string;
  body: string;
}

const short = (body: string) =>
  body.length > MAX_BODY ? `${body.slice(0, MAX_BODY - 1).trimEnd()}…` : body;

/** Opens the visitor's own email app with everything filled in. */
export const mailtoHref = ({ to, subject, body }: Mail) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(short(body))}`;

/** The same message in Gmail, for computers without an email app. */
export const gmailHref = ({ to, subject, body }: Mail) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(short(body))}`;

/** The same message in WhatsApp. `chat` is a wa.me address. */
export const whatsappHref = (chat: string, text: string) =>
  `${chat.split('?')[0]}?text=${encodeURIComponent(short(text))}`;
