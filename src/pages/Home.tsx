// src/pages/Home.tsx: portada de lcsoft.pe (rediseño dic-2026 con la skill de diseño "taste").
// Usa el sistema de diseño en public/kit (system.css, motion, layout, diagramas) que index.html
// carga solo en la portada. Textos de contacto en src/content/site.ts.
import { useEffect, useState } from "react";
import { Clients } from "../sections/Home/Clients";
import { TalleresSection } from "./Talleres";
import { supabase } from "../lib/supabase";
import { SITE, whatsappLink } from "../content/site";

export const DEMO = whatsappLink("Hola, quisiera pedir una demo de TDIPLAN.");
export const ASESOR = whatsappLink("Hola, quisiera hablar con un asesor sobre sus servicios de planillas.");

/** Carga los scripts del sistema de diseño una sola vez, cuando la portada ya está en el DOM. */
export function useKitScripts() {
  useEffect(() => {
    const w = window as any;
    if (w.__lcKit) return;
    w.__lcKit = true;
    ["/kit/system.js", "/kit/motion/motion.js", "/kit/layout/layout.js", "/kit/diagrams/mount.js", "/kit/lc-anim.js"].forEach((src) => {
      const s = document.createElement("script");
      s.type = "module";
      s.src = src;
      document.body.appendChild(s);
    });
  }, []);
}

export const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);
const Check = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Chev = () => (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

type Article = { id: number; title: string; excerpt: string | null; main_image_url: string | null; published_date: string | null };

function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  useEffect(() => {
    supabase
      .from("articles")
      .select("id, title, excerpt, main_image_url, published_date")
      .eq("status", "published")
      .order("published_date", { ascending: false })
      .limit(3)
      .then(({ data }) => setArticles((data as Article[]) || []), () => setArticles([]));
  }, []);
  return articles;
}

/* ------------------------------------------------------------------ nav */
export function Nav({ base = "" }: { hasBlog?: boolean; base?: string }) {
  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Saltar al contenido</a>
        <a className="nav__logo" href={`${base}#top`} aria-label="LC Software & Consultoría, inicio">
          <img className="lc-logo" src="/logo-lc.png" alt="LC Software & Consultoría" width="150" height="46" />
        </a>
        <nav className="nav__links" aria-label="Principal">
          <div className="nav__item">
            <a className="nav__link" href={`${base}#tdiplan`}>Producto <Chev /></a>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-3">
                  <p className="t-label">TDIPLAN</p>
                  <a href={`${base}#tdiplan`}>Planilla y boletas<span>Obreros y empleados</span></a>
                  <a href={`${base}#funciones`}>Funciones<span>Del tareo a PLAME y AFP</span></a>
                  <a href={`${base}#integraciones`}>Integraciones<span>SAP, Business Central, Navision</span></a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Servicios</p>
                  <a href={`${base}#servicios`}>Outsourcing de planillas<span>Llevamos tu planilla</span></a>
                  <a href={`${base}#a-medida`}>Software a medida<span>Sistemas para tu operación</span></a>
                  <a href={`${base}#servicios`}>TDI Almacenes<span>Materiales por obra</span></a>
                </div>
                <a className="menu-card span-3 start-10" href={`${base}#servicios`}>
                  <div className="panel">
                    <div className="lc-piece lc-piece--narrow" style={{ top: 24 }}>
                      <div className="lc-win">
                        <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><b>TDI Almacenes</b></div>
                        <dl className="lc-tiles"><div><dt>Obras</dt><dd>3</dd></div><div><dt>Ítems</dt><dd>1,240</dd></div></dl>
                      </div>
                    </div>
                  </div>
                  <span className="t-card">TDI Almacenes</span>
                  <span className="t-small muted">Stock y kardex por obra</span>
                </a>
              </div>
            </div>
          </div>
          <div className="nav__item"><a className="nav__link" href={`${base}#servicios`}>Servicios</a></div>
          <div className="nav__item"><a className="nav__link" href={`${base}#clientes`}>Clientes</a></div>
          <div className="nav__item"><a className="nav__link" href={`${base}#talleres`}>Talleres</a></div>
          <div className="nav__item"><a className="nav__link" href="/contact">Contacto</a></div>
        </nav>
        <div className="nav__actions">
          <a className="btn btn--primary" href={DEMO} target="_blank" rel="noopener">Pedir una demo</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menú">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ hero */
function Hero() {
  return (
    <section className="hero hero--centred" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text">
          <div className="hero__c">
            <a className="pill" href="#integraciones"><span>Integrado con SAP, Business Central y Navision</span><span className="muted">Ver cómo</span></a>
            <h1 id="hero-h">Nóminas y almacenes para constructoras, mineras y más</h1>
            <p className="hero__lead">
              Soluciones para gestionar nóminas y almacenes, integradas con los ERP del mercado peruano (SAP, Business Central, Navision y otros) y con cualquier software contable que acepte asientos de sistemas externos. Y si tu operación necesita algo propio, <a className="link" href="#a-medida">desarrollamos software a medida</a>.
            </p>
            <div className="btn-row">
              <a className="btn btn--primary" href={DEMO} target="_blank" rel="noopener">Pedir una demo<Arrow /></a>
              <a className="btn btn--secondary" href="#tdiplan">Ver cómo funciona</a>
            </div>
          </div>
          <div className="hero__window" role="img" aria-label="TDIPLAN cerrando la planilla semanal de obreros: cálculo, boletas y archivos de PLAME y AFP">
            <div className="ly-piece" aria-hidden="true">
              <div className="lc-win">
                <div className="lc-win__bar">
                  <span className="lc-dots"><i /><i /><i /></span>
                  <span><b>TDIPLAN v5.0</b> · Cierre de planilla</span>
                  <span className="sp" />
                  <span className="lc-hide-sm">Semana 48 · 2026</span>
                </div>
                <div className="lc-close">
                  <div className="lc-close__list">
                    <div className="q">Buscar planilla</div>
                    <div className="t is-on"><b>Obreros · Semana 48</b><span>Construcción Civil · 236</span></div>
                    <div className="t"><b>Empleados · Noviembre</b><span>Régimen General · 86</span></div>
                    <div className="t"><b>Obreros · Semana 47</b><span>Cerrada · 231</span></div>
                    <div className="t"><b>Gratificación diciembre</b><span>Pendiente</span></div>
                  </div>
                  <div className="lc-close__run" data-ly-steps="900">
                    <div className="lc-close__title">Obreros, semana 48: 236 trabajadores</div>
                    <div className="lc-step" data-step><span className="lc-step__ic"><Check /></span>Tareo de 3 obras importado<span className="lc-chip lc-chip--ok">Listo</span></div>
                    <div className="lc-step" data-step><span className="lc-step__ic"><Check /></span>Planilla calculada: BUC, dominical, AFP, Conafovicer<span className="lc-chip lc-chip--ok">Listo</span></div>
                    <div className="lc-step" data-step><span className="lc-step__ic"><Check /></span>236 boletas de pago en PDF<span className="lc-chip lc-chip--ok">Listo</span></div>
                    <div className="lc-step" data-step><span className="lc-step__ic"><Check /></span>Archivos PLAME y AFPnet<span className="lc-chip">.rem .jor .snl</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ app frame */
const WORKERS: [string, string, string, "ok" | "warn" | ""][] = [
  ["Quispe Huamán, Rubén", "Operario · Obra Lima Norte", "Calculada", "ok"],
  ["Mamani Condori, Elsa", "Oficial · Obra Lima Norte", "Calculada", "ok"],
  ["Rojas Paredes, Víctor", "Peón · Obra Lima Norte", "Calculada", "ok"],
  ["Flores Ccahuana, Juan", "Operario · Obra Ate", "Revisar horas", "warn"],
  ["Huanca Ramos, Pedro", "Capataz · Obra Ate", "Calculada", "ok"],
  ["Chávez Lozano, Rosa", "Oficial · Obra Ate", "Calculada", "ok"],
  ["Gutiérrez Soto, Luis", "Peón · Obra Chorrillos", "Calculada", "ok"],
  ["Vargas Inga, Marco", "Operario · Obra Chorrillos", "Cesado 14/11", ""],
  ["Torres Yupanqui, Ana", "Oficial · Obra Chorrillos", "Calculada", "ok"],
  ["Ccori Apaza, Félix", "Peón · Obra Chorrillos", "Calculada", "ok"],
];
const initials = (n: string) => n.split(/[ ,]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

/* módulos del menú lateral de la ventana de ejemplo (datos ficticios) */
type TabId = "planillas" | "personal" | "tareos" | "conceptos" | "reportes" | "plame";
const TABS: { id: TabId; label: string; sub: string }[] = [
  { id: "planillas", label: "Planillas", sub: "Obreros · Semana 48" },
  { id: "personal", label: "Personal", sub: "Fichas de trabajadores" },
  { id: "tareos", label: "Tareos", sub: "Semana 48 · 3 obras" },
  { id: "conceptos", label: "Conceptos", sub: "Construcción Civil" },
  { id: "reportes", label: "Reportes", sub: "Noviembre 2026" },
  { id: "plame", label: "PLAME", sub: "Periodo 2026-11" },
];

const FICHAS = [
  { n: "Quispe Huamán, Rubén", cargo: "Operario", obra: "Lima Norte", ingreso: "14/03/2022", pension: "AFP Integra", banco: "BCP", cta: "•••• 4821", reg: "Construcción Civil" },
  { n: "Mamani Condori, Elsa", cargo: "Oficial", obra: "Lima Norte", ingreso: "02/08/2023", pension: "ONP", banco: "Interbank", cta: "•••• 1907", reg: "Construcción Civil" },
  { n: "Rojas Paredes, Víctor", cargo: "Peón", obra: "Lima Norte", ingreso: "21/01/2025", pension: "AFP Prima", banco: "BBVA", cta: "•••• 3350", reg: "Construcción Civil" },
  { n: "Huanca Ramos, Pedro", cargo: "Capataz", obra: "Ate", ingreso: "05/06/2019", pension: "AFP Habitat", banco: "BCP", cta: "•••• 7712", reg: "Construcción Civil" },
  { n: "Salas Medina, Carla", cargo: "Asistente contable", obra: "Oficina", ingreso: "10/02/2021", pension: "AFP Integra", banco: "Scotiabank", cta: "•••• 6048", reg: "Régimen General" },
];

const OBRAS = [
  { n: "Obra Lima Norte", t: 98, h: "4,704 h", he: 36, st: "Importado" },
  { n: "Obra Ate", t: 81, h: "3,888 h", he: 22, st: "Importado" },
  { n: "Obra Chorrillos", t: 57, h: "2,736 h", he: 9, st: "Revisar" },
];
const TAREO: [string, string[]][] = [
  ["Quispe H., Rubén", ["8", "8", "10", "8", "8", "6"]],
  ["Mamani C., Elsa", ["8", "8", "8", "8", "8", "6"]],
  ["Rojas P., Víctor", ["8", "F", "8", "8", "10", "6"]],
  ["Flores C., Juan", ["8", "8", "8", "12", "8", "6"]],
  ["Huanca R., Pedro", ["8", "8", "8", "8", "8", "6"]],
  ["Chávez L., Rosa", ["DM", "DM", "8", "8", "8", "6"]],
];

const CONCEPTOS: { g: string; items: [string, string, string][] }[] = [
  { g: "Ingresos", items: [["Jornal básico", "Tabla CAPECO", "Por día"], ["Dominical", "1/6 del jornal", "Semanal"], ["BUC", "32% operario · 30% oficial/peón", "Por día"], ["Horas extra", "60% y 100%", "Por hora"], ["Movilidad", "Monto fijo", "Por día"]] },
  { g: "Descuentos", items: [["AFP aporte", "10%", "Remuneración"], ["Prima de seguro", "Según AFP", "Remuneración"], ["ONP", "13%", "Remuneración"], ["Conafovicer", "2%", "Jornal"], ["Cuota sindical", "1 jornal al mes", "Mensual"]] },
  { g: "Aportes del empleador", items: [["EsSalud", "9%", "Remuneración"], ["SCTR salud", "Según póliza", "Remuneración"], ["SCTR pensión", "Según póliza", "Remuneración"], ["Vida ley", "Según póliza", "Remuneración"]] },
];

const REPORTES = ["Resumen por obra", "Planilla por trabajador", "Provisión de CTS", "Asiento contable", "Certificado de 5ta"];
const RESUMEN: [string, number, string, string][] = [
  ["Lima Norte", 98, "186,410.20", "158,448.70"],
  ["Ate", 81, "152,306.80", "129,460.80"],
  ["Chorrillos", 57, "104,892.40", "89,158.50"],
  ["Oficina", 86, "254,600.00", "214,380.00"],
];

const PERIODOS = [
  { n: "Noviembre 2026", st: "Generando", tone: "" },
  { n: "Octubre 2026", st: "Declarado", tone: "ok" },
  { n: "Septiembre 2026", st: "Declarado", tone: "ok" },
  { n: "Agosto 2026", st: "Declarado", tone: "ok" },
];

function TabList({ tab, sel, setSel }: { tab: TabId; sel: number; setSel: (i: number) => void }) {
  const rows: { n: string; s: string; chip?: string; tone?: string; av?: string }[] =
    tab === "personal" ? FICHAS.map((f) => ({ n: f.n, s: `${f.cargo} · ${f.obra}` }))
    : tab === "tareos" ? OBRAS.map((o) => ({ av: o.n.replace("Obra ", "").slice(0, 2).toUpperCase(), n: o.n, s: `${o.t} trabajadores · ${o.h}`, chip: o.st, tone: o.st === "Revisar" ? "warn" : "ok" }))
    : tab === "conceptos" ? CONCEPTOS.map((c) => ({ av: c.g.slice(0, 2).toUpperCase(), n: c.g, s: `${c.items.length} conceptos` }))
    : tab === "reportes" ? REPORTES.map((r) => ({ av: r.slice(0, 2).toUpperCase(), n: r, s: "Excel y PDF" }))
    : PERIODOS.map((p) => ({ av: p.n.slice(0, 3).toUpperCase(), n: p.n, s: "PLAME y AFPnet", chip: p.st, tone: p.tone }));
  const head = { personal: ["322 trabajadores", "Activos"], tareos: ["Semana 48", "3 obras"], conceptos: ["Conceptos", "3 grupos"], reportes: ["Reportes", "Noviembre"], plame: ["Periodos", "2026"] }[tab as Exclude<TabId, "planillas">];
  return (
    <div className="lc-list__rows lc-tabpane" key={tab}>
      <div className="lc-list__head"><span>{head[0]}</span><span>{head[1]}</span></div>
      {rows.map((r, i) => (
        <button type="button" key={r.n} className={`lc-row${i === sel ? " is-on" : ""}`} onClick={() => setSel(i)}>
          <span className="lc-av">{r.av ?? initials(r.n)}</span>
          <b>{r.n}</b>
          <small>{r.s}</small>
          {r.chip && <span className={`lc-chip${r.tone ? ` lc-chip--${r.tone}` : ""}`}>{r.chip}</span>}
        </button>
      ))}
    </div>
  );
}

function TabDetail({ tab, sel }: { tab: TabId; sel: number }) {
  if (tab === "personal") {
    const f = FICHAS[sel];
    return (
      <div className="lc-slip lc-tabpane" key={tab + sel}>
        <div className="lc-slip__head"><div><h4>Ficha · {f.n}</h4><p>{f.cargo} · {f.reg} · ingresó el {f.ingreso}</p></div><span className="lc-chip lc-chip--ok">Activo</span></div>
        <dl className="lc-slip__meta">
          <div><dt>Cargo</dt><dd>{f.cargo}</dd></div>
          <div><dt>Obra</dt><dd>{f.obra}</dd></div>
          <div><dt>Pensión</dt><dd>{f.pension}</dd></div>
          <div><dt>Banco</dt><dd>{f.banco}</dd></div>
        </dl>
        <div className="lc-slip__cols">
          <div className="lc-slip__col">
            <h5>Datos laborales</h5>
            <div className="lc-line"><span>Régimen</span><span>{f.reg}</span></div>
            <div className="lc-line"><span>Tipo de contrato</span><span>{f.obra === "Oficina" ? "Plazo indeterminado" : "Por obra"}</span></div>
            <div className="lc-line"><span>Jornada</span><span>48 h semanales</span></div>
            <div className="lc-line"><span>Cuenta sueldo</span><span className="lc-num">{f.cta}</span></div>
          </div>
          <div className="lc-slip__col">
            <h5>Historial</h5>
            <div className="lc-line"><span>Boletas emitidas</span><span className="lc-num">48</span></div>
            <div className="lc-line"><span>Vacaciones pendientes</span><span className="lc-num">12 d</span></div>
            <div className="lc-line"><span>CTS acumulada</span><span className="lc-num">1,284.60</span></div>
            <div className="lc-line"><span>Alta en T-Registro</span><span className="lc-chip lc-chip--ok">Hecha</span></div>
          </div>
        </div>
      </div>
    );
  }
  if (tab === "tareos") {
    const o = OBRAS[sel];
    return (
      <div className="lc-slip lc-tabpane" key={tab + sel}>
        <div className="lc-slip__head"><div><h4>Tareo · {o.n}</h4><p>Semana 48 · del 23 al 29 de noviembre · {o.t} trabajadores</p></div><span className={`lc-chip ${o.st === "Revisar" ? "lc-chip--warn" : "lc-chip--ok"}`}>{o.st}</span></div>
        <div className="lc-tbl-wrap">
          <table className="lc-tbl">
            <thead><tr><th>Trabajador</th>{["L", "M", "M", "J", "V", "S"].map((d, i) => <th key={i}>{d}</th>)}<th>Total</th></tr></thead>
            <tbody>
              {TAREO.map(([n, d]) => (
                <tr key={n}><td>{n}</td>{d.map((v, i) => <td key={i} className={isNaN(+v) ? "is-flag" : +v > 8 ? "is-extra" : ""}>{v}</td>)}<td className="lc-num">{d.reduce((a, v) => a + (+v || 0), 0)} h</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="lc-tbl-note">Horas extra resaltadas · F falta · DM descanso médico. Importado desde el Excel de la obra.</p>
      </div>
    );
  }
  if (tab === "conceptos") {
    const c = CONCEPTOS[sel];
    return (
      <div className="lc-slip lc-tabpane" key={tab + sel}>
        <div className="lc-slip__head"><div><h4>{c.g}</h4><p>Construcción Civil · tasas vigentes 2026-2027</p></div><span className="lc-chip">Editable</span></div>
        <div className="lc-tbl-wrap">
          <table className="lc-tbl">
            <thead><tr><th>Concepto</th><th>Cálculo</th><th>Base</th></tr></thead>
            <tbody>{c.items.map(([a, b, d]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{d}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    );
  }
  if (tab === "reportes") {
    return (
      <div className="lc-slip lc-tabpane" key={tab + sel}>
        <div className="lc-slip__head"><div><h4>{REPORTES[sel]}</h4><p>Noviembre 2026 · todas las obras y oficina</p></div><span className="lc-chip lc-chip--ok">Listo</span></div>
        <div className="lc-tbl-wrap">
          <table className="lc-tbl">
            <thead><tr><th>Centro de costo</th><th>Trab.</th><th>Ingresos</th><th>Neto</th></tr></thead>
            <tbody>
              {RESUMEN.map(([o, t, i, n]) => <tr key={o}><td>{o}</td><td className="lc-num">{t}</td><td className="lc-num">{i}</td><td className="lc-num">{n}</td></tr>)}
              <tr className="is-total"><td>Total</td><td className="lc-num">322</td><td className="lc-num">698,209.40</td><td className="lc-num">591,448.00</td></tr>
            </tbody>
          </table>
        </div>
        <div className="lc-acts"><span>Exportar a Excel</span><span>Descargar PDF</span></div>
      </div>
    );
  }
  const p = PERIODOS[sel];
  const done = p.st === "Declarado";
  return (
    <div className="lc-slip lc-tabpane" key={tab + sel}>
      <div className="lc-slip__head"><div><h4>PLAME · {p.n}</h4><p>322 trabajadores · archivos para SUNAT y AFPnet</p></div><span className={`lc-chip${done ? " lc-chip--ok" : ""}`}>{p.st}</span></div>
      <dl className="lc-slip__meta">
        <div><dt>Remuneraciones</dt><dd>S/ 698,209</dd></div>
        <div><dt>EsSalud</dt><dd>S/ 62,839</dd></div>
        <div><dt>ONP</dt><dd>S/ 18,402</dd></div>
        <div><dt>Renta 5ta</dt><dd>S/ 9,615</dd></div>
      </dl>
      <div className="lc-slip__col">
        <h5>Archivos generados</h5>
        {[["Remuneraciones", ".rem"], ["Jornada laboral", ".jor"], ["Días no laborados", ".snl"], ["Planilla AFPnet", ".xlsx"]].map(([a, ext], i) => (
          <div className="lc-line" key={a}><span>{a} <span className="lc-ext">{ext}</span></span><span className={`lc-chip${done || i < 2 ? " lc-chip--ok" : ""}`}>{done || i < 2 ? "Listo" : "Generando"}</span></div>
        ))}
      </div>
    </div>
  );
}

function AppFrame() {
  const [tab, setTabRaw] = useState<TabId>("planillas");
  const [sel, setSel] = useState(0);
  const setTab = (t: TabId) => { setTabRaw(t); setSel(0); };
  return (
    <section className="section lc-white" id="tdiplan" aria-labelledby="tdiplan-h">
      <div className="wrap">
        <div className="grid">
          <h2 id="tdiplan-h" data-eyebrow="El sistema" className="span-5">TDIPLAN: toda la planilla en una ventana</h2>
          <p className="span-6 start-7 muted">
            Eliges la planilla, revisas a cada trabajador y abres su boleta con ingresos, descuentos y aportes ya calculados. El tareo de obra entra solo, sin digitar dos veces. <a className="link" href="#funciones">Ver las funciones</a>
          </p>
        </div>
        <div className="ui app fill" role="group" aria-label="TDIPLAN de ejemplo: elige un módulo del menú lateral para verlo">
          <div className="app__pane app__pane--list">
            <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><b>TDIPLAN v5.0</b><span className="sp" /><span className="lc-bar-sub">{TABS.find((t) => t.id === tab)!.sub}</span></div>
            <div className="lc-list__body">
              <div className="lc-list__side" role="tablist" aria-label="Módulos de TDIPLAN">
                {TABS.map((t) => (
                  <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "is-on" : ""} onClick={() => setTab(t.id)}>{t.label}</button>
                ))}
              </div>
              <div className="lc-list__rows" hidden={tab !== "planillas"}>
                <div className="lc-list__head"><span>236 trabajadores</span><span>3 obras</span></div>
                {WORKERS.map(([n, sub, st, tone], i) => (
                  <div key={n} className={`lc-row${i === 0 ? " is-on" : ""}`}>
                    <span className="lc-av">{initials(n)}</span>
                    <b>{n}</b>
                    <small>{sub}</small>
                    <span className={`lc-chip${tone ? ` lc-chip--${tone}` : ""}`}>{st}</span>
                  </div>
                ))}
              </div>
              {tab !== "planillas" && <TabList tab={tab} sel={sel} setSel={setSel} />}
            </div>
          </div>
          <div className="app__pane app__pane--open">
            {tab !== "planillas" && <TabDetail tab={tab} sel={sel} />}
            <div className="lc-slip" data-ly-steps="700" hidden={tab !== "planillas"}>
              <div className="lc-slip__head">
                <div><h4>Boleta de pago · Quispe Huamán, Rubén</h4><p>Operario · Construcción Civil · del 23 al 29 de noviembre</p></div>
                <span className="lc-chip lc-chip--ok">Calculada</span>
              </div>
              <dl className="lc-slip__meta">
                <div><dt>Días</dt><dd>6</dd></div>
                <div><dt>Horas extra</dt><dd>4 h</dd></div>
                <div><dt>Sistema</dt><dd>AFP Integra</dd></div>
                <div><dt>Obra</dt><dd>Lima Norte</dd></div>
              </dl>
              <div className="lc-slip__cols">
                <div className="lc-slip__col" data-step>
                  <h5>Ingresos</h5>
                  <div className="lc-line"><span>Jornal básico</span><span className="lc-num">529.80</span></div>
                  <div className="lc-line"><span>Dominical</span><span className="lc-num">88.30</span></div>
                  <div className="lc-line"><span>BUC 32%</span><span className="lc-num">169.54</span></div>
                  <div className="lc-line"><span>Horas extra 60%</span><span className="lc-num">70.64</span></div>
                  <div className="lc-line"><span>Movilidad</span><span className="lc-num">52.20</span></div>
                </div>
                <div className="lc-slip__col" data-step>
                  <h5>Descuentos y aportes</h5>
                  <div className="lc-line"><span>AFP aporte 10%</span><span className="lc-num">85.83</span></div>
                  <div className="lc-line"><span>Prima de seguro</span><span className="lc-num">11.85</span></div>
                  <div className="lc-line"><span>Conafovicer 2%</span><span className="lc-num">10.60</span></div>
                  <div className="lc-line"><span>Cuota sindical</span><span className="lc-num">5.30</span></div>
                  <div className="lc-line"><span>EsSalud 9% (empleador)</span><span className="lc-num">77.25</span></div>
                </div>
              </div>
              <div className="lc-net" data-step><span>Neto a pagar</span><b>S/ 796.90</b></div>
              <div className="lc-acts" data-step><span>Imprimir boleta</span><span>Enviar por correo</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ features (bento) */
function Features() {
  return (
    <section className="section g2" id="funciones" aria-labelledby="funciones-h">
      <div className="wrap">
        <div className="group">
          <div className="section-head">
            <h2 id="funciones-h" data-eyebrow="Funciones">Planillas de obra y de oficina. <span className="muted">Del tareo a la declaración.</span></h2>
          </div>
          <div className="grid">
            <article className="card card--row card--open span-6">
              <h3>Calcula la planilla de cada régimen</h3>
              <p>Régimen General y Construcción Civil en un solo sistema, y también Pesquero y Agrario cuando tu empresa los necesita.</p>
              <div className="panel">
                <div className="lc-piece" style={{ top: 40, right: 0 }}>
                  <div className="lc-win ui" role="img" aria-label="Planillas del periodo por régimen: Construcción Civil, Régimen General, Pesquero y Agrario" style={{ borderRight: 0, borderBottomRightRadius: 0 }}>
                    <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><b>Planillas del periodo</b><span className="sp" />Noviembre 2026</div>
                    <div className="lc-reg">
                      <div className="lc-row"><span className="lc-av">CC</span><b>Construcción Civil</b><small>Semanal · 3 obras</small><span className="lc-num">236</span><span className="lc-chip lc-chip--ok">Calculada</span></div>
                      <div className="lc-row"><span className="lc-av">RG</span><b>Régimen General</b><small>Mensual · Oficina</small><span className="lc-num">86</span><span className="lc-chip lc-chip--ok">Calculada</span></div>
                      <div className="lc-row"><span className="lc-av">PE</span><b>Pesquero</b><small>Por temporada</small><span className="lc-num">—</span><span className="lc-chip">Opcional</span></div>
                      <div className="lc-row"><span className="lc-av">AG</span><b>Agrario</b><small>Mensual</small><span className="lc-num">—</span><span className="lc-chip">Opcional</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
            <article className="card card--row card--open span-6">
              <h3>Emite las boletas</h3>
              <p>Las boletas de todos tus trabajadores en PDF, listas para firmar o enviar.</p>
              <div className="panel">
                <div className="lc-piece lc-piece--narrow">
                  <div className="lc-win ui" role="img" aria-label="Boleta de pago en PDF de un operario, semana 48" style={{ padding: 14, display: "grid", gap: 6 }}>
                    <b style={{ fontWeight: 500 }}>Boleta · Semana 48</b>
                    <span style={{ color: "var(--u-muted)", fontSize: 13 }}>Quispe Huamán, Rubén · Operario</span>
                    <div className="lc-line"><span>Total ingresos</span><span className="lc-num">910.48</span></div>
                    <div className="lc-line"><span>Descuentos</span><span className="lc-num">113.58</span></div>
                    <div className="lc-total"><span>Neto a pagar</span><b>S/ 796.90</b></div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
        <div className="grid">
          <article className="card card--row card--open span-6">
            <h3>Prepara PLAME y AFP</h3>
            <p>Los archivos para declarar salen del mismo cierre de planilla.</p>
            <div className="panel">
              <div className="lc-piece lc-piece--narrow">
                <div className="lc-files ui" role="img" aria-label="Archivos de PLAME y AFPnet generados" style={{ padding: 0 }}>
                  <div className="lc-file"><span className="lc-file__ext">REM</span><span>0601202611.rem<small>Remuneraciones</small></span></div>
                  <div className="lc-file"><span className="lc-file__ext">JOR</span><span>0601202611.jor<small>Jornada laboral</small></span></div>
                  <div className="lc-file"><span className="lc-file__ext lc-file__ext--x">XLS</span><span>AFPnet noviembre<small>Planilla de aportes</small></span></div>
                </div>
              </div>
            </div>
          </article>
          <article className="card card--row card--open span-6">
            <h3>Recibe el tareo de obra</h3>
            <p>Las horas de cada obra alimentan la planilla, las boletas y los archivos.</p>
            <div className="panel">
              <div
                className="dg"
                data-diagram={JSON.stringify({
                  layout: "lanes",
                  alt: "El tareo de obra entra a TDIPLAN, que genera boletas, archivos PLAME y la planilla de AFPnet.",
                  input: { label: "Tareo", icon: "ui:clipboard-list", sub: "3 obras" },
                  core: { label: "TDIPLAN", icon: "/logo-lc-mark.png" },
                  lanes: [
                    { label: "Boletas", icon: "ui:receipt", done: true, sub: "236 PDF" },
                    { label: "PLAME", icon: "ui:file-check", done: true, sub: ".rem .jor" },
                    { label: "AFPnet", icon: "ui:landmark", done: true, sub: "Aportes" },
                  ],
                })}
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ services */
const SERVICES = [
  { name: "TDIPLAN Esencial", line: "Instalado en tus equipos, con tus datos.", value: "En tu oficina" },
  { name: "TDIPLAN Profesional", line: "Adaptado a tus conceptos y reportes.", value: "Con asesoría" },
  { name: "Outsourcing de planillas", line: "Planilla, boletas, PLAME y AFP por ti.", value: "Lo hacemos nosotros" },
  { name: "TDI Almacenes", line: "Stock y kardex de materiales por obra.", value: "Por obra" },
];

function Services() {
  return (
    <section className="section lc-white" id="servicios" aria-labelledby="servicios-h" style={{ ["--hm" as any]: 2 }}>
      <div className="wrap">
        <div className="grid grid--top fill">
          <div className="span-5 stack-6">
            <h2 id="servicios-h" data-eyebrow="Servicios">Cuatro formas de trabajar con nosotros</h2>
            <ul className="rows">
              {SERVICES.map((s) => (
                <li key={s.name}>
                  <span className="rows__name">{s.name}</span>
                  <p>{s.line}</p>
                  <span className="rows__value muted">{s.value}</span>
                </li>
              ))}
            </ul>
            <a className="link" href={ASESOR} target="_blank" rel="noopener">Hablar con un asesor por WhatsApp</a>
          </div>
          <div className="frame span-6 start-7" role="img" aria-label="TDIPLAN: resumen de la planilla de noviembre">
            <div className="lc-win" aria-hidden="true">
              <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><span className="lc-browser__url">TDIPLAN · Planilla de noviembre</span></div>
              <div className="lc-lite">
                <div className="lc-lite__side"><span className="is-on">Inicio</span><span>Trabajadores</span><span>Tareo</span><span>Planilla</span><span>Boletas</span><span>PLAME</span></div>
                <div className="lc-lite__main">
                  <h4>Noviembre 2026</h4>
                  <dl className="lc-lite__kpis">
                    <div><dt>Trabajadores</dt><dd>86</dd></div>
                    <div><dt>Neto a pagar</dt><dd>S/ 214,380</dd></div>
                    <div><dt>Boletas</dt><dd>86 de 86</dd></div>
                  </dl>
                  <div className="lc-flow" style={{ padding: 0 }}>
                    <div className="lc-flow__row">Tareo<span className="lc-bar"><i style={{ width: "100%" }} /></span><span className="lc-chip lc-chip--ok">Listo</span></div>
                    <div className="lc-flow__row">Planilla<span className="lc-bar"><i style={{ width: "100%" }} /></span><span className="lc-chip lc-chip--ok">Lista</span></div>
                    <div className="lc-flow__row">PLAME<span className="lc-bar"><i style={{ width: "60%" }} /></span><span className="lc-chip">Generando</span></div>
                  </div>
                  <div className="lc-reg">
                    {WORKERS.slice(0, 4).map(([n, sub]) => (
                      <div className="lc-row" key={n} style={{ paddingInline: 0 }}><span className="lc-av">{initials(n)}</span><b>{n}</b><small>{sub.split(" · ")[0]}</small></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ integrations */
function Integrations() {
  return (
    <section className="section lc-dark" id="integraciones" aria-labelledby="integraciones-h">
      <div className="wrap">
        <div className="grid grid--top fill">
          <div className="span-5 stack-6">
            <h2 id="integraciones-h" data-eyebrow="Integraciones">TDIPLAN se conecta con tu ERP</h2>
            <p>Llevamos los asientos de nóminas y almacenes a SAP, Business Central, Navision, Starsoft u Odoo, y a cualquier software contable que acepte asientos de sistemas externos, para que la contabilidad cuadre sin volver a digitar.</p>
          </div>
          <div className="panel span-6 start-7">
            <div
              className="dg"
              data-diagram={JSON.stringify({
                layout: "hub",
                alt: "TDIPLAN conectado con SAP, Microsoft Dynamics, Navision, Starsoft, Odoo y Excel.",
                center: { label: "TDIPLAN", icon: "/logo-lc-mark.png" },
                spokes: [
                  { label: "SAP", icon: "si:sap" },
                  { label: "Odoo", icon: "si:odoo" },
                  { label: "Business Central", icon: "text:BC" },
                  { label: "Navision", icon: "text:NV" },
                  { label: "Starsoft", icon: "text:S" },
                  { label: "Excel", icon: "ui:file-spreadsheet" },
                ],
              })}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ custom software */
function CustomSoftware() {
  return (
    <section className="section" id="a-medida" aria-labelledby="a-medida-h" style={{ ["--hm" as any]: 2 }}>
      <div className="wrap">
        <div className="section-head">
          <h2 id="a-medida-h" data-eyebrow="Software a medida">Software a medida para tu operación. <span className="muted">Con el equipo que hace TDIPLAN.</span></h2>
        </div>
        <div className="grid">
          <article className="card card--row card--open span-3">
            <h3>Plataformas web y apps</h3>
            <p>Portales y aplicaciones rápidas y seguras.</p>
            <div className="panel">
              <div className="lc-piece" style={{ top: 32 }}>
                <div className="lc-win ui" role="img" aria-label="Portal web de proveedores con pedidos">
                  <div className="lc-win__bar"><span className="lc-dots"><i /><i /><i /></span><span className="lc-browser__url">Portal de proveedores</span></div>
                  <dl className="lc-tiles"><div><dt>Pedidos</dt><dd>128</dd></div><div><dt>Pendientes</dt><dd>7</dd></div></dl>
                </div>
              </div>
            </div>
          </article>
          <article className="card card--row card--open span-3">
            <h3>Sistemas de gestión</h3>
            <p>Compras, almacenes, obras y reportes en un flujo.</p>
            <div className="panel">
              <div className="lc-piece" style={{ top: 32 }}>
                <div className="lc-win ui" role="img" aria-label="Flujo de una orden de compra">
                  <div className="lc-win__bar"><b>Orden de compra 2041</b></div>
                  <div className="lc-flow">
                    <div className="lc-flow__row">Solicitud<span className="lc-chip lc-chip--ok">Aprobada</span></div>
                    <div className="lc-flow__row">Cotización<span className="lc-chip lc-chip--ok">Elegida</span></div>
                    <div className="lc-flow__row">Ingreso a almacén<span className="lc-chip lc-chip--warn">En camino</span></div>
                  </div>
                </div>
              </div>
            </div>
          </article>
          <article className="card card--row card--open span-3">
            <h3>Datos e integraciones</h3>
            <p>APIs, ERP, pasarelas de pago y reportes.</p>
            <div className="panel">
              <div className="lc-piece" style={{ top: 32 }}>
                <div className="lc-win ui" role="img" aria-label="Integración por API que envía asientos contables">
                  <div className="lc-win__bar"><b>POST /asientos</b></div>
                  <div className="lc-code">{"{\n  "}<span className="k">"cuenta"</span>{": "}<span className="s">"6211"</span>{",\n  "}<span className="k">"debe"</span>{": 214380.00,\n  "}<span className="k">"glosa"</span>{": "}<span className="s">"Planilla nov."</span>{"\n}"}</div>
                </div>
              </div>
            </div>
          </article>
          <article className="card card--row card--open span-3">
            <h3>IA aplicada</h3>
            <p>Asistentes que responden sobre tus documentos.</p>
            <div className="panel">
              <div className="lc-piece" style={{ top: 32 }}>
                <div className="lc-win ui" role="img" aria-label="Asistente con IA que responde sobre las horas extra de una obra">
                  <div className="lc-chat">
                    <div className="lc-msg lc-msg--me">¿Cuántas horas extra hubo en la obra Ate?</div>
                    <div className="lc-msg lc-msg--bot">38 horas en la semana 48, de 9 trabajadores.</div>
                    <div className="lc-typing" aria-hidden="true"><i /><i /><i /></div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ clients */
function ClientsSection() {
  return (
    <section className="section" id="clientes" aria-labelledby="clientes-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="clientes-h" data-eyebrow="Clientes">Empresas que confían en nuestro trabajo</h2>
        </div>
        <Clients />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ blog (solo si hay artículos) */
function Blog({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }) : "");
  return (
    <section className="section lc-white" id="blog" aria-labelledby="blog-h">
      <div className="wrap">
        <div className="section-head"><h2 id="blog-h" data-eyebrow="Blog">Artículos del blog</h2></div>
        <div className="grid">
          {articles.map((a) => (
            <a key={a.id} className={`card card--open lc-post__card ${articles.length === 1 ? "span-12 lc-post__card--wide" : "span-4"}`} href={`/blog/${a.id}`}>
              <div className="lc-post__thumb"><img src={a.main_image_url || "/og-image.png"} alt="" loading="lazy" onError={(e) => (e.currentTarget.src = "/og-image.png")} /></div>
              <div className="lc-post__card-text">
                <p className="lc-post__date">{fmt(a.published_date)}</p>
                <h3>{a.title}</h3>
                {a.excerpt && <p className="muted">{a.excerpt}</p>}
                <span className="link">Leer artículo</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ faq */
const FAQS = [
  { q: "¿TDIPLAN sirve para empresas de construcción?", a: "Sí. Lleva en un solo sistema la planilla de Régimen General y la de Construcción Civil, con los tareos de obra." },
  { q: "¿Genera los archivos para PLAME y AFP?", a: "Sí. El cierre de planilla genera los archivos de PLAME y la planilla de aportes para AFPnet." },
  { q: "¿Se integra con mi sistema contable?", a: "Sí. Lo hemos conectado con SAP, Microsoft Dynamics, Navision, Starsoft y Odoo." },
  { q: "¿Pueden llevar la planilla por nosotros?", a: "Sí. Con el outsourcing nos encargamos de todo, de las altas al cierre del mes." },
  { q: "¿Los talleres incluyen grabación y certificado?", a: "Incluyen la grabación y los archivos de práctica. Por ahora no se emiten certificados: te llevas un proyecto que puedes conservar y adaptar." },
  { q: "¿Necesito experiencia para los talleres?", a: "Con manejo básico de archivos, tablas y navegador puedes empezar. Las herramientas son gratuitas; Cierre en un Clic requiere Windows." },
  { q: "¿Quiénes son LC Software & Consultoría?", a: "Una empresa peruana de software y outsourcing de planillas, fundada en 2011." },
];

function Faq() {
  return (
    <section className="section" id="preguntas" aria-labelledby="preguntas-h" style={{ ["--hm" as any]: 2 }}>
      <div className="wrap">
        <div className="grid grid--top fill">
          <div className="span-5 stack-4">
            <h2 id="preguntas-h" data-eyebrow="Preguntas frecuentes">Preguntas frecuentes</h2>
            <p className="muted">¿Otra duda? Te responde una persona del equipo.</p>
            <a className="link" href="/contact">Ir al formulario de contacto</a>
          </div>
          <div className="faq span-6 start-7">
            {FAQS.map((f) => (
              <div className="faq__item" key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ footer */
export function Footer({ hasBlog, base = "" }: { hasBlog: boolean; base?: string }) {
  return (
    <>
    <a className="lc-wa" href={whatsappLink()} target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4a10.4 10.4 0 0 1-1.7-5.7C5.1 9.9 10 5.1 16 5.1s10.9 4.8 10.9 10.7S22 26.4 16 26.4zm6-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.3 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>
      <span className="lc-wa__tip">¿Hablamos?</span>
    </a>
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h">Pide una demo de TDIPLAN</h2>
          </div>
          <a className="btn btn--primary btn--xl btn--wide" href={DEMO} target="_blank" rel="noopener">Pedir una demo<Arrow /></a>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href={`${base}#top`} aria-label="LC Software & Consultoría, inicio"><img className="lc-logo" src="/logo-lc.png" alt="LC Software & Consultoría" width="144" height="44" /></a>
              <p className="footer__lede">Planillas y software a medida desde 2011.</p>
            </div>
            <div className="span-2 footer__col"><h3>Producto</h3><ul><li><a href={`${base}#tdiplan`}>TDIPLAN</a></li><li><a href={`${base}#funciones`}>Funciones</a></li><li><a href={`${base}#integraciones`}>Integraciones</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Servicios</h3><ul><li><a href={`${base}#servicios`}>Outsourcing</a></li><li><a href={`${base}#a-medida`}>A medida</a></li><li><a href={`${base}#servicios`}>TDI Almacenes</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Empresa</h3><ul><li><a href={`${base}#clientes`}>Clientes</a></li>{hasBlog && <li><a href={`${base}#blog`}>Blog</a></li>}<li><a href={`${base}#talleres`}>Talleres</a></li><li><a href={`${base}#preguntas`}>Preguntas</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Contacto</h3><ul>
              <li><a href={ASESOR} target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a href={`mailto:${SITE.salesEmail}`}>Correo</a></li>
              <li><a href="/contact">Formulario</a></li>
              <li><a href={SITE.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
            </ul></div>
          </div>
          <div className="footer__legal">
            <span>&copy; {new Date().getFullYear()} LC Software &amp; Consultoría</span>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}

export function Home() {
  const articles = useArticles();
  useKitScripts();
  useEffect(() => {
    document.title = "LC Software & Consultoría";
  }, []);
  const hasBlog = articles.length > 0;
  return (
    <>
      {/* type: software · deal: hero centred, nav-mega, close-type, footer-columns, rhythm space,
          buttons solid, mark: logo del cliente · colores del logo (start.mjs brand) · Host Grotesk + JetBrains Mono */}
      <Nav hasBlog={hasBlog} />
      <main id="top">
        <Hero />
        <AppFrame />
        <Features />
        <Services />
        <Integrations />
        <CustomSoftware />
        <TalleresSection />
        <ClientsSection />
        <Blog articles={articles} />
        <Faq />
      </main>
      <Footer hasBlog={hasBlog} />
    </>
  );
}
