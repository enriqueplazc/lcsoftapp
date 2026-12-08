// src/sections/Home/Clients.tsx - Carrusel continuo "Empresas que confían" + modal con protección
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { getActiveClients, type Client } from "../../api/clients";

// Declaración global para reCAPTCHA
declare global {
  interface Window {
    grecaptcha: any;
  }
}

// Vista ofuscada del contacto, a partir de las pistas que calcula la BD
// (el contacto completo nunca llega al navegador sin pasar reCAPTCHA)
function obfuscatePhone(hint: string | null | undefined): string {
  return hint ? `${hint} *** ***` : "*** *** ***";
}

function obfuscateEmail(tld: string | null | undefined): string {
  return `***@***.${tld || "***"}`;
}

const DEFAULT_GRADIENT = "from-[#101322] to-[#5DADC6]";

/**
 * Convierte "from-[#06b6d4] to-[#0ea5e9]" en un degradado CSS real.
 * No dependemos de las clases de Tailwind porque los colores vienen de la BD
 * y Tailwind solo genera las clases que aparecen escritas en el código
 * (por eso algunas tarjetas se quedaban sin franja de color).
 */
function gradientCss(cls: string | null | undefined, angle = 90): string {
  const colors = (cls || DEFAULT_GRADIENT).match(/#[0-9a-fA-F]{3,8}/g) ?? [];
  const [from, to] = colors.length >= 2 ? colors : ["#101322", "#5DADC6"];
  return `linear-gradient(${angle}deg, ${from}, ${to})`;
}

/**
 * Logo del cliente. Si no hay logo o la imagen no carga (URL rota del Supabase
 * antiguo, archivo que no existe...), muestra las iniciales con el degradado del cliente.
 */
function ClientLogo({
  client,
  className = "",
  initialsClass = "text-4xl",
}: {
  client: Client;
  className?: string;
  initialsClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [client.logo_url]);

  if (!client.logo_url || failed) {
    return (
      <span className={initialsClass}>{client.name}</span>
    );
  }

  return (
    <img
      src={client.logo_url}
      alt={client.name}
      className={className}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}


/**
 * Carrusel 3D en anillo: los logos giran en un cilindro. Se puede arrastrar (con inercia),
 * se frena al pasar el ratón y un clic sin arrastre abre el modal del cliente.
 * Los logos de frente se ven a color; los de los lados, más pequeños y en gris.
 */
function ClientRing({ list, onOpen }: { list: Client[]; onOpen: (id: number) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [radius, setRadius] = useState(640);
  const n = list.length;
  const step = 360 / n;

  // radio según el ancho de la tarjeta (CSS --card-w) para que no se monten
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const w = parseFloat(getComputedStyle(el).getPropertyValue("--card-w")) || 200;
      const gap = w * 0.14;
      setRadius(Math.round((n * (w + gap)) / (2 * Math.PI)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [n]);

  useEffect(() => {
    const el = stage.current, tr = track.current;
    if (!el || !tr) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(tr.children) as HTMLElement[];
    let angle = 0, vel = 0, auto = reduce ? 0 : -0.09, hover = false, visible = true;
    let drag: { x: number; a: number; t: number; moved: boolean } | null = null;
    let lastX = 0, lastT = 0, raf = 0;

    const paint = () => {
      tr.style.transform = `translateZ(${-radius}px) rotateX(-6deg) rotateY(${angle}deg)`;
      cards.forEach((c, i) => {
        const a = ((((i * step + angle) % 360) + 540) % 360) - 180; // -180..180, 0 = de frente
        const f = Math.max(0, Math.cos((a * Math.PI) / 180)); // 1 de frente, 0 de lado
        c.style.setProperty("--f", f.toFixed(3));
        c.classList.toggle("is-front", Math.abs(a) < step / 2);
      });
    };
    const tick = () => {
      if (visible) {
        if (!drag) {
          const target = hover ? auto * 0.15 : auto;
          vel += (target - vel) * 0.04;
          angle += vel;
        }
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, a: angle, t: performance.now(), moved: false };
      lastX = e.clientX; lastT = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6 && !drag.moved) { drag.moved = true; el.setPointerCapture(e.pointerId); el.classList.add("is-drag"); }
      if (drag.moved) {
        angle = drag.a + dx * 0.18;
        const now = performance.now();
        vel = ((e.clientX - lastX) * 0.18) / Math.max(1, (now - lastT) / 16.7);
        lastX = e.clientX; lastT = now;
      }
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      el.classList.remove("is-drag");
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (!moved) {
        const card = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
        if (card) onOpen(Number(card.dataset.id));
      }
    };
    const enter = () => (hover = true), leave = () => (hover = false);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
    };
  }, [radius, step, onOpen, n]);

  return (
    <div className="lc-ring-wrap">
      <div className="lc-ring" ref={stage} aria-label="Logos de nuestros clientes. Arrastra para girar.">
        <div className="lc-ring__track" ref={track}>
          {list.map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-id={c.id}
              className="lc-ring__card"
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(c.id))}
              aria-label={`Ver el proyecto de ${c.name}`}
            >
              <ClientLogo client={c} initialsClass="" />
            </button>
          ))}
        </div>
        <div className="lc-ring__floor" aria-hidden="true" />
      </div>
      <p className="lc-ring__note">Trabajamos con constructoras, consultoras y empresas de distintos rubros, en planillas y en software a medida. Estas son algunas de ellas.</p>
    </div>
  );
}

