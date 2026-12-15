/**
 * INTERACTIVIDAD — EL PERFILADOR (HIGH TICKET)
 * Incluye calendario mensual real (1 al 31) + selector de hora exacta + Google Calendar
 */

window.PERFILADOR_READY = true;

(function () {
  const cfg = window.PERFILADOR_CONFIG;
  if (!cfg) return;

  function buildWhatsAppUrl(message) {
    // Con número y mensaje, el chat abre con el texto del botón (así sabes si es libro, sesión, etc.)
    const cleanNumber = String((cfg.whatsapp && cfg.whatsapp.number) || "").replace(/\D/g, "");
    if (cleanNumber && message) {
      return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
    }
    if (cfg.whatsapp && cfg.whatsapp.shortLink && cfg.whatsapp.shortLink.trim() !== "") {
      return cfg.whatsapp.shortLink.trim();
    }
    return `https://wa.me/${cleanNumber}`;
  }

  // 0. Google Analytics 4 (solo si hay código G- en config.js y no es una prueba local)
  //    Además de las visitas, registra los clics que importan para vender.
  const ga4Id = String((cfg.analytics && cfg.analytics.ga4Id) || "").trim();
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);
  // Acepta el formato clásico "G-..." y el nuevo de etiqueta de Google "GTM-..." / "GT-..."
  if (/^(G|GT|GTM)-[A-Z0-9]+$/.test(ga4Id) && !isLocal) {
    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
    document.head.appendChild(gaScript);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    if (ga4Id.indexOf("G-") === 0) window.gtag("config", ga4Id);
  }

  // Qué tipo de clic es (se calcula al momento del clic, con el enlace ya armado)
  function classifyClick(link) {
    const href = link.href || "";
    const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
    if (link.id === "btnBuyDirect" || link.hasAttribute("data-buy-direct") || link.id === "whatsappFloat" && page === "libro") {
      return { name: "pedir_libro_directo", detail: /wa\.me|whatsapp\.com/i.test(href) ? "whatsapp" : "pago_en_linea" };
    }
    if (/wa\.me|whatsapp\.com/i.test(href)) return { name: "clic_whatsapp", detail: page };
    if (/calendar\.app\.google|calendar\.google\.com/i.test(href)) return { name: "agendar_sesion", detail: page };
    if (/planetadelibros/i.test(href)) return { name: "comprar_libro_libreria", detail: "planeta" };
    const store = Object.entries((cfg.links && cfg.links.bookstores) || {}).find(([, url]) => url && href.indexOf(url) === 0);
    if (store) return { name: "comprar_libro_libreria", detail: store[0] };
    if (/youtube\.com|tiktok\.com|instagram\.com|facebook\.com|linkedin\.com/i.test(href)) {
      return { name: "clic_red_social", detail: new URL(href).hostname.replace("www.", "") };
    }
    if (/skool\.com/i.test(href)) return { name: "clic_comunidad", detail: page };
    return null;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link || typeof window.gtag !== "function") return;
    const info = classifyClick(link);
    if (info) {
      window.gtag("event", info.name, { detalle: info.detail, pagina: location.pathname, link_url: link.href.split("?")[0] });
    }
  }, true);

  // 1. Año actual y eslogan desde config.js
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const sloganEl = document.getElementById("brandSlogan");
  if (sloganEl && cfg.brand && cfg.brand.slogan) {
    sloganEl.textContent = `“${cfg.brand.slogan}”`;
  }

  if (cfg.brand && cfg.brand.contactEmail) {
    document.querySelectorAll("[data-contact-email]").forEach((el) => {
      el.href = `mailto:${cfg.brand.contactEmail}`;
      el.textContent = cfg.brand.contactEmail;
    });
  }

  // 2. Cargar video centrado automáticamente si hay URL en config.js
  const vslFrame = document.getElementById("vslFrame");
  const vslPlaceholder = document.getElementById("vslPlaceholder");
  if (vslFrame && cfg.video) {
    if (cfg.video.embedUrl && cfg.video.embedUrl.trim() !== "") {
      vslFrame.innerHTML = `<iframe src="${cfg.video.embedUrl}" title="Video oficial El Perfilador" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else if (cfg.video.localMp4 && cfg.video.localMp4.trim() !== "") {
      vslFrame.innerHTML = `<video src="${cfg.video.localMp4}" controls playsinline preload="metadata"></video>`;
      const vid = vslFrame.querySelector("video");
      vid.addEventListener("loadedmetadata", () => {
        if (vid.videoHeight > vid.videoWidth) vslFrame.classList.add("is-vertical");
      });
    } else if (vslPlaceholder) {
      vslPlaceholder.addEventListener("click", () => {
        const target = document.getElementById("agendar");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  // 3. Google Calendar embebido, enlace directo oficial O Calendario Mensual Interactivo
  const gcalFrame = document.getElementById("googleCalendarFrame");
  const gcalDirectCard = document.getElementById("calendarDirectCard");
  const btnDirectGoogleCal = document.getElementById("btnDirectGoogleCal");
  const gcalFallback = document.getElementById("calendarFallback");

  if (gcalFrame && cfg.calendar && cfg.calendar.embedUrl && cfg.calendar.embedUrl.trim() !== "") {
    gcalFrame.src = cfg.calendar.embedUrl;
    gcalFrame.classList.add("loaded");
    if (gcalDirectCard) gcalDirectCard.style.display = "none";
    if (gcalFallback) gcalFallback.style.display = "none";
  } else if (gcalDirectCard && cfg.calendar && cfg.calendar.directBookingUrl && cfg.calendar.directBookingUrl.trim() !== "") {
    if (btnDirectGoogleCal) btnDirectGoogleCal.href = cfg.calendar.directBookingUrl;
    gcalDirectCard.style.display = "flex";
    if (gcalFallback) gcalFallback.style.display = "none";
  } else if (gcalFallback) {
    if (gcalDirectCard) gcalDirectCard.style.display = "none";
    gcalFallback.style.display = "";
    initInteractiveScheduler();
  }

  function initInteractiveScheduler() {
    const monthTitleEl = document.getElementById("calMonthTitle");
    const daysGridEl = document.getElementById("calDaysGrid");
    const prevBtn = document.getElementById("calPrevMonth");
    const nextBtn = document.getElementById("calNextMonth");
    const tzEl = document.getElementById("calTimezoneLabel");

    const slotsStep = document.getElementById("slotsStep");
    const detailsStep = document.getElementById("detailsStep");
    const confirmStep = document.getElementById("confirmStep");
    const selectedDateLabel = document.getElementById("selectedDateLabel");
    const slotsGrid = document.getElementById("slotsGrid");
    const chosenSummary = document.getElementById("chosenDateTimeSummary");
    const btnChangeSlot = document.getElementById("btnChangeSlot");
    const btnBookAnother = document.getElementById("btnBookAnother");
    const bookingForm = document.getElementById("bookingForm");

    if (!monthTitleEl || !daysGridEl || !slotsGrid) return;

    const disabledWeekdays = (cfg.calendar && cfg.calendar.disabledWeekdays) || [0];
    const availableSlots = (cfg.calendar && cfg.calendar.availableSlots) || [
      "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"
    ];
    const durationMin = (cfg.calendar && cfg.calendar.sessionDurationMinutes) || 30;

    // Mostrar zona horaria local del visitante
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tzEl && tz) tzEl.textContent = tz.replace(/_/g, " ");
    } catch (_) {}

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Preseleccionar el próximo día hábil disponible
    let selectedDate = new Date(today);
    selectedDate.setDate(selectedDate.getDate() + 1);
    while (disabledWeekdays.includes(selectedDate.getDay())) {
      selectedDate.setDate(selectedDate.getDate() + 1);
    }

    let viewYear = selectedDate.getFullYear();
    let viewMonth = selectedDate.getMonth();
    let selectedSlot = null;

    const monthFormatter = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric" });
    const fullDateFormatter = new Intl.DateTimeFormat("es-CO", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
    const shortDateFormatter = new Intl.DateTimeFormat("es-CO", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });

    function formatSlot12h(hhmm) {
      const [hStr, mStr] = hhmm.split(":");
      const h = parseInt(hStr, 10);
      const period = h >= 12 ? "p. m." : "a. m.";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${h12}:${mStr} ${period}`;
    }

    function toGCalDateUTC(dateObj) {
      return dateObj.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    }

    function isSameDay(a, b) {
      return (
        a &&
        b &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
      );
    }

    function showStep(step) {
      if (slotsStep) slotsStep.style.display = step === "slots" ? "block" : "none";
      if (detailsStep) detailsStep.style.display = step === "details" ? "block" : "none";
      if (confirmStep) confirmStep.style.display = step === "confirm" ? "grid" : "none";
    }

    function renderCalendar() {
      const viewDate = new Date(viewYear, viewMonth, 1);
      monthTitleEl.textContent = monthFormatter.format(viewDate);

      // Deshabilitar mes anterior si ya estamos en el mes actual
      const isCurrentMonth =
        viewYear === today.getFullYear() && viewMonth === today.getMonth();
      if (prevBtn) prevBtn.disabled = isCurrentMonth;

      // Primer día del mes (ajustado para iniciar en Lunes = 0 ... Domingo = 6)
      const firstWeekday = (viewDate.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      daysGridEl.innerHTML = "";

      for (let i = 0; i < firstWeekday; i++) {
        const emptyCell = document.createElement("span");
        emptyCell.className = "cal-day empty";
        daysGridEl.appendChild(emptyCell);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = String(day);
        btn.className = "cal-day";

        const isPast = cellDate < today;
        const isDisabledDay = isPast || disabledWeekdays.includes(cellDate.getDay());

        if (isSameDay(cellDate, today)) btn.classList.add("today");

        if (isDisabledDay) {
          btn.classList.add("disabled");
          btn.disabled = true;
        } else {
          btn.classList.add("available");
          if (isSameDay(cellDate, selectedDate)) {
            btn.classList.add("selected");
          }
          btn.addEventListener("click", () => {
            selectedDate = cellDate;
            selectedSlot = null;
            renderCalendar();
            renderSlots();
            showStep("slots");
          });
        }

        daysGridEl.appendChild(btn);
      }
    }

    function renderSlots() {
      selectedDateLabel.textContent = fullDateFormatter.format(selectedDate);
      slotsGrid.innerHTML = "";

      availableSlots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-btn";
        if (slot === selectedSlot) btn.classList.add("selected");
        btn.textContent = formatSlot12h(slot);

        btn.addEventListener("click", () => {
          selectedSlot = slot;
          if (chosenSummary) {
            chosenSummary.textContent = `${shortDateFormatter.format(selectedDate)} · ${formatSlot12h(slot)}`;
          }
          renderSlots();
          showStep("details");
        });

        slotsGrid.appendChild(btn);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (viewMonth === 0) {
          viewMonth = 11;
          viewYear -= 1;
        } else {
          viewMonth -= 1;
        }
        renderCalendar();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (viewMonth === 11) {
          viewMonth = 0;
          viewYear += 1;
        } else {
          viewMonth += 1;
        }
        renderCalendar();
      });
    }

    if (btnChangeSlot) {
      btnChangeSlot.addEventListener("click", () => showStep("slots"));
    }

    if (btnBookAnother) {
      btnBookAnother.addEventListener("click", () => {
        selectedSlot = null;
        renderSlots();
        showStep("slots");
      });
    }

    if (bookingForm) {
      bookingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!selectedDate || !selectedSlot) return;

        if (cfg.calendar && cfg.calendar.directBookingUrl && cfg.calendar.directBookingUrl.trim() !== "") {
          window.open(cfg.calendar.directBookingUrl, "_blank", "noopener,noreferrer");
          return;
        }

        const name = document.getElementById("leadName").value.trim();
        const email = document.getElementById("leadEmail").value.trim();
        const specialty = document.getElementById("leadSpecialty").value;

        const [hStr, mStr] = selectedSlot.split(":");
        const start = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate(),
          parseInt(hStr, 10),
          parseInt(mStr, 10)
        );
        const end = new Date(start.getTime() + durationMin * 60000);

        const readableDate = fullDateFormatter.format(selectedDate);
        const readableTime = formatSlot12h(selectedSlot);

        const eventTitle = `Sesión Estratégica El Perfilador — ${name}`;
        const eventDetails = [
          `Participante: ${name}`,
          `Correo: ${email}`,
          `Especialidad de interés: ${specialty}`,
          `Sitio: elperfilador.com`
        ].join("\n");

        const gcalUrl =
          `https://calendar.google.com/calendar/render?action=TEMPLATE` +
          `&text=${encodeURIComponent(eventTitle)}` +
          `&dates=${toGCalDateUTC(start)}/${toGCalDateUTC(end)}` +
          `&details=${encodeURIComponent(eventDetails)}`;

        const waMsg = [
          "Hola Julián, acabo de agendar mi Sesión Estratégica de El Perfilador:",
          `• Fecha: ${readableDate}`,
          `• Hora: ${readableTime}`,
          `• Nombre: ${name}`,
          `• Correo: ${email}`,
          `• Especialidad de interés: ${specialty}`
        ].join("\n");

        const confirmText = document.getElementById("confirmSummaryText");
        const btnAddGoogleCal = document.getElementById("btnAddGoogleCal");
        const btnSendBookingWa = document.getElementById("btnSendBookingWa");

        if (confirmText) {
          confirmText.textContent = "";
          const strongDate = document.createElement("strong");
          strongDate.textContent = readableDate;
          const strongTime = document.createElement("strong");
          strongTime.textContent = readableTime;
          confirmText.append(
            strongDate,
            " a las ",
            strongTime,
            document.createElement("br"),
            `Especialidad: ${specialty}`
          );
        }
        if (btnAddGoogleCal) btnAddGoogleCal.href = gcalUrl;
        if (btnSendBookingWa) btnSendBookingWa.href = buildWhatsAppUrl(waMsg);

        showStep("confirm");
      });
    }

    renderCalendar();
    renderSlots();
    showStep("slots");
  }

  // 4. Auto-carga de portada real y retrato real desde /assets/
  function tryLoadRealImage(imgId, src) {
    const img = document.getElementById(imgId);
    if (!img || !src) return;
    const probe = new Image();
    probe.onload = () => {
      img.src = src;
      img.classList.add("loaded");
    };
    probe.src = src;
  }

  tryLoadRealImage("realBookCover", cfg.media.bookCover);
  tryLoadRealImage("realAuthorPortrait", cfg.media.authorPortrait);

  // 5. Enlaces externos: librerías, redes y comunidad
  document.querySelectorAll("[data-bookstore]").forEach((link) => {
    const store = link.getAttribute("data-bookstore");
    if (cfg.links.bookstores && cfg.links.bookstores[store]) {
      link.href = cfg.links.bookstores[store];
    }
  });

  document.querySelectorAll("[data-social]").forEach((link) => {
    const network = link.getAttribute("data-social");
    if (cfg.links.social && cfg.links.social[network]) {
      link.href = cfg.links.social[network];
    }
  });

  const btnCommunity = document.getElementById("btnCommunityAccess");
  if (btnCommunity && cfg.links.skoolCommunity && cfg.links.skoolCommunity.trim() !== "") {
    btnCommunity.href = cfg.links.skoolCommunity;
    btnCommunity.target = "_blank";
    btnCommunity.rel = "noopener noreferrer";
  }

  // 6. Botones del libro (pedido directo -> WhatsApp, compra editorial -> Grupo Planeta) y rescate WhatsApp
  const btnBuyDirect = document.getElementById("btnBuyDirect");
  const btnBuyEditorial = document.getElementById("btnBuyEditorial");
  const btnWhatsappRescue = document.getElementById("btnWhatsappRescue");
  const whatsappFloat = document.getElementById("whatsappFloat");

  // Si hay pago en línea configurado (formulario de envío -> Mercado Pago), el botón va allí; si no, a WhatsApp
  const bookCheckout = String((cfg.links && cfg.links.bookCheckout) || "").trim();
  const buyDirectUrl = /^https:\/\//.test(bookCheckout) ? bookCheckout : buildWhatsAppUrl(cfg.whatsapp.msgBuyBook);
  if (btnBuyDirect) {
    btnBuyDirect.href = buyDirectUrl;
  }
  document.querySelectorAll("[data-buy-direct]").forEach((link) => {
    link.href = buyDirectUrl;
  });

  if (btnBuyEditorial && cfg.links.editorialCheckout) {
    btnBuyEditorial.href = cfg.links.editorialCheckout;
  }

  if (btnWhatsappRescue) {
    btnWhatsappRescue.href = buildWhatsAppUrl(cfg.whatsapp.msgSchedule);
  }

  // Solo en libro.html (si existe #whatsappFloat para pedir libro directo)
  if (whatsappFloat) {
    whatsappFloat.href = buildWhatsAppUrl(cfg.whatsapp.msgBuyBook);
  }

  // 7. Navbar pegajosa + menú móvil
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 30);
  });

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("mobile-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("mobile-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 8. Carrusel deslizable de testimonios (index.html) + filtros (testimonios.html)
  const track = document.getElementById("testimonialsTrack");
  const prevTestimonial = document.getElementById("testimonioPrev");
  const nextTestimonial = document.getElementById("testimonioNext");

  if (track) {
    const scrollAmount = () => {
      const firstCard = track.querySelector(".quote-card");
      return firstCard ? firstCard.offsetWidth + 22 : 340;
    };

    if (prevTestimonial) {
      prevTestimonial.addEventListener("click", () => {
        track.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
      });
    }

    if (nextTestimonial) {
      nextTestimonial.addEventListener("click", () => {
        track.scrollBy({ left: scrollAmount(), behavior: "smooth" });
      });
    }
  }

  const filterBar = document.getElementById("testimonialFilters");
  const catalog = document.getElementById("testimonialsCatalog");
  if (filterBar && catalog) {
    const tabs = filterBar.querySelectorAll(".filter-tab");
    const cards = catalog.querySelectorAll(".quote-card, .case-card");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const chosen = tab.getAttribute("data-filter");
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        cards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          card.style.display = chosen === "all" || cat === chosen ? "flex" : "none";
        });
      });
    });
    // Abrir ya filtrado si llegan con #ventas, #manipulacion, #liderazgo o #criminologia
    const fromHash = decodeURIComponent(location.hash.slice(1));
    const hashTab = /^[a-z]+$/.test(fromHash) && filterBar.querySelector('.filter-tab[data-filter="' + fromHash + '"]');
    if (hashTab) hashTab.click();
  }

  // 8b. Niveles del libro: pestañas con avance automático (pausa al pasar el mouse o al elegir uno)
  const levels = document.getElementById("bookLevels");
  if (levels) {
    const tabs = Array.from(levels.querySelectorAll(".level-tab"));
    const panels = Array.from(levels.querySelectorAll(".level-panel"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const STEP = 7000;
    let current = 0;
    let timer = null;
    let userChose = false;
    levels.style.setProperty("--level-time", STEP / 1000 + "s");
    levels.classList.add("levels-ready");

    const show = (i) => {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        const on = k === current;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        // reinicia la barra de progreso
        const bar = t.querySelector(".level-progress");
        if (on && bar) { bar.style.display = "none"; void bar.offsetWidth; bar.style.display = ""; }
      });
      panels.forEach((p, k) => p.classList.toggle("active", k === current));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => {
      if (reduce || userChose || timer) return;
      timer = setInterval(() => show(current + 1), STEP);
    };

    tabs.forEach((t, k) => {
      t.addEventListener("click", () => { userChose = true; stop(); levels.classList.add("paused"); show(k); });
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          userChose = true; stop(); levels.classList.add("paused");
          show(current + (e.key === "ArrowRight" ? 1 : -1));
          tabs[current].focus();
        }
      });
    });
    levels.addEventListener("mouseenter", () => { stop(); levels.classList.add("paused"); });
    levels.addEventListener("mouseleave", () => { if (!userChose) { levels.classList.remove("paused"); start(); } });

    levels.classList.add("paused");
    // Solo avanza cuando el bloque está a la vista
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !userChose && !reduce) { show(current); levels.classList.remove("paused"); start(); }
          else { stop(); levels.classList.add("paused"); }
        });
      }, { threshold: 0.4 }).observe(levels);
    } else {
      start();
    }
    show(0);
  }

  // 9. Acordeón FAQ
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const ans = item.querySelector(".faq-answer");
    if (!btn || !ans) return;

    btn.addEventListener("click", () => {
      const currentlyOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((openItem) => {
        openItem.classList.remove("open");
        const openBtn = openItem.querySelector(".faq-question");
        const openAns = openItem.querySelector(".faq-answer");
        if (openBtn) openBtn.setAttribute("aria-expanded", "false");
        if (openAns) openAns.style.maxHeight = null;
      });

      if (!currentlyOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        ans.style.maxHeight = ans.scrollHeight + "px";
      }
    });
  });

  // 9. Animación sutil al hacer scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // 12. Carrusel de retratos: avanza solo, se puede deslizar con el dedo o el mouse
  //     y SIEMPRE retoma el movimiento cuando la persona lo suelta.
  const marqueeWrap = document.querySelector(".portrait-marquee-wrap");
  const marqueeTrack = marqueeWrap && marqueeWrap.querySelector(".portrait-marquee-track");
  if (marqueeWrap && marqueeTrack) {
    marqueeWrap.classList.add("js-marquee");
    const SECONDS_PER_LOOP = 36;
    const RESUME_MS = 1200;
    let pos = 0, last = 0, holding = false, hovering = false, resumeAt = 0;
    const half = () => marqueeTrack.scrollWidth / 2;
    const wrapPos = () => {
      const h = half();
      if (h <= 0) return;
      if (pos >= h) pos -= h;
      if (pos < 0) pos += h;
    };
    const pauseBriefly = () => { resumeAt = performance.now() + RESUME_MS; };

    marqueeWrap.addEventListener("pointerdown", () => { holding = true; });
    window.addEventListener("pointerup", () => { if (holding) { holding = false; pauseBriefly(); } });
    window.addEventListener("pointercancel", () => { if (holding) { holding = false; pauseBriefly(); } });
    marqueeWrap.addEventListener("touchstart", () => { holding = true; }, { passive: true });
    marqueeWrap.addEventListener("touchend", () => { holding = false; pauseBriefly(); }, { passive: true });
    // Solo el mouse de PC pausa al pasar por encima; en celular un toque no lo deja quieto.
    marqueeWrap.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
    marqueeWrap.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hovering = false; pauseBriefly(); } });
    marqueeWrap.addEventListener("scroll", () => {
      // Si la posición no es la que puso el carrusel, la movió la persona:
      // seguimos desde donde lo dejó.
      if (Math.abs(marqueeWrap.scrollLeft - pos) <= 2) return;
      pos = marqueeWrap.scrollLeft;
      pauseBriefly();
      const h = half();
      if (h > 0 && (pos >= h || pos <= 0)) { wrapPos(); marqueeWrap.scrollLeft = pos; }
    }, { passive: true });

    const step = (t) => {
      const dt = last ? Math.min(t - last, 100) : 0;
      last = t;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && !holding && !hovering && t >= resumeAt && !document.hidden) {
        pos += (half() / (SECONDS_PER_LOOP * 1000)) * dt;
        wrapPos();
        marqueeWrap.scrollLeft = pos;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 13. Ramas de especialidad: se ve lo esencial y el detalle se abre con un toque
  const specialtyCards = document.querySelectorAll(".specialty-card");
  specialtyCards.forEach((card, i) => {
    const title = card.querySelector("h3");
    if (!title) return;
    const body = document.createElement("div");
    body.className = "specialty-body";
    body.id = `ramaDetalle${i + 1}`;
    const inner = document.createElement("div");
    inner.className = "specialty-body-inner";
    body.appendChild(inner);
    while (title.nextElementSibling) inner.appendChild(title.nextElementSibling);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "specialty-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", body.id);
    toggle.innerHTML = '<span class="specialty-toggle-text">Ver de qué se trata</span><span class="specialty-toggle-icon" aria-hidden="true">+</span>';
    title.after(toggle, body);
    card.classList.add("is-collapsible");
  });
  const setOpen = (card, open) => {
    card.classList.toggle("is-open", open);
    const btn = card.querySelector(".specialty-toggle");
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".specialty-toggle-text").textContent = open ? "Ocultar" : "Ver de qué se trata";
  };
  specialtyCards.forEach((card) => {
    if (!card.classList.contains("is-collapsible")) return;
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return; // los enlaces "Ver sus casos" funcionan normal
      if (e.target.closest(".specialty-body") && !e.target.closest(".specialty-toggle")) return;
      const willOpen = !card.classList.contains("is-open");
      specialtyCards.forEach((c) => c !== card && c.classList.contains("is-open") && setOpen(c, false));
      setOpen(card, willOpen);
    });
  });

  // 14. Celular: menos texto de entrada. CLAVE se lee letra por letra y
  //     "Te acompaña" abre cada beneficio al tocarlo. En PC todo se ve completo.
  const claveTable = document.querySelector(".clave-table");
  if (claveTable) {
    const rows = [...claveTable.querySelectorAll(".clave-row")];
    const detail = document.createElement("div");
    detail.className = "clave-detail";
    detail.setAttribute("aria-live", "polite");
    claveTable.after(detail);
    const hint = document.createElement("p");
    hint.className = "clave-hint";
    hint.textContent = "Toca cada letra";
    detail.after(hint);
    const pick = (row) => {
      rows.forEach((r) => {
        r.classList.toggle("is-active", r === row);
        r.setAttribute("aria-pressed", String(r === row));
      });
      const name = row.querySelector("strong").textContent;
      const what = row.querySelector("span").textContent;
      detail.innerHTML = `<b>${row.querySelector("b").textContent}</b><div><strong>${name}</strong><span>${what}</span></div>`;
    };
    rows.forEach((row) => {
      row.setAttribute("tabindex", "0");
      row.addEventListener("click", () => pick(row));
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(row); }
      });
    });
    pick(rows[0]);
  }

  document.querySelectorAll(".include-item").forEach((item) => {
    item.setAttribute("tabindex", "0");
    item.setAttribute("aria-expanded", "false");
    const toggleItem = () => {
      const open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      item.setAttribute("aria-expanded", String(open));
    };
    item.addEventListener("click", toggleItem);
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleItem(); }
    });
  });
})();
