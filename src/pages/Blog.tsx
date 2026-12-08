// src/pages/Blog.tsx - VERSIÓN MEJORADA CON MEJOR DISEÑO
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSeo } from "../hooks/use-seo";
import { Nav, Footer, Arrow, DEMO, useKitScripts } from "./Home";

import { supabase } from "../lib/supabase";
import { marked } from "marked";
import DOMPurify from "dompurify";


type Related = { id: number; title: string; excerpt: string | null; main_image_url: string | null; published_date: string | null };

/** Marco de las páginas del blog con el menú y el pie de la web nueva. */
function BlogShell({ children }: { children: React.ReactNode }) {
  useKitScripts();
  return (
    <>
      <Nav hasBlog base="/" />
      <main id="top">
        <section className="section lc-contact lc-post" aria-label="Artículo">
          <div className="wrap">{children}</div>
        </section>
      </main>
      <Footer hasBlog base="/" />
    </>
  );
}

const Clock = () => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" strokeLinecap="round" /></svg>);
const Eye = () => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>);

type DBArticle = {
  id: number;
  title: string;
  excerpt: string | null;
  content_md: string | null;
  main_image_url: string | null;
  published_date: string | null;
  views: number | null;
  author_firstname?: string | null;
  author_lastname?: string | null;
  author_position?: string | null;
  author_avatar_url?: string | null;
};

function formatDateISO(dateIso?: string | null) {
  if (!dateIso) return "";
  try {
    const date = new Date(dateIso);
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function estimateReadingTime(markdown: string): number {
  const wordsPerMinute = 200;
  const words = markdown.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}

export function Blog() {
  const { id } = useParams();
  const [article, setArticle] = useState<DBArticle | null>(null);
  const [html, setHtml] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [readingTime, setReadingTime] = useState(0);
  const [related, setRelated] = useState<Related[]>([]);

  useEffect(() => {
    supabase
      .from("articles")
      .select("id, title, excerpt, main_image_url, published_date")
      .eq("status", "published")
      .neq("id", Number(id))
      .order("published_date", { ascending: false })
      .limit(3)
      .then(({ data }) => setRelated((data as Related[]) || []), () => setRelated([]));
  }, [id]);
  useSeo(article?.title, article?.excerpt ?? undefined, `/blog/${id ?? ""}`);

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!id) {
        setErr("Falta el parámetro :id en la URL.");
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("articles")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (error) throw error;
        if (!data) {
          setErr("Artículo no encontrado.");
          return;
        }

        const a = data as DBArticle;
        if (!mounted) return;

        const raw = await marked.parse(a.content_md ?? "");
        const safe = DOMPurify.sanitize(raw as string);

        setArticle(a);
        setHtml(safe);
        setReadingTime(estimateReadingTime(a.content_md ?? ""));

        // Incrementar views
        try {
          const numId = Number(id);
          if (!Number.isNaN(numId)) {
            const { error: rpcErr } = await supabase.rpc("increment_article_views", {
              row_id: numId,
            });
            if (rpcErr) {
              await supabase
                .from("articles")
                .update({ views: (a.views ?? 0) + 1 })
                .eq("id", numId);
            }
          }
        } catch (incErr) {
          console.warn("No se pudo incrementar views:", incErr);
        }
      } catch (e: any) {
        console.error("Error cargando artículo:", e);
        setErr(e?.message ?? "Error cargando artículo.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <BlogShell>
        <div className="lc-post__body lc-post__skel" aria-busy="true">
          <i style={{ width: "40%" }} /><i style={{ width: "85%", height: 48 }} /><i style={{ width: "30%" }} />
          <i style={{ width: "100%", height: 320, marginTop: 24 }} /><i /><i style={{ width: "80%" }} />
        </div>
      </BlogShell>
    );
  }

  if (err || !article) {
    return (
      <BlogShell>
        <div className="lc-post__body lc-post__err">
          <h1>No encontramos este artículo</h1>
          <p>{err ?? "Artículo no disponible."}</p>
          <a className="btn btn--primary" href="/#blog">Ver todos los artículos<Arrow /></a>
        </div>
      </BlogShell>
    );
  }

  const author = `${article.author_firstname ?? ""} ${article.author_lastname ?? ""}`.trim();

  return (
    <BlogShell>
      <article className="lc-post__body">
        <a className="lc-post__back" href="/#blog"><span aria-hidden="true">←</span> Volver al blog</a>
        <p className="lc-post__date">{formatDateISO(article.published_date)}</p>
        <h1 className="lc-post__title">{article.title}</h1>
        {article.excerpt && <p className="lc-post__lead">{article.excerpt}</p>}
        <div className="lc-post__meta">
          <span className="lc-post__author">
            {article.author_avatar_url ? (
              <img src={article.author_avatar_url} alt="" />
            ) : (
              <span className="lc-av">{(author || "LC").split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
            )}
            <span><b>{author || "Equipo LC Software"}</b>{article.author_position && <small>{article.author_position}</small>}</span>
          </span>
          <span className="lc-post__stats"><span><Clock />{readingTime} min de lectura</span><span><Eye />{article.views ?? 0} vistas</span></span>
        </div>

        {article.main_image_url && (
          <figure className="lc-post__cover">
            <img
              src={article.main_image_url}
              alt=""
              onError={(e) => {
                const fig = e.currentTarget.closest("figure");
                if (fig) (fig as HTMLElement).style.display = "none";
              }}
            />
          </figure>
        )}

        <div className="lc-prose" dangerouslySetInnerHTML={{ __html: html }} />

        <aside className="lc-tl-team lc-post__cta">
          <div>
            <h2>¿Quieres ver TDIPLAN funcionando?</h2>
            <p>Te mostramos la planilla, las boletas y PLAME con tus propios casos.</p>
          </div>
          <a className="btn btn--primary btn--xl" href={DEMO} target="_blank" rel="noopener">Pedir una demo<Arrow /></a>
        </aside>
      </article>

      {related.length > 0 && (
        <div className="lc-post__more">
          <h2>Otros artículos</h2>
          <div className="grid">
            {related.map((r) => (
              <a key={r.id} className="card card--open span-4 lc-post__card" href={`/blog/${r.id}`}>
                <div className="lc-post__thumb"><img src={r.main_image_url || "/og-image.png"} alt="" loading="lazy" onError={(e) => (e.currentTarget.src = "/og-image.png")} /></div>
                <p className="lc-post__date">{formatDateISO(r.published_date)}</p>
                <h3>{r.title}</h3>
                {r.excerpt && <p>{r.excerpt}</p>}
              </a>
            ))}
          </div>
        </div>
      )}
    </BlogShell>
  );
}
