"use client";

import { FormEvent, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent, useEffect, useMemo, useRef, useState } from "react";
import { createStudy, loadStudies, saveStudies, updateStatus } from "@/lib/store";
import { BOLIVIA_CENTER, TILE_SIZE, projectWebMercator, unprojectWebMercator } from "@/lib/map";
import type { Study, StudyDraft } from "@/lib/types";

type View = "inicio" | "catalogo" | "mapa" | "cargar" | "inteligencia" | "institucional" | "comunidad";

const navItems: Array<{ id: View; label: string }> = [
  { id: "inicio", label: "Inicio" },
  { id: "catalogo", label: "Catálogo" },
  { id: "mapa", label: "Mapa" },
  { id: "cargar", label: "Cargar estudio" },
  { id: "inteligencia", label: "Inteligencia" },
  { id: "institucional", label: "Institucional" },
  { id: "comunidad", label: "Comunidad" },
];

const emptyDraft: StudyDraft = {
  title: "",
  authors: "",
  institution: "",
  locality: "",
  basin: "",
  startYear: new Date().getFullYear(),
  endYear: new Date().getFullYear(),
  matrix: "",
  species: "",
  result: "",
  unit: "",
  methodology: "",
  sourceUrl: "",
  latitude: null,
  longitude: null,
};

