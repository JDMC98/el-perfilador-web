/**
 * CONFIGURACIÓN CENTRAL — EL PERFILADOR (elperfilador.com)
 * ------------------------------------------------------------------
 * Enfoque High Ticket: sin precios públicos de mentoría ni descuentos.
 * Incluye sellos oficiales, librería editorial, red de librerías en Colombia
 * y datos verificados del informe de prensa 2026.
 */

window.PERFILADOR_CONFIG = {
  brand: {
    name: "EL PERFILADOR",
    domain: "elperfilador.com",
    contactEmail: "elperfiladorjulianmateus@gmail.com",
    authorFullName: "Julián Daniel Mateus Cifuentes",
    authorShortName: "Julián Mateus",
    // Eslogan oficial de marca:
    slogan: "Lee a quien tienes enfrente con la certeza de un perfilador profesional.",
    bookTitle: "El Perfilador",
    bookSubtitle: "Manual práctico para leer a las personas y contrarrestar la psicología oscura",
    publisher: "Grupo Planeta · Sello Bronce",
    isbn: "9786287911079"
  },

  // Google Analytics 4: código de la etiqueta de Google ("GTM-..." o "G-...").
  // Vacío = no se mide nada. En localhost nunca se activa (para no ensuciar los datos).
  analytics: {
    ga4Id: "G-QZZV4DJ2G5"
  },

  // Video principal centrado (pega URL de PandaVideo, Vimeo, YouTube o archivo MP4 local)
  video: {
    embedUrl: "",
    localMp4: "assets/media/presentacion.mp4"
  },

  // Agendamiento en Google Calendar (Appointment Schedule)
  calendar: {
    embedUrl: "",
    directBookingUrl: "https://calendar.app.google/Cq558549UcK5Azh7A",
    availableSlots: [
      "09:00",
      "10:00",
      "11:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
      "18:00",
      "19:00"
    ],
    disabledWeekdays: [0],
    sessionDurationMinutes: 60
  },

  // WhatsApp Business oficial
  whatsapp: {
    shortLink: "https://wa.me/message/56CG2C2OK2JDC1",
    number: "573150052810",
    msgSchedule: "Hola Julián, vi la página de El Perfilador y tengo dudas antes de agendar mi sesión estratégica.",
    msgBuyBook: "Hola Julián, quiero pedir un ejemplar firmado y dedicado del libro 'El Perfilador' ($125.000 con envío y sesión de 30 minutos incluidos).",
    msgCommunity: "Hola Julián, quiero información para ingresar a la comunidad privada de El Perfilador.",
    msgGeneral: "Hola equipo de El Perfilador, quiero resolver una duda."
  },

  // Enlaces externos
  links: {
    // Enlace único de "Comprar con la Editorial" (Grupo Planeta Colombia)
    editorialCheckout: "https://www.planetadelibros.com.co/libro-el-perfilador/454866",

    // Directorio "Nuestras Librerías" en Colombia donde se distribuye El Perfilador (ISBN 9786287911079)
    bookstores: {
      libreriaNacional: "https://www.librerianacional.com/el-perfilador/p",
      panamericana: "https://www.panamericana.com.co/el-perfilador-728255/p",
      libreriaLerner: "https://www.librerialerner.com.co/libro-el-perfilador-9786287911079-3350/p",
      tornamesa: "https://www.tornamesa.co/libro/el-perfilador_131141",
      libreriaDeLaU: "https://www.libreriadelau.com/el-perfilador-grupo-planeta/p",
      abacoLibros: "https://www.abacolibros.com/product/el-perfilador/",
      buscalibre: "https://www.buscalibre.com.co/libro-el-perfilador/9786287911079/p/67268305",
      mercadoLibre: "https://listado.mercadolibre.com.co/el-perfilador-julian-mateus"
    },

    // Pago en línea del libro firmado ($125.000, envío incluido): formulario de envío en Tally
    // que al enviarse redirige al link de Mercado Pago. Vacío = el botón sigue yendo a WhatsApp.
    bookCheckout: "https://tally.so/r/0VMV8Q",

    // Comunidad privada en Skool
    skoolCommunity: "",

    // Tus 5 canales oficiales
    social: {
      youtube: "https://www.youtube.com/@ELPERFILADORJULIANMATEUS",
      tiktok: "https://www.tiktok.com/@elperfiladorjulianmateus",
      instagram: "https://www.instagram.com/elperfilador_julianmateus/",
      facebook: "https://www.facebook.com/elperfiladorjulianmateus",
      linkedin: "https://www.linkedin.com/in/julianmateuscifuentes/"
    }
  },

  // Imágenes reales dentro de /assets/media/
  media: {
    heroCharacter: "assets/hero-perfilador.jpg",
    bookCover: "assets/media/libro-portada.webp",
    authorPortrait: "assets/media/julian-retrato.webp"
  }
};