/** Logos locales (public/logos): se ven al instante y sirven de respaldo si Supabase no responde. */
const FALLBACK_CLIENTS: Client[] = [
  { id: -1, name: "China Geshouba Group", logo_url: "/logos/geshouba.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -2, name: "Sinohydro Corporation", logo_url: "/logos/sinohydro.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -3, name: "Consorcio Saneamiento Collique II", logo_url: "/logos/collique.png", sector: "Construcción Civil", blurb: "TDIPLAN v5.0 + Aplicación de Almacén de Obras TDIALM v5.0" },
  { id: -4, name: "Ferralia Perú SAC", logo_url: "/logos/ferralia.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -5, name: "Constructora Málaga Hnos.", logo_url: "/logos/malaga.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -6, name: "Ersindustries Perú SAC", logo_url: "/logos/ersindustries.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -7, name: "EOM Grupo", logo_url: "/logos/eom.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -8, name: "Aceros y Concretos S.A.C.", logo_url: "/logos/aceros-concretos.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -9, name: "EB Consorcio Gestor", logo_url: "/logos/eb-consorcio.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -10, name: "URCI Consultores S.L.", logo_url: "/logos/urci.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General TDIPLAN v5.0" },
  { id: -11, name: "Jagui Sac Contratistas", logo_url: "/logos/jagui.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -12, name: "Echeverría Izquierdo Montajes", logo_url: "/logos/echeverria.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Construcción Civil TDIPLAN v5.0" },
  { id: -13, name: "Consorcio Pissano SAC", logo_url: "/logos/pissano.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Construcción Civil TDIPLAN v5.0" },
  { id: -14, name: "BPS Asesores y Consultores", logo_url: "/logos/bps.png", sector: "Consultoría Contable", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -15, name: "Terramove SAC", logo_url: "/logos/terramove.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -16, name: "Enrique Matellini Vidal Ings.", logo_url: "/logos/matellini.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -17, name: "Avanza Tecnología y Serv SAC", logo_url: "/logos/avanza.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -18, name: "CORBUS Edificaciones SAC", logo_url: "/logos/corbus.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
  { id: -19, name: "Macontra Mineria y Construcción", logo_url: "/logos/macontra.png", sector: "Construcción Civil", blurb: "Aplicación de Planillas de Régimen General y Construcción Civil TDIPLAN v5.0" },
].map((c) => ({
  ...c, details: null, url: null, gradient_class: DEFAULT_GRADIENT, order_index: -c.id, is_active: true,
  contact_name: null, contact_position: null, contact_phone: null, contact_email: null, has_contact: false,
  created_at: "", updated_at: "",
}));

export const Clients = () => {
  const [openId, setOpenId] = useState<number | null>(null);
  const [clients, setClients] = useState<Client[]>([]);

  // Estado de verificación
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [revealedContact, setRevealedContact] = useState<any>(null);
  const [honeypot, setHoneypot] = useState("");
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);

  // Cargar reCAPTCHA
  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${import.meta.env.VITE_RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.defer = true;
    script.onload = () => setRecaptchaLoaded(true);
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    loadClients();
  }, []);

  // Cerrar el modal con la tecla Escape
  useEffect(() => {
    if (openId === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  async function loadClients() {
    try {
      const data = await getActiveClients();
      setClients(data);
    } catch (error) {
      console.error("Error cargando clientes:", error);
    } finally {
    }
  }

  // Mientras carga Supabase (o si falla) se muestran los logos locales
  const list = clients.length ? clients : FALLBACK_CLIENTS;

  // Función para revelar contacto con reCAPTCHA
  async function revealContact(clientId: number) {
    if (!recaptchaLoaded) {
      alert("Sistema de seguridad cargando...");
      return;
    }

    setVerifying(true);

    try {
      // Obtener token de reCAPTCHA
      const token = await window.grecaptcha.execute(
        import.meta.env.VITE_RECAPTCHA_SITE_KEY,
        { action: "reveal_contact" }
      );

      // Llamar a la Edge Function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reveal-contact`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            clientId,
            captchaToken: token,
            honeypot, // Campo trampa para bots
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al verificar");
      }

      // Guardar contacto revelado
      setRevealedContact(data.contact);
      setVerified(true);

    } catch (err: any) {
      console.error("Error revelando contacto:", err);
      alert(err.message || "Error al verificar. Intenta de nuevo.");
    } finally {
      setVerifying(false);
    }
  }

  // Reset al cerrar modal
  function closeModal() {
    setOpenId(null);
    setVerified(false);
    setRevealedContact(null);
    setHoneypot("");
  }

  return (
    <>
      <ClientRing list={list} onOpen={setOpenId} />
      {/* MODAL CON PROTECCIÓN */}
      {createPortal(
      <AnimatePresence>
        {openId !== null && (
          <motion.div
            key="clients-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[1000] flex justify-center items-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ y: 18, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 18, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
              role="dialog"
              aria-modal="true"
            >
              {(() => {
                const c = list.find((x) => x.id === openId);
                if (!c) return null;

                return (
                  <>
                    {/* Honeypot (campo invisible para bots) */}
                    <input
                      type="text"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      style={{ position: "absolute", left: "-9999px", opacity: 0 }}
                      tabIndex={-1}
                      autoComplete="off"
                    />

                    <div className="relative">
                      <div
                        className="h-40"
                        style={{ backgroundImage: gradientCss(c.gradient_class, 135) }}
                      />
                      
                      <div className="absolute -bottom-16 left-8">
                        <div className="w-40 h-40 rounded-2xl bg-white shadow-2xl flex items-center justify-center overflow-hidden ring-4 ring-white p-3">
                          <ClientLogo client={c} className="w-full h-full object-contain" initialsClass="text-5xl" />
                        </div>
                      </div>

                      <button
                        onClick={closeModal}
                        aria-label="Cerrar"
                        className="absolute right-4 top-4 p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm transition"
                      >
                        <XMarkIcon className="w-6 h-6 text-white" />
                      </button>
                    </div>

                    <div className="pt-24 px-8 pb-8">
                      <div className="mb-6">
                        <h3 className="text-3xl font-bold text-gray-900 mb-2">
                          {c.name}
                        </h3>
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-full">
                          {c.sector}
                        </span>
                      </div>

                      <div className="mb-8">
                        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                          Servicios Prestados
                        </h4>
                        <p className="text-gray-700 leading-relaxed">
                          {(c as any).details || c.blurb}
                        </p>
                      </div>

                      {/* INFORMACIÓN DE CONTACTO CON PROTECCIÓN */}
                      {c.has_contact && (
                        <div className="border-t pt-6">
                          <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
                            Información de Contacto
                          </h4>
                          
                          {!verified ? (
                            // Vista ofuscada
                            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                              {(c.contact_first_name || c.contact_position) && (
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm text-gray-500 mb-1">Contacto</p>
                                    <p className="font-semibold text-gray-900">{c.contact_first_name || "Contacto"}</p>
                                    {c.contact_position && (
                                      <p className="text-sm text-gray-600">{c.contact_position}</p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {c.contact_phone_hint && (
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm text-gray-500 mb-1">Teléfono</p>
                                    <p className="font-semibold text-gray-500">{obfuscatePhone(c.contact_phone_hint)}</p>
                                  </div>
                                </div>
                              )}

                              {c.contact_email_tld && (
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-sky-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm text-gray-500 mb-1">Email</p>
                                    <p className="font-semibold text-gray-500">{obfuscateEmail(c.contact_email_tld)}</p>
                                  </div>
                                </div>
                              )}

                              {/* Botón para revelar */}
                              <button
                                onClick={() => revealContact(c.id)}
                                disabled={verifying || !recaptchaLoaded}
                                className="w-full mt-4 py-3 px-6 bg-[#101322] text-white font-semibold rounded-lg hover:bg-[#23283d] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
                              >
                                {verifying ? (
                                  <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Verificando...
                                  </>
                                ) : !recaptchaLoaded ? (
                                  "Cargando..."
                                ) : (
                                  <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                    Ver contacto completo
                                  </>
                                )}
                              </button>

                              <p className="text-xs text-gray-500 text-center mt-2">
                                Protegido por reCAPTCHA para prevenir bots
                              </p>
                            </div>
                          ) : (
                            // Vista revelada
                            <div className="bg-green-50 rounded-xl p-6 space-y-4 border-2 border-green-200">
                              <div className="flex items-center gap-2 text-green-700 mb-4">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="font-semibold">Contacto verificado</span>
                              </div>

                              {revealedContact?.name && (
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500 mb-1">Contacto</p>
                                    <p className="font-semibold text-gray-900">{revealedContact.name}</p>
                                    {revealedContact.position && (
                                      <p className="text-sm text-gray-600">{revealedContact.position}</p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {revealedContact?.phone && (
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500 mb-1">Teléfono</p>
                                    <a 
                                      href={`tel:${revealedContact.phone}`}
                                      className="font-semibold text-gray-900 hover:text-blue-600 transition"
                                    >
                                      {revealedContact.phone}
                                    </a>
                                  </div>
                                </div>
                              )}

                              {revealedContact?.email && (
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-sky-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500 mb-1">Email</p>
                                    <a 
                                      href={`mailto:${revealedContact.email}`}
                                      className="font-semibold text-gray-900 hover:text-blue-600 transition break-all"
                                    >
                                      {revealedContact.email}
                                    </a>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {(c as any).url && (
                        <div className="mt-6">
                          <a
                            href={(c as any).url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition"
                          >
                            Visitar sitio web
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </a>
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body)}
    </>
  );
};