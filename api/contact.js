/* ============================================================
   ANDREA CAMBÓN – ESCRIBANA
   /api/contact.js — Vercel Serverless Function
   Envía el formulario de contacto usando Resend
   ============================================================

   VARIABLES DE ENTORNO REQUERIDAS (configurar en Vercel):
     RESEND_API_KEY   → tu API key de resend.com
     TO_EMAIL         → esc.acambon@gmail.com
     FROM_EMAIL       → noreply@tudominio.com  (debe estar verificado en Resend)

   ============================================================ */

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://www.escribanacambon.com';

/* ── Helpers ──────────────────────────────────────────────── */

function setCorsHeaders(res, origin) {
  const allowed = [
    ALLOWED_ORIGIN,
    'https://escribanacambon.com',
    'http://localhost:3000',
    'http://localhost:5500',
    'http://127.0.0.1:5500',
  ];
  if (allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
}

function sanitize(str, maxLen = 1000) {
  if (typeof str !== 'string') return '';
  return str
    .trim()
    .replace(/[<>]/g, '')          // strip < >
    .slice(0, maxLen);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function validateBody(body) {
  const errors = [];

  const nombre  = sanitize(body.nombre,  120);
  const email   = sanitize(body.email,    120);
  const telefono= sanitize(body.telefono, 40);
  const asunto  = sanitize(body.asunto,   120);
  const mensaje = sanitize(body.mensaje, 3000);

  if (!nombre || nombre.length < 2)
    errors.push('El nombre es requerido (mínimo 2 caracteres).');
  if (!email || !isValidEmail(email))
    errors.push('El email no es válido.');
  if (!asunto || asunto.length < 2)
    errors.push('El asunto es requerido.');
  if (!mensaje || mensaje.length < 10)
    errors.push('El mensaje es requerido (mínimo 10 caracteres).');

  return { errors, fields: { nombre, email, telefono, asunto, mensaje } };
}

function buildHtml({ nombre, email, telefono, asunto, mensaje }) {
  const tel = telefono || '<em>No proporcionado</em>';
  const fecha = new Date().toLocaleString('es-UY', {
    timeZone: 'America/Montevideo',
    dateStyle: 'full',
    timeStyle: 'short',
  });
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nuevo contacto – Andrea Cambón Escribana</title>
</head>
<body style="margin:0;padding:0;background:#f7f4ef;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f4ef;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:8px;overflow:hidden;
                 box-shadow:0 2px 12px rgba(0,0,0,.08);max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:#1a2c4e;padding:28px 40px;text-align:center;">
              <p style="margin:0;font-family:Georgia,serif;font-size:22px;
                        font-weight:600;color:#ffffff;letter-spacing:.02em;">
                Andrea Cambón
              </p>
              <p style="margin:6px 0 0;font-size:12px;color:rgba(255,255,255,.65);
                        letter-spacing:.12em;text-transform:uppercase;">
                Escribana Pública · Pocitos, Montevideo
              </p>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td style="padding:32px 40px 8px;border-bottom:2px solid #b89d5e;">
              <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:.15em;
                        text-transform:uppercase;color:#b89d5e;">
                Nuevo mensaje de contacto
              </p>
              <h1 style="margin:8px 0 0;font-family:Georgia,serif;font-size:24px;
                         color:#1a2c4e;font-weight:600;">
                ${sanitize(asunto)}
              </h1>
            </td>
          </tr>

          <!-- Fields -->
          <tr>
            <td style="padding:28px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">

                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;">
                    <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:.1em;
                              text-transform:uppercase;color:#a0a0a0;">Nombre</p>
                    <p style="margin:4px 0 0;font-size:15px;color:#2e2e2e;">${sanitize(nombre)}</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;">
                    <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:.1em;
                              text-transform:uppercase;color:#a0a0a0;">Email</p>
                    <p style="margin:4px 0 0;font-size:15px;">
                      <a href="mailto:${sanitize(email)}"
                         style="color:#1a2c4e;text-decoration:none;">${sanitize(email)}</a>
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid #e5e5e5;">
                    <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:.1em;
                              text-transform:uppercase;color:#a0a0a0;">Teléfono</p>
                    <p style="margin:4px 0 0;font-size:15px;color:#2e2e2e;">${tel}</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:10px 0;">
                    <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:.1em;
                              text-transform:uppercase;color:#a0a0a0;">Mensaje</p>
                    <p style="margin:8px 0 0;font-size:15px;color:#2e2e2e;
                              line-height:1.7;white-space:pre-wrap;">${sanitize(mensaje, 3000)}</p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding:0 40px 28px;">
              <a href="mailto:${sanitize(email)}"
                 style="display:inline-block;background:#b89d5e;color:#ffffff;
                        padding:12px 28px;border-radius:4px;font-size:14px;
                        font-weight:700;letter-spacing:.06em;text-decoration:none;
                        text-transform:uppercase;">
                Responder a ${sanitize(nombre)}
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f7f4ef;padding:20px 40px;
                       border-top:1px solid #e5e5e5;text-align:center;">
              <p style="margin:0;font-size:11px;color:#a0a0a0;">
                Recibido el ${fecha} · Desde el sitio web escribanacambon.com
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function buildText({ nombre, email, telefono, asunto, mensaje }) {
  const tel = telefono || 'No proporcionado';
  const fecha = new Date().toLocaleString('es-UY', {
    timeZone: 'America/Montevideo',
    dateStyle: 'full',
    timeStyle: 'short',
  });
  return [
    'NUEVO MENSAJE DE CONTACTO – ANDREA CAMBÓN ESCRIBANA',
    '='.repeat(52),
    `Asunto   : ${asunto}`,
    `Nombre   : ${nombre}`,
    `Email    : ${email}`,
    `Teléfono : ${tel}`,
    '',
    'Mensaje:',
    '-'.repeat(40),
    mensaje,
    '-'.repeat(40),
    '',
    `Recibido : ${fecha}`,
    'Sitio    : escribanacambon.com',
  ].join('\n');
}

/* ── Main handler ─────────────────────────────────────────── */

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  setCorsHeaders(res, origin);

  /* Preflight */
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  /* Method guard */
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  /* Env vars guard */
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const TO_EMAIL       = process.env.TO_EMAIL       || 'esc.acambon@gmail.com';
  const FROM_EMAIL     = process.env.FROM_EMAIL     || 'noreply@escribanacambon.com';

  if (!RESEND_API_KEY) {
    console.error('[contact] RESEND_API_KEY no configurada.');
    return res.status(500).json({ error: 'Configuración del servidor incompleta.' });
  }

  /* Parse body */
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: 'Cuerpo de la solicitud inválido.' });
  }

  /* Honeypot check */
  if (body.website && body.website.trim() !== '') {
    // Silent success para no revelar la detección
    return res.status(200).json({ ok: true });
  }

  /* Rate limiting básico por IP (header de Vercel) */
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  // (para rate limiting avanzado usar Upstash Redis — ver README)

  /* Validate */
  const { errors, fields } = validateBody(body);
  if (errors.length > 0) {
    return res.status(422).json({ error: errors.join(' ') });
  }

  /* Build email */
  const subject  = `[Web] Nueva consulta: ${fields.asunto} – ${fields.nombre}`;
  const htmlBody = buildHtml(fields);
  const textBody = buildText(fields);

  /* Send via Resend */
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({
        from:     `Andrea Cambón Escribana <${FROM_EMAIL}>`,
        to:       [TO_EMAIL],
        reply_to: fields.email,
        subject,
        html:     htmlBody,
        text:     textBody,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('[contact] Resend error:', response.status, data);
      return res.status(502).json({
        error: 'No se pudo enviar el mensaje. Intentá de nuevo o escribinos directamente.',
      });
    }

    console.log(`[contact] Email enviado OK. ID: ${data.id} | IP: ${ip}`);
    return res.status(200).json({ ok: true, id: data.id });

  } catch (err) {
    console.error('[contact] Error inesperado:', err.message);
    return res.status(500).json({
      error: 'Error interno del servidor. Por favor, intentá de nuevo más tarde.',
    });
  }
}