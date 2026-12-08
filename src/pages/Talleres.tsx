// src/pages/Talleres.tsx: "Talleres intensivos LCSoft" con el diseño de la web (dic-2026).
// Textos del micrositio que entregó Enrique. Sin precios ni fechas: todo se consulta por WhatsApp.
import { useEffect } from "react";
import { whatsappLink } from "../content/site";
import { Arrow } from "./Home";

const EQUIPO = whatsappLink("Hola LCSoft, quisiera información sobre sus cursos y talleres.");

const TALLERES = [
  {
    id: "bandas", img: "/talleres/bandas.webp", tag: "Compensaciones", time: "4 horas", tool: "Google Sheets",
    name: "Fuera de Banda", short: "Simulador salarial",
    line: "Detecta salarios fuera de rango y calcula cuánto costaría corregirlos.",
    take: "Simulador editable con dos escenarios de ajuste.",
    plan: "Cruza una nómina de ejemplo con bandas existentes, identifica excepciones y verifica el costo por área. Requiere navegador y cuenta de Google.",
  },
  {
    id: "cierre", img: "/talleres/cierre.webp", tag: "Datos y automatización", time: "4 h 30 min", tool: "Power BI Desktop",
    name: "Cierre en un Clic", short: "Reporte de cierre mensual",
    line: "Construye un reporte en Power BI que incorpora otro mes y verifica sus totales.",
    take: "Un PBIX reutilizable y una guía de conciliación.",
    plan: "Combina archivos con Power Query, crea tres medidas y prueba Actualizar con un mes nuevo. Requiere Windows y Power BI Desktop gratuito.",
  },
  {
    id: "solicitudes", img: "/talleres/solicitudes.webp", tag: "Automatización operativa", time: "5 horas", tool: "Google Sheets + Apps Script",
    name: "Excel con Salida", short: "App de solicitudes",
    line: "Convierte una hoja de solicitudes en una app privada que registra y sigue estados.",
    take: "Un prototipo para un usuario y su código editable.",
    plan: "En dos sesiones creas un formulario, cambias un estado y compruebas que se guarda al recargar. Requiere una cuenta Google con Apps Script habilitado.",
  },
];


/* ---------- maquetas con datos de ejemplo de lo que se construye en cada taller ---------- */
function MockBandas() {
  const rows: [string, string, number, number, number][] = [
    ["Operaciones", "S/ 2,450", 2200, 3000, 2450],
    ["Ventas", "S/ 3,900", 2600, 3600, 3900],
    ["Finanzas", "S/ 4,100", 3800, 5200, 4100],
    ["Logística", "S/ 1,950", 2100, 2900, 1950],
    ["Sistemas", "S/ 5,600", 4200, 6200, 5600],
  ];
  const min = 1800, max = 6600, pct = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="lc-win lc-tl-mock" aria-hidden="true">
      <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><b>Simulador salarial</b><span className="sp" />Bandas 2026</div>
      <div className="lc-tl-bands">
        {rows.map(([area, sueldo, lo, hi, v]) => {
          const out = v < lo || v > hi;
          return (
            <div className="lc-tl-band" key={area}>
              <span className="lc-tl-band__area">{area}</span>
              <span className="lc-tl-band__track">
                <i className="lc-tl-band__range" style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }} />
                <i className={`lc-tl-band__dot${out ? " is-out" : ""}`} style={{ left: `${pct(v)}%` }} />
              </span>
              <span className={`lc-chip${out ? " lc-chip--warn" : " lc-chip--ok"}`}>{out ? "Fuera" : sueldo}</span>
            </div>
          );
        })}
      </div>
      <div className="lc-tl-mock__foot">
        <span>Escenario A: subir al mínimo</span><b className="lc-num">S/ 150 / mes</b>
      </div>
    </div>
  );
}

