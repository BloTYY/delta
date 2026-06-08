import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export function isEmailJsConfigured() {
  return !!(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);
}

export async function sendSupportEmail({ name, email, orderNumber, message }) {
  if (!isEmailJsConfigured()) {
    throw new Error('EmailJS не настроен. Добавьте переменные окружения VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID и VITE_EMAILJS_PUBLIC_KEY.');
  }

  const result = await emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      from_name: name || 'Пользователь',
      reply_to: email || 'no-reply@example.com',
      order_number: orderNumber || '—',
      message,
      to_email: 'lackyneon228@gmail.com',
    },
    PUBLIC_KEY
  );

  return result;
}
