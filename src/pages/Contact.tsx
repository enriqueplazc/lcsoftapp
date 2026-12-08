// src/pages/Contact.tsx: página de contacto con el diseño claro de la portada (dic-2026).
// Mantiene el envío por la Edge Function send-contact con reCAPTCHA v3 (acción submit_contact).
import { useEffect, useMemo, useState } from "react";
import { useSeo } from "../hooks/use-seo";
import { SITE, whatsappLink } from "../content/site";
import { Nav, Footer, Arrow, useKitScripts } from "./Home";

declare global {
  interface Window {
    grecaptcha: any;
  }
}

const TOPICS = [
  { id: "demostracion", label: "Demo de TDIPLAN", d: "M4 5h16v11H4zM9 20h6M12 16v4" },
  { id: "informacion", label: "Productos y servicios", d: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" },
  { id: "cotizacion", label: "Software a medida", d: "M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" },
  { id: "soporte", label: "Soporte técnico", d: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z" },
  { id: "otro", label: "Otro", d: "M5 12h.01M12 12h.01M19 12h.01" },
];

const Ic = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const Tick = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** ¿Estamos en horario de atención ahora mismo? (hora de Lima) */
function useOpenNow() {
  return useMemo(() => {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" }));
    const day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    if (day >= 1 && day <= 5) return h >= 9 && h < 18;
    if (day === 6) return h >= 9 && h < 11;
    return false;
  }, []);
}

const EMPTY = { tipo: "", nombre: "", email: "", telefono: "", empresa: "", mensaje: "" };
type Field = keyof typeof EMPTY;

export function Contacto() {
  useSeo("Contacto", "Contáctanos para una demo de TDIPLAN, outsourcing de planillas o desarrollo de software a medida.", "/contact");
  useKitScripts();
  const openNow = useOpenNow();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${import.meta.env.VITE_RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.defer = true;
    script.onload = () => setRecaptchaLoaded(true);
    document.head.appendChild(script);
    return () => {
      if (document.head.contains(script)) document.head.removeChild(script);
    };
  }, []);

  const valid: Record<Field, boolean> = {
    tipo: !!form.tipo,
    nombre: form.nombre.trim().length >= 3,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()),
    telefono: form.telefono.replace(/\D/g, "").length >= 9,
    empresa: form.empresa.trim().length >= 2,
    mensaje: form.mensaje.trim().length >= 10,
  };
  const progress = [valid.tipo, valid.nombre && valid.email, valid.mensaje];

  function set(field: Field, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid.tipo) return setError("Elige el tipo de consulta.");
    if (!valid.email) return setError("Revisa tu correo: parece incompleto.");
    if (!recaptchaLoaded) return setError("El sistema de seguridad aún está cargando. Espera un momento.");
    setSending(true);
    setError(null);
    try {
      const token = await window.grecaptcha.execute(import.meta.env.VITE_RECAPTCHA_SITE_KEY, { action: "submit_contact" });
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ ...form, captchaToken: token }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error al enviar el mensaje");
      setSent(true);
      setForm(EMPTY);
    } catch (err: any) {
      console.error("Error enviando formulario:", err);
      setError(err.message || "No se pudo enviar el mensaje. Intenta de nuevo o escríbenos por WhatsApp.");
    } finally {
      setSending(false);
    }
  }

  const field = (id: Field, label: string, opts: { type?: string; auto?: string; full?: boolean; area?: boolean; required?: boolean } = {}) => (
    <div className={`lc-field${opts.full ? " full" : ""}${form[id] && valid[id] ? " is-ok" : ""}`}>
      {opts.area ? (
        <textarea id={`c-${id}`} value={form[id]} onChange={(e) => set(id, e.target.value)} required={opts.required} placeholder=" " maxLength={1200} />
      ) : (
        <input id={`c-${id}`} type={opts.type || "text"} autoComplete={opts.auto} value={form[id]} onChange={(e) => set(id, e.target.value)} required={opts.required} placeholder=" " />
      )}
      <label htmlFor={`c-${id}`}>{label}{opts.required ? "" : " (opcional)"}</label>
      {opts.area ? <span className="lc-count">{form[id].length}/1200</span> : <span className="lc-field__ok"><Tick /></span>}
    </div>
  );

  return (
    <>
      <Nav hasBlog={false} base="/" />
      <main id="top">
        <section className="section lc-contact" aria-labelledby="contact-h">
          <div className="wrap">
            <div className="lc-contact__head">
              <span className={`lc-live${openNow ? "" : " is-off"}`}><i />{openNow ? "Estamos atendiendo ahora" : "Fuera de horario: te respondemos el siguiente día hábil"}</span>
              <h1 id="contact-h">Conversemos sobre tu planilla o tu proyecto</h1>
              <p>Pide una demo de TDIPLAN, consulta por el outsourcing de planillas o cuéntanos qué software necesitas.</p>
            </div>

            <div className="lc-contact__grid">
              <aside className="lc-ways">
                <a className="lc-way lc-way--wa" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                  <span className="lc-way__ic"><Ic d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z" /></span>
                  <span><b>Escríbenos por WhatsApp</b><small>La forma más rápida de hablar con un asesor</small></span>
                  <span className="lc-way__go"><Arrow /></span>
                </a>
                <a className="lc-way" href={`tel:${SITE.phoneE164}`}>
                  <span className="lc-way__ic"><Ic d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></span>
                  <span><b>Llámanos</b><small>{SITE.phoneDisplay}</small></span>
                  <span className="lc-way__go"><Arrow /></span>
                </a>
                <a className="lc-way" href={`mailto:${SITE.salesEmail}`}>
                  <span className="lc-way__ic"><Ic d="M4 6h16v12H4zM4 7l8 6 8-6" /></span>
                  <span><b>Correo de ventas</b><small>{SITE.salesEmail}</small></span>
                  <span className="lc-way__go"><Arrow /></span>
                </a>
                <div className="lc-hours">
                  <h2>Horario de atención</h2>
                  <div><span>Lunes a viernes</span><span>9:00 a. m. – 6:00 p. m.</span></div>
                  <div><span>Sábados</span><span>9:00 a. m. – 11:00 a. m.</span></div>
                </div>
              </aside>

              <div className="lc-form" aria-live="polite">
                {sent ? (
                  <div className="lc-done">
                    <svg viewBox="0 0 72 72" fill="none" stroke="#2fb36b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="36" cy="36" r="30" />
                      <path d="M24 37l8 8 16-17" />
                    </svg>
                    <h3>¡Mensaje enviado!</h3>
                    <p>Gracias por escribirnos. Te respondemos pronto por correo o WhatsApp.</p>
                    <button className="btn btn--secondary" type="button" onClick={() => setSent(false)}>Enviar otro mensaje</button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <h2>Envíanos un mensaje</h2>
                    <p>Tres pasos y listo. Te respondemos lo antes posible.</p>
                    <div className="lc-steps" aria-hidden="true">
                      {progress.map((ok, i) => <i key={i} className={ok ? "is-done" : ""} />)}
                    </div>
                    {error && <div className="lc-error" role="alert">{error}</div>}

                    <fieldset className="lc-fieldset">
                      <legend className="lc-legend">1. ¿Sobre qué quieres hablar?</legend>
                      <div className="lc-topics">
                        {TOPICS.map((t) => (
                          <label className="lc-topic" key={t.id}>
                            <input type="radio" name="tipo" value={t.id} checked={form.tipo === t.id} onChange={() => set("tipo", t.id)} />
                            <span><Ic d={t.d} />{t.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="lc-fieldset">
                      <legend className="lc-legend">2. Tus datos</legend>
                      <div className="lc-fields">
                        {field("nombre", "Nombre completo", { auto: "name", required: true })}
                        {field("empresa", "Empresa", { auto: "organization" })}
                        {field("email", "Correo", { type: "email", auto: "email", required: true })}
                        {field("telefono", "Teléfono", { type: "tel", auto: "tel" })}
                      </div>
                    </fieldset>

                    <fieldset className="lc-fieldset">
                      <legend className="lc-legend">3. Tu mensaje</legend>
                      <div className="lc-fields">
                        {field("mensaje", "Cuéntanos qué necesitas", { area: true, full: true, required: true })}
                      </div>
                    </fieldset>

                    <button type="submit" className="btn btn--primary lc-submit" disabled={sending}>
                      {sending ? (<><span className="lc-spin" />Enviando…</>) : (<>Enviar mensaje<Arrow /></>)}
                    </button>
                    <p className="lc-legal">
                      Tus datos solo se usan para responder tu consulta. Protegido por reCAPTCHA ·{" "}
                      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacidad</a> y{" "}
                      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Términos</a>
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer hasBlog={false} base="/" />
    </>
  );
}