function MockCierre() {
  const bars = [62, 66, 64, 70, 72, 69, 75, 78, 74, 80, 83, 88];
  return (
    <div className="lc-win lc-tl-mock" aria-hidden="true">
      <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><b>Cierre mensual.pbix</b><span className="sp" /><span className="lc-chip lc-chip--ok">Actualizado</span></div>
      <div className="lc-tl-bi">
        <dl className="lc-tl-bi__kpis">
          <div><dt>Planilla dic.</dt><dd>S/ 412,580</dd></div>
          <div><dt>Vs. nov.</dt><dd className="up">+3.4%</dd></div>
          <div><dt>Personas</dt><dd>322</dd></div>
        </dl>
        <div className="lc-tl-bi__chart">
          {bars.map((h, i) => <i key={i} style={{ height: `${h}%`, ["--d" as any]: i * 60 }} className={i === bars.length - 1 ? "is-new" : ""} />)}
        </div>
        <div className="lc-tl-mock__foot"><span>Totales conciliados con contabilidad</span><b className="lc-num">0.00 dif.</b></div>
      </div>
    </div>
  );
}

function MockSolicitudes() {
  const rows: [string, string, string, string][] = [
    ["SOL-0142", "Compra de EPP", "Aprobada", "ok"],
    ["SOL-0143", "Vacaciones · R. Quispe", "En revisión", ""],
    ["SOL-0144", "Laptop nueva", "Pendiente", "warn"],
    ["SOL-0145", "Viáticos obra Ate", "Aprobada", "ok"],
  ];
  return (
    <div className="lc-win lc-tl-mock" aria-hidden="true">
      <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><b>App de solicitudes</b><span className="sp" />4 abiertas</div>
      <div className="lc-tl-req">
        <div className="lc-tl-req__new"><span>+ Nueva solicitud</span><span className="lc-tl-req__btn">Registrar</span></div>
        {rows.map(([code, what, st, tone]) => (
          <div className="lc-tl-req__row" key={code}>
            <span className="lc-num">{code}</span><b>{what}</b>
            <span className={`lc-chip${tone ? ` lc-chip--${tone}` : ""}`}>{st}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const MOCKS: Record<string, () => JSX.Element> = { bandas: MockBandas, cierre: MockCierre, solicitudes: MockSolicitudes };

/** Sección de talleres dentro de la página principal (/#talleres). */
export function TalleresSection() {
  return (
    <section className="section lc-white" id="talleres" aria-labelledby="talleres-h">
      <div className="wrap">
        <div className="grid lc-tl-head">
          <h2 id="talleres-h" data-eyebrow="Talleres" className="span-5">Resuelve hoy lo que tu equipo necesita mañana</h2>
          <div className="span-6 start-7">
            <p className="muted">Talleres virtuales en vivo: construye un simulador salarial, un reporte mensual o una app de solicitudes. En cada taller sales con un archivo o proyecto que puedes volver a usar.</p>
            <ul className="lc-tl-facts lc-tl-facts--inline">
              <li>Virtual en vivo</li><li>90% práctica</li><li>Desde cero</li><li>Grabación y materiales</li>
            </ul>
          </div>
        </div>
        <div className="grid lc-tl-grid">
          {TALLERES.map((t) => (
            <article className="card card--open span-4 lc-tl-card" id={t.id} key={t.id}>
              <div className="lc-tl-card__art">{(() => { const M = MOCKS[t.id]; return <M />; })()}</div>
              <p className="lc-tl-card__tag">{t.tag} · {t.time}</p>
              <h3>{t.name}</h3>
              <p>{t.line}</p>
              <div className="lc-tl-card__take"><b>Te llevas</b>{t.take}</div>
              <details className="lc-tl-card__plan"><summary>Temario y requisitos</summary><p>{t.plan}</p></details>
            </article>
          ))}
        </div>
        <div className="lc-tl-team lc-tl-team--home">
          <div>
            <h3>Pregunta por cualquiera de nuestros cursos</h3>
            <p>Te contamos fechas, temario y modalidad por WhatsApp. También armamos sesiones privadas para el equipo de tu empresa.</p>
          </div>
          <a className="btn btn--primary btn--xl" href={EQUIPO} target="_blank" rel="noopener">Preguntar por WhatsApp<Arrow /></a>
        </div>
      </div>
    </section>
  );
}

/** La antigua página /talleres lleva a la sección de la portada. */
export function Talleres() {
  useEffect(() => { window.location.replace("/#talleres"); }, []);
  return null;
}
