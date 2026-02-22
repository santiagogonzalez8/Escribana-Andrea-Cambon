# Andrea Cambón – Escribana · Sitio Web

Sitio web multipágina profesional para la escribana pública Andrea Cambón,
ubicada en Pocitos, Montevideo, Uruguay.

**Stack:** HTML + CSS + JS Vanilla · Sin frameworks · Sin npm  
**Deploy:** GitHub Pages / Vercel  
**Backend:** Vercel Serverless Function (`/api/contact.js`) con Resend

---

## Estructura del proyecto

```
/
├── index.html                    ← Página de inicio
├── 404.html                      ← Página de error
├── robots.txt
├── sitemap.xml
│
├── servicios/
│   ├── index.html                ← Todos los servicios
│   ├── compraventa.html
│   ├── poderes.html
│   ├── sucesiones.html
│   ├── certificaciones.html
│   └── contratos.html
│
├── acerca-de-mi/
│   └── index.html
│
├── contacto/
│   └── index.html
│
├── busqueda/
│   └── index.html
│
├── api/
│   └── contact.js                ← Vercel Function (Node.js)
│
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   ├── main.js
    │   └── search.js
    ├── data/
    │   └── search-index.json
    └── img/
        ├── logo.svg
        └── favicon.svg
```

---

## Paso 1 · Crear cuenta en Resend