export function MercurioApp() {
  const [view, setView] = useState<View>("inicio");
  const [studies, setStudies] = useState<Study[]>([]);
  const [selectedStudy, setSelectedStudy] = useState<Study | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStudies(loadStudies());
    setReady(true);
  }, []);

  function persist(next: Study[]) {
    setStudies(next);
    saveStudies(next);
  }

  function navigate(next: View) {
    setView(next);
    setSelectedStudy(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="brand" onClick={() => navigate("inicio")} aria-label="Ir al inicio">
          <span className="brand-mark" aria-hidden="true">Hg</span>
          <span><strong>Hermes</strong><small>ciencia + territorio</small></span>
        </button>
        <button className="menu-button" aria-label="Abrir navegación" onClick={() => document.body.classList.toggle("nav-open")}>☰</button>
        <nav aria-label="Navegación principal">
          {navItems.map((item) => (
            <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => navigate(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {!ready ? <Loading /> : null}
        {ready && view === "inicio" ? <Home studies={studies} navigate={navigate} /> : null}
        {ready && view === "catalogo" ? <Catalog studies={studies} selected={selectedStudy} setSelected={setSelectedStudy} /> : null}
        {ready && view === "mapa" ? <MapView studies={studies} selected={selectedStudy} setSelected={setSelectedStudy} /> : null}
        {ready && view === "cargar" ? <Upload onCreate={(study) => persist([...studies, study])} /> : null}
        {ready && view === "inteligencia" ? <Intelligence studies={studies} /> : null}
        {ready && view === "institucional" ? <Institutional studies={studies} onStatus={(id, status) => persist(updateStatus(studies, id, status))} /> : null}
        {ready && view === "comunidad" ? <Community /> : null}
      </main>

      <footer>
        <span>Hermes · Plataforma colaborativa</span>
        <span>Los datos publicados requieren fuente y validación humana.</span>
      </footer>
    </div>
  );
}

function Loading() {
  return <section className="page"><div className="empty-state"><span className="spinner" />Cargando plataforma…</div></section>;
}

function Home({ studies, navigate }: { studies: Study[]; navigate: (view: View) => void }) {
  const valid = studies.filter((study) => study.status === "validated");
  const basins = new Set(valid.map((study) => study.basin).filter(Boolean)).size;

  return (
    <>
      <section className="hero topo-bg">
        <div className="hero-copy">
          <p className="eyebrow">Base de conocimiento sobre mercurio en Bolivia</p>
          <h1>Conectamos la ciencia<br />con el territorio.</h1>
          <p>Investigaciones verificables, ubicaciones georreferenciadas y conocimiento accesible para instituciones y comunidades.</p>
          <div className="hero-actions">
            <button className="primary" onClick={() => navigate("catalogo")}>Explorar catálogo <span>→</span></button>
            <button className="secondary" onClick={() => navigate("mapa")}>Ver mapa</button>
          </div>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="mercury-core"><span>Hg</span><small>80</small></div>
          <span className="orbit-label label-one">CIENCIA</span>
          <span className="orbit-label label-two">TERRITORIO</span>
          <span className="orbit-label label-three">COMUNIDAD</span>
        </div>
      </section>

      <section className="stats-strip">
        <article><strong>{valid.length}</strong><span>estudios validados</span></article>
        <article><strong>{basins}</strong><span>cuencas documentadas</span></article>
        <article><strong>{studies.filter((s) => s.status === "pending").length}</strong><span>aportes por revisar</span></article>
        <article><strong>100%</strong><span>con fuente trazable</span></article>
      </section>

      <section className="portal-section">
        <div className="section-heading">
          <p className="eyebrow">Dos maneras de explorar</p>
          <h2>Información para decidir.<br />Conocimiento para proteger.</h2>
        </div>
        <div className="portal-grid">
          <button className="portal-card scientific" onClick={() => navigate("catalogo")}> 
            <span className="portal-icon">⌁</span><small>PORTAL CIENTÍFICO</small>
            <h3>Investigar y colaborar</h3>
            <p>Consulta estudios, explora el mapa y aporta nueva evidencia con revisión humana.</p>
            <span className="text-link">Entrar al portal <b>→</b></span>
          </button>
          <button className="portal-card community" onClick={() => navigate("comunidad")}>
            <span className="portal-icon">◉</span><small>PORTAL COMUNITARIO</small>
            <h3>Conocer mi territorio</h3>
            <p>Una experiencia sencilla, preparada para contenidos e idiomas validados.</p>
            <span className="text-link">Entrar al portal <b>→</b></span>
          </button>
        </div>
      </section>
    </>
  );
}

function Catalog({ studies, selected, setSelected }: { studies: Study[]; selected: Study | null; setSelected: (study: Study | null) => void }) {
  const validated = studies.filter((study) => study.status === "validated");
  const [query, setQuery] = useState("");
  const [matrix, setMatrix] = useState("");
  const [basin, setBasin] = useState("");
  const filtered = validated.filter((study) => {
    const text = `${study.title} ${study.authors} ${study.institution} ${study.locality}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (!matrix || study.matrix === matrix) && (!basin || study.basin === basin);
  });
  const matrices = unique(validated.map((study) => study.matrix));
  const basins = unique(validated.map((study) => study.basin));

  if (selected) return <StudyDetail study={selected} onBack={() => setSelected(null)} />;

  return (
    <section className="page">
      <PageTitle eyebrow="Base de conocimiento" title="Catálogo científico" description="Investigaciones publicadas después de una revisión humana y vinculadas a su fuente original." />
      <div className="filter-bar">
        <label className="search-field"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, autor o institución" /></label>
        <Select label="Matriz" value={matrix} options={matrices} onChange={setMatrix} />
        <Select label="Cuenca" value={basin} options={basins} onChange={setBasin} />
      </div>
      <div className="result-meta"><span>{filtered.length} investigaciones</span><small>Solo registros validados</small></div>
      {filtered.length ? (
        <div className="study-grid">
          {filtered.map((study) => <StudyCard key={study.id} study={study} onClick={() => setSelected(study)} />)}
        </div>
      ) : <ScientificEmpty />}
    </section>
  );
}

function StudyCard({ study, onClick }: { study: Study; onClick: () => void }) {
  return (
    <button className="study-card" onClick={onClick}>
      <div className="study-tags"><span>{study.matrix}</span><span>{study.basin}</span></div>
      <h3>{study.title}</h3>
      <p>{study.authors}</p>
      <dl><div><dt>Institución</dt><dd>{study.institution}</dd></div><div><dt>Periodo</dt><dd>{study.startYear}–{study.endYear}</dd></div><div><dt>Ubicación</dt><dd>{study.locality}</dd></div></dl>
      <span className="card-link">Consultar ficha →</span>
    </button>
  );
}

function StudyDetail({ study, onBack }: { study: Study; onBack: () => void }) {
  const fields: Array<[string, string]> = [
    ["Autores", study.authors], ["Institución", study.institution], ["Ubicación", study.locality], ["Cuenca", study.basin],
    ["Periodo", `${study.startYear}–${study.endYear}`], ["Matriz", study.matrix], ["Especies", study.species || "No especificadas"],
    ["Resultado", study.result], ["Unidad", study.unit], ["Metodología", study.methodology],
  ];
  return (
    <section className="page detail-page">
      <button className="back-button" onClick={onBack}>← Volver al catálogo</button>
      <div className="detail-header"><div><span className="validated-badge">✓ Validado</span><h1>{study.title}</h1><p>Fuente científica trazable</p></div><span className="detail-monogram">Hg</span></div>
      <div className="detail-grid"><article className="data-card"><h2>Información del estudio</h2><dl>{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || "No informado"}</dd></div>)}</dl></article><aside className="source-card"><h3>Fuente original</h3><p>Consulta el documento o repositorio proporcionado por quien registró el estudio.</p><a href={study.sourceUrl} target="_blank" rel="noreferrer">Abrir fuente ↗</a>{study.latitude !== null && study.longitude !== null ? <small>Coordenadas: {study.latitude}, {study.longitude}</small> : <small>Sin coordenadas exactas</small>}</aside></div>
    </section>
  );
}

function MapView({ studies, selected, setSelected }: { studies: Study[]; selected: Study | null; setSelected: (study: Study | null) => void }) {
  const mapped = studies.filter((study) => study.status === "validated" && study.latitude !== null && study.longitude !== null);
  const [matrix, setMatrix] = useState("");
  const [institution, setInstitution] = useState("");
  const [basin, setBasin] = useState("");
  const [year, setYear] = useState("");
  const years = [...new Set(mapped.flatMap((study) => Array.from({ length: study.endYear - study.startYear + 1 }, (_, index) => study.startYear + index)))].sort((a, b) => b - a);
  const visible = mapped.filter((study) =>
    (!matrix || study.matrix === matrix) &&
    (!institution || study.institution === institution) &&
    (!basin || study.basin === basin) &&
    (!year || (Number(year) >= study.startYear && Number(year) <= study.endYear)),
  );

  if (selected) return <StudyDetail study={selected} onBack={() => setSelected(null)} />;

  return (
    <section className="map-page">
      <div className="map-sidebar">
        <PageTitle eyebrow="Exploración territorial" title="Mapa interactivo" description="Cada punto representa un estudio validado con coordenadas disponibles." />
        <div className="map-filters">
          <Select label="Matriz" value={matrix} options={unique(mapped.map((study) => study.matrix))} onChange={setMatrix} />
          <Select label="Institución" value={institution} options={unique(mapped.map((study) => study.institution))} onChange={setInstitution} />
          <Select label="Cuenca" value={basin} options={unique(mapped.map((study) => study.basin))} onChange={setBasin} />
          <Select label="Año" value={year} options={years.map(String)} onChange={setYear} />
        </div>
        <div className="map-list">
          {visible.map((study) => <button key={study.id} onClick={() => setSelected(study)}><span className="map-dot" /><span><strong>{study.title}</strong><small>{study.locality} · {study.basin}</small></span></button>)}
          {!visible.length ? <p className="compact-empty">No hay estudios validados con coordenadas para mostrar.</p> : null}
        </div>
      </div>
      <SlippyMap studies={visible} onSelect={setSelected} />
    </section>
  );
}

function SlippyMap({ studies, onSelect }: { studies: Study[]; onSelect: (study: Study) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; center: typeof BOLIVIA_CENTER } | null>(null);
  const [center, setCenter] = useState(BOLIVIA_CENTER);
  const [zoom, setZoom] = useState(5);
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState({ width: 900, height: 700 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const viewport = useMemo(() => {
    const projectedCenter = projectWebMercator(center.latitude, center.longitude, zoom);
    return { left: projectedCenter.x - size.width / 2, top: projectedCenter.y - size.height / 2 };
  }, [center, size, zoom]);

  const tiles = useMemo(() => {
    const count = 2 ** zoom;
    const minX = Math.floor(viewport.left / TILE_SIZE);
    const maxX = Math.floor((viewport.left + size.width) / TILE_SIZE);
    const minY = Math.max(0, Math.floor(viewport.top / TILE_SIZE));
    const maxY = Math.min(count - 1, Math.floor((viewport.top + size.height) / TILE_SIZE));
    const result: Array<{ key: string; x: number; y: number; urlX: number }> = [];
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        result.push({ key: `${zoom}-${x}-${y}`, x, y, urlX: ((x % count) + count) % count });
      }
    }
    return result;
  }, [size, viewport, zoom]);

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button, a")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, center };
    setDragging(true);
  }

  function moveMap(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const origin = projectWebMercator(drag.center.latitude, drag.center.longitude, zoom);
    setCenter(unprojectWebMercator(origin.x - (event.clientX - drag.x), origin.y - (event.clientY - drag.y), zoom));
  }

  function stopDrag() {
    dragRef.current = null;
    setDragging(false);
  }

  function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
    event.preventDefault();
    setZoom((current) => Math.max(4, Math.min(10, current + (event.deltaY < 0 ? 1 : -1))));
  }

  return (
    <div
      ref={containerRef}
      className={`map-canvas${dragging ? " is-dragging" : ""}`}
      aria-label="Mapa cartográfico interactivo de Bolivia"
      onPointerDown={startDrag}
      onPointerMove={moveMap}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onWheel={handleWheel}
    >
      <div className="tile-layer" aria-hidden="true">
        {tiles.map((tile) => (
          <img key={tile.key} src={`https://tile.openstreetmap.org/${zoom}/${tile.urlX}/${tile.y}.png`} alt="" draggable={false} style={{ left: tile.x * TILE_SIZE - viewport.left, top: tile.y * TILE_SIZE - viewport.top }} />
        ))}
      </div>
      {studies.map((study) => {
        const point = projectWebMercator(study.latitude!, study.longitude!, zoom);
        return <button key={study.id} className="map-marker" style={{ left: point.x - viewport.left, top: point.y - viewport.top }} onClick={() => onSelect(study)} aria-label={`Abrir ficha de ${study.title}`} title={`${study.title} · ${study.locality}`}><span /></button>;
      })}
      <div className="map-controls" aria-label="Controles del mapa">
        <button onClick={() => setZoom((current) => Math.min(10, current + 1))} aria-label="Acercar">+</button>
        <button onClick={() => setZoom((current) => Math.max(4, current - 1))} aria-label="Alejar">−</button>
        <button className="reset-map" onClick={() => { setCenter(BOLIVIA_CENTER); setZoom(5); }}>Bolivia</button>
      </div>
      {!studies.length ? <div className="map-empty">El mapa está listo. Los estudios validados con coordenadas aparecerán aquí.</div> : null}
      <div className="map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a></div>
    </div>
  );
}

function Upload({ onCreate }: { onCreate: (study: Study) => void }) {
  const [draft, setDraft] = useState<StudyDraft>(emptyDraft);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function field<K extends keyof StudyDraft>(name: K, value: StudyDraft[K]) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (draft.endYear < draft.startYear) {
      setError("El año final no puede ser anterior al año inicial.");
      return;
    }
    if ((draft.latitude !== null && (draft.latitude < -90 || draft.latitude > 90)) || (draft.longitude !== null && (draft.longitude < -180 || draft.longitude > 180))) {
      setError("Las coordenadas están fuera del rango válido.");
      return;
    }
    onCreate(createStudy(draft));
    setDraft(emptyDraft);
    setError("");
    setSubmitted(true);
  }

  if (submitted) return <section className="page"><div className="success-state"><span>✓</span><h1>Estudio enviado a revisión</h1><p>El registro permanecerá oculto hasta que una persona autorizada valide los datos y la fuente.</p><button className="primary" onClick={() => setSubmitted(false)}>Cargar otro estudio</button></div></section>;

  return (
    <section className="page narrow-page">
      <PageTitle eyebrow="Aporte colaborativo" title="Incorporar investigación" description="Registra información verificable. Ningún estudio se publica automáticamente." />
      <div className="prototype-banner"><span>IA</span><div><strong>Extracción asistida desde PDF</strong><p>Prototipo previsto. En esta versión la carga es manual para asegurar revisión y trazabilidad.</p></div></div>
      <form className="study-form" onSubmit={submit}>
        <FormSection title="1. Identificación"><TextField label="Título del estudio" required value={draft.title} onChange={(v) => field("title", v)} /><div className="form-row"><TextField label="Autores" required value={draft.authors} onChange={(v) => field("authors", v)} /><TextField label="Institución" required value={draft.institution} onChange={(v) => field("institution", v)} /></div></FormSection>
        <FormSection title="2. Ubicación y periodo"><div className="form-row"><TextField label="Localidad" required value={draft.locality} onChange={(v) => field("locality", v)} /><TextField label="Cuenca" required value={draft.basin} onChange={(v) => field("basin", v)} /></div><div className="form-row four"><NumberField label="Año inicial" value={draft.startYear} onChange={(v) => field("startYear", v ?? new Date().getFullYear())} /><NumberField label="Año final" value={draft.endYear} onChange={(v) => field("endYear", v ?? new Date().getFullYear())} /><NumberField label="Latitud" step="any" required={false} value={draft.latitude} onChange={(v) => field("latitude", v)} /><NumberField label="Longitud" step="any" required={false} value={draft.longitude} onChange={(v) => field("longitude", v)} /></div></FormSection>
        <FormSection title="3. Evidencia científica"><div className="form-row"><TextField label="Matriz" required value={draft.matrix} placeholder="Agua, sedimento, peces…" onChange={(v) => field("matrix", v)} /><TextField label="Especies" value={draft.species} onChange={(v) => field("species", v)} /></div><div className="form-row"><TextField label="Resultado reportado" required value={draft.result} onChange={(v) => field("result", v)} /><TextField label="Unidad" required value={draft.unit} onChange={(v) => field("unit", v)} /></div><TextField label="Metodología" required value={draft.methodology} onChange={(v) => field("methodology", v)} /><TextField label="Fuente original (URL)" type="url" required value={draft.sourceUrl} onChange={(v) => field("sourceUrl", v)} /></FormSection>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <div className="form-submit"><p>Al enviar confirmas que la información proviene de la fuente indicada.</p><button className="primary" type="submit">Enviar a revisión →</button></div>
      </form>
    </section>
  );
}

function Intelligence({ studies }: { studies: Study[] }) {
  const valid = studies.filter((study) => study.status === "validated");
  const dimensions = [
    { label: "Territorios", values: unique(valid.map((s) => s.locality)) },
    { label: "Matrices", values: unique(valid.map((s) => s.matrix)) },
    { label: "Cuencas", values: unique(valid.map((s) => s.basin)) },
    { label: "Especies", values: unique(valid.flatMap((s) => s.species.split(",").map((x) => x.trim())).filter(Boolean)) },
  ];
  const possibleMatches = useMemo(() => {
    const pairs: Array<[Study, Study]> = [];
    valid.forEach((study, index) => valid.slice(index + 1).forEach((other) => {
      if (study.basin === other.basin && study.matrix === other.matrix && overlap(study.startYear, study.endYear, other.startYear, other.endYear)) pairs.push([study, other]);
    }));
    return pairs;
  }, [valid]);

  return (
    <section className="page">
      <PageTitle eyebrow="Lectura del catálogo" title="Inteligencia científica" description="Señales para orientar la revisión. Los resultados describen únicamente los registros disponibles en Hermes." />
      <div className="notice"><strong>Cómo interpretar esta sección</strong><p>Una coincidencia es una señal para revisión humana. No demuestra que dos investigaciones sean duplicadas.</p></div>
      <div className="coverage-grid">{dimensions.map((item) => <article key={item.label}><span>{item.values.length}</span><h3>{item.label}</h3><p>{item.values.slice(0, 4).join(" · ") || "Sin cobertura registrada"}</p></article>)}</div>
      <div className="analysis-grid"><article className="analysis-card"><div className="analysis-title"><span>◎</span><div><h2>Cobertura del catálogo</h2><p>Dimensiones con evidencia validada</p></div></div>{valid.length ? <div className="bar-list">{dimensions.map((item) => <div key={item.label}><label><span>{item.label}</span><b>{item.values.length}</b></label><span><i style={{ width: `${Math.min(100, item.values.length * 20)}%` }} /></span></div>)}</div> : <ScientificEmpty compact />}</article><article className="analysis-card"><div className="analysis-title"><span>≈</span><div><h2>Posibles coincidencias</h2><p>Misma cuenca, matriz y periodos solapados</p></div></div>{possibleMatches.length ? <ul className="match-list">{possibleMatches.map(([a, b]) => <li key={`${a.id}-${b.id}`}><strong>{a.title}</strong><span>puede coincidir con</span><strong>{b.title}</strong></li>)}</ul> : <p className="compact-empty">No se detectaron señales de coincidencia en los estudios validados.</p>}</article></div>
    </section>
  );
}

function Institutional({ studies, onStatus }: { studies: Study[]; onStatus: (id: string, status: "validated" | "rejected") => void }) {
  const pending = studies.filter((study) => study.status === "pending");
  return (
    <section className="page">
      <PageTitle eyebrow="Módulo institucional" title="Revisión y gobernanza" description="Cola local de revisión para demostrar el flujo de publicación responsable." />
      <div className="prototype-banner"><span>Demo</span><div><strong>Control de acceso</strong><p>Esta pantalla representa el rol revisor. La autenticación y los perfiles institucionales se conectarán al desplegar Supabase.</p></div></div>
      <div className="review-header"><h2>Estudios pendientes</h2><span>{pending.length}</span></div>
      {pending.length ? <div className="review-list">{pending.map((study) => <article key={study.id}><div><small>{study.institution} · {study.basin}</small><h3>{study.title}</h3><p>{study.authors} · Fuente: <a href={study.sourceUrl} target="_blank" rel="noreferrer">abrir ↗</a></p></div><div><button className="reject" onClick={() => onStatus(study.id, "rejected")}>Rechazar</button><button className="approve" onClick={() => onStatus(study.id, "validated")}>Validar y publicar</button></div></article>)}</div> : <div className="empty-state"><span>✓</span><h3>No hay estudios pendientes</h3><p>Los nuevos aportes aparecerán aquí para revisión.</p></div>}
    </section>
  );
}

function Community() {
  return (
    <section className="community-page topo-bg">
      <div className="community-hero"><p className="eyebrow">Hermes / Comunidad</p><h1>Conoce tu territorio</h1><p>Un espacio preparado para compartir información revisada, clara y útil para cada comunidad.</p><label>Idioma<select defaultValue="es" aria-label="Seleccionar idioma"><option value="es">Castellano</option><option disabled>Lenguas originarias · contenido pendiente de validación</option></select></label></div>
      <div className="community-options"><button><span>◌</span><strong>Mercurio y peces</strong><small>Contenido en preparación</small></button><button><span>⌖</span><strong>Información sobre mi río</strong><small>Requiere datos territoriales validados</small></button><button><span>◇</span><strong>Prevención y protección</strong><small>Material pendiente de revisión experta</small></button><button disabled><span>♫</span><strong>Escuchar contenidos</strong><small>Audios todavía no disponibles</small></button></div>
      <div className="community-note"><span>i</span><p>Las traducciones, audios y recomendaciones se publicarán solo cuando hayan sido revisados por especialistas y representantes de las comunidades.</p></div>
    </section>
  );
}

function ScientificEmpty({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? "compact-empty scientific-empty" : "empty-state scientific-empty"}><span>⌁</span>{!compact ? <h3>El catálogo espera datos verificados</h3> : null}<p>No hay investigaciones validadas que coincidan. Carga estudios reales y apruébalos desde el módulo institucional.</p></div>;
}

function PageTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="page-title"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>;
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="select-field"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}><option value="">Todos</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset><legend>{title}</legend>{children}</fieldset>;
}

function TextField({ label, value, onChange, required = false, placeholder, type = "text" }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; placeholder?: string; type?: string }) {
  return <label className="form-field"><span>{label}{required ? " *" : ""}</span><input type={type} required={required} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /></label>;
}

function NumberField({ label, value, onChange, step = "1", required = true }: { label: string; value: number | null; onChange: (value: number | null) => void; step?: string; required?: boolean }) {
  return <label className="form-field"><span>{label}{required ? " *" : ""}</span><input type="number" step={step} required={required} value={value ?? ""} onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))} /></label>;
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function overlap(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return Math.max(aStart, bStart) <= Math.min(aEnd, bEnd);
}