1. Ir a [resend.com](https://resend.com) y crear una cuenta gratuita.
2. En el dashboard ir a **Domains** → **Add Domain**.
3. Agregar tu dominio (ej: `escribanacambon.com`) y verificarlo
   agregando los registros DNS que Resend indica en tu proveedor de dominio.
   > Si aún no tenés dominio propio, podés usar el dominio de testing
   > `onboarding@resend.dev` como `FROM_EMAIL` para hacer pruebas,
   > pero **solo enviará a tu propio email registrado**.
4. Una vez verificado el dominio, ir a **API Keys** → **Create API Key**.
5. Copiá la API Key (empieza con `re_`). **Solo se muestra una vez.**

---

## Paso 2 · Subir el proyecto a GitHub

### Opción A: desde GitHub web (sin Git instalado)

1. Ir a [github.com](https://github.com) → iniciar sesión → **New repository**.
2. Nombre sugerido: `escribana-cambon` · Visibilidad: **Public** o **Private**.
3. **No** marcar "Initialize with README".
4. Clic en **Create repository**.
5. En la página del repo recién creado, clic en **uploading an existing file**.
6. Arrastrar **todos los archivos y carpetas** del proyecto.
7. Clic en **Commit changes**.

### Opción B: desde terminal (con Git)

```bash
# Dentro de la carpeta del proyecto:
git init
git add .
git commit -m "feat: sitio web Andrea Cambón Escribana"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/escribana-cambon.git
git push -u origin main
```

---

## Paso 3 · Crear proyecto en Vercel

1. Ir a [vercel.com](https://vercel.com) → iniciar sesión con GitHub.
2. Clic en **Add New… → Project**.
3. Seleccionar el repositorio `escribana-cambon`.
4. En **Configure Project**:
   - **Framework Preset:** seleccionar `Other` (no es Next.js ni nada específico).
   - **Root Directory:** dejar en blanco (el raíz del repo).
   - **Build Command:** dejar **vacío** (no hay build step).
   - **Output Directory:** dejar **vacío**.
5. Clic en **Deploy**.

Vercel detectará automáticamente el archivo `/api/contact.js` y lo desplegará
como Serverless Function.

---

## Paso 4 · Configurar variables de entorno en Vercel

1. En el dashboard de Vercel, ir al proyecto → **Settings** → **Environment Variables**.
2. Agregar las siguientes variables:

| Nombre            | Valor                          | Entornos              |
|-------------------|--------------------------------|-----------------------|
| `RESEND_API_KEY`  | `re_xxxxxxxxxxxxxxxxxxxx`      | Production, Preview   |
| `TO_EMAIL`        | `esc.acambon@gmail.com`        | Production, Preview   |
| `FROM_EMAIL`      | `noreply@escribanacambon.com`  | Production, Preview   |
| `ALLOWED_ORIGIN`  | `https://www.escribanacambon.com` | Production          |

> ⚠️ `FROM_EMAIL` debe usar el dominio que verificaste en Resend.  
> Para pruebas iniciales podés usar `onboarding@resend.dev` y poner  
> tu propio email en `TO_EMAIL`.

3. Después de agregar las variables, ir a **Deployments** → clic en los tres puntos
   del último deploy → **Redeploy** para que tome efecto.

---

## Paso 5 · Configurar dominio personalizado (opcional)

1. En Vercel → proyecto → **Settings** → **Domains**.
2. Agregar `escribanacambon.com` y `www.escribanacambon.com`.
3. Vercel mostrará los registros DNS a configurar en tu proveedor
   (generalmente un registro `A` y un `CNAME`).
4. Esperar la propagación DNS (puede demorar entre 5 minutos y 48 horas).

---

## Paso 6 · Actualizar el sitemap y canonical

Una vez que tengas el dominio definitivo, actualizá:

1. **`/sitemap.xml`** → reemplazar `https://www.escribanacambon.com` por tu URL real.
2. **Cada `<link rel="canonical">`** en todos los HTML → misma URL real.
3. **`/robots.txt`** → actualizar la línea `Sitemap:`.
4. **JSON-LD** en cada página → actualizar `"url"`.
5. **`ALLOWED_ORIGIN`** en Vercel → actualizar con la URL real.

---

## Cómo probar el formulario localmente

### Opción A: Live Server (VS Code)

1. Instalar la extensión **Live Server** en VS Code.
2. Clic derecho en `index.html` → **Open with Live Server**.
3. El formulario fallará localmente (no hay serverless function corriendo),
   pero podés verificar la validación front-end.

### Opción B: Vercel CLI (requiere Node.js)

```bash
# Instalar Vercel CLI globalmente
npm install -g vercel

# Desde la raíz del proyecto
vercel dev
```

Esto levanta un servidor local con las Serverless Functions funcionando.
Necesitás crear un archivo `.env.local` con las variables:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
TO_EMAIL=esc.acambon@gmail.com
FROM_EMAIL=noreply@escribanacambon.com
ALLOWED_ORIGIN=http://localhost:3000
```

---

## Cómo probar el formulario en producción

Una vez deployado en Vercel:

1. Ir a la página de contacto del sitio.
2. Completar el formulario con datos reales.
3. Hacer clic en "Enviar mensaje".
4. Verificar que llegue el email a `esc.acambon@gmail.com`.
5. Si no llega, verificar:
   - Logs de la función en Vercel → **project → Functions → contact → Logs**
   - Que el dominio esté verificado en Resend
   - Que las variables de entorno estén correctamente cargadas
   - Carpeta de spam/no deseados

---

## Cómo actualizar el sitio después del deploy

El flujo es simple: **editar archivos → commit a GitHub → Vercel redeploya solo**.

```bash
# Editar el archivo que necesitás cambiar, luego:
git add .
git commit -m "fix: actualizar teléfono en página de contacto"
git push
```

Vercel detecta el push automáticamente y redeploya en ~30 segundos.

---

## Agregar foto profesional de Andrea

1. Colocar la foto en `/assets/img/andrea-cambon.jpg`
   (recomendado: 800×1000 px, JPG optimizado, < 200 KB).
2. En `/acerca-de-mi/index.html`, reemplazar el bloque `.about-photo` por:

```html
<div class="about-photo">
  <img
    src="/assets/img/andrea-cambon.jpg"
    alt="Andrea Cambón, Escribana Pública en Pocitos, Montevideo"
    width="400"
    height="500"
    loading="lazy"
    style="width:100%;height:100%;object-fit:cover;"
  />
</div>
```

---

## Agregar imagen OG (Open Graph)

Crear una imagen de 1200×630 px con el nombre `og-image.jpg` y colocarla en
`/assets/img/og-image.jpg`. Se recomienda incluir:
- Logo o nombre "Andrea Cambón Escribana"
- Fondo en azul marino o crema
- Texto "Escribana Pública · Pocitos, Montevideo"

---

## Actualizar el índice de búsqueda

Si agregás páginas nuevas, agregar entradas al archivo
`/assets/data/search-index.json` siguiendo el mismo formato:

```json
{
  "id": "nueva-pagina",
  "title": "Título de la página",
  "description": "Descripción breve.",
  "content": "Palabras clave y contenido principal de la página para búsqueda.",
  "url": "/ruta/de/la-pagina/",
  "category": "Categoría",
  "keywords": ["palabra1", "palabra2"]
}
```

---

## Variables de entorno · Referencia completa

| Variable         | Descripción                                    | Requerida |
|------------------|------------------------------------------------|-----------|
| `RESEND_API_KEY` | API Key de Resend (empieza con `re_`)          | ✅ Sí     |
| `TO_EMAIL`       | Email destino del formulario                   | ✅ Sí     |
| `FROM_EMAIL`     | Email remitente (dominio verificado en Resend) | ✅ Sí     |
| `ALLOWED_ORIGIN` | URL del sitio en producción (CORS)             | ⚪ No*    |

*Si no se define `ALLOWED_ORIGIN`, el default es `https://www.escribanacambon.com`.

---

## Tecnologías utilizadas

| Tecnología        | Uso                                |
|-------------------|------------------------------------|
| HTML5 semántico   | Estructura de páginas              |
| CSS3 Variables    | Estilos globales y componentes     |
| JavaScript ES6+   | Menú, formulario, búsqueda         |
| Vercel Functions  | Backend del formulario de contacto |
| Resend            | Envío de emails transaccionales    |
| Google Fonts      | Cormorant Garamond + Lato          |
| Schema.org JSON-LD| SEO estructurado                   |

---

## Soporte

Ante cualquier duda técnica sobre el sitio, revisar primero:
- **Vercel Logs:** dashboard del proyecto → Functions → Logs
- **Resend Dashboard:** historial de emails enviados y errores
- **Browser DevTools:** consola del navegador para errores JS

---

*Sitio desarrollado con HTML + CSS + JS Vanilla. Sin frameworks, sin npm, sin dependencias de build.*