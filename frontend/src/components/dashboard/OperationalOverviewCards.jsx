import {ClipboardList,Truck,PackageCheck,Recycle} from "lucide-react";
import { createElement, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { apiRequest } from "../../services/apiClient";
import { unitsLabel, dateLabel } from "../reports/reportModel";
export default function OperationalOverviewCards({ refresh, aside }) {
  const detailsRef=useRef(null);
  function openSection(value){setSection(value);detailsRef.current?.focus({preventScroll:true});detailsRef.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});}
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [revision, setRevision] = useState(0),
    [section, setSection] = useState("pending");
  useEffect(() => {
    let alive = true;
    const abort = new AbortController();
    setLoading(true);
    setError("");
    apiRequest("/dashboard/operations", { signal: abort.signal, suppressReadNotice: true })
      .then((r) => {
        if (alive) setData(r.data);
      })
      .catch((e) => {
        if (alive)
          setError(e.message || "Não foi possível atualizar a operação.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      abort.abort();
    };
  }, [refresh, revision]);
  if (!data)
    return (
      <section
        role={error ? "alert" : "status"}
        className={`card p-4 mb-4 ${error ? "text-danger" : ""}`}
      >
        {error || "Consultando pendências e operações…"}
        {error && (
          <button
            className="btn btn-outline-secondary"
            onClick={() => setRevision((n) => n + 1)}
          >
            Tentar novamente
          </button>
        )}
      </section>
    );
  const cards = [
    {
      label: "Solicitações pendentes",icon:ClipboardList,tone:"amber",
      value: data.requested,
      description: `${data.requestSources.schedules} agendamento(s) · ${data.requestSources.pevPoints} PEV(s) · ${data.requestSources.extraOrders} O.C.(s)`,
      action: () => openSection("pending"),
      labelAction: "Ver pendências",
    },
    {
      label: "Operações em campo",icon:Truck,tone:"blue",
      value: data.inProgress,
      description: data.fieldSources
        ? `${data.fieldSources.fixedRoutes} rota(s) fixa(s) · ${data.fieldSources.otherRoutes} outra(s) rota(s) · ${data.fieldSources.collections} coleta(s) individual(is) em campo`
        : `${data.scheduled} ponto(s) aguardando saída`,
      action: () => openSection("field"),
      labelAction: "Ver operação",
    },
    {
      label: "Aguardando recebimento",icon:PackageCheck,tone:"teal",
      value: data.awaitingReceipt,
      description: "Coletas realizadas em campo, ainda não recebidas",
      href: "/collected-waste?stage=receipt",
    },
    {
      label: "Aguardando destinação",icon:Recycle,tone:"green",
      value: data.pendingDestination,
      description: `${data.pendingEntries} entrada(s) · ${Object.values(data.pendingUnits).some((v) => v > 0) ? unitsLabel(data.pendingUnits) + " em saldo" : "saldo em movimentação intermediária"}${data.intermediateEntries ? " · " + data.intermediateEntries + " intermediária(s)" : ""}`,
      href: "/collected-waste?stage=destination",
    },
  ];
  return (
    <>
      {error&&<p role="alert" className="alert alert-warning">{error} Exibindo a última consulta válida, de {dateLabel(data.generatedAt)}.</p>}
      <section
        className="dashboard-kpis mb-3"
        aria-label="Situação atual da operação"
      >
        {cards.map(({icon:Icon,...c}) => (
          <article className={`card dashboard-operational-kpi dashboard-tone--${c.tone}`} key={c.label}>
            <span className="dashboard-kpi-icon">{createElement(Icon,{size:21,'aria-hidden':true})}</span>
            <h2>{c.label}</h2>
            <strong className="dashboard-kpi-value">{c.value}</strong>
            <p>{c.description}</p>
            {c.href ? (
              <Link className="btn btn-sm btn-outline-success align-self-start mt-auto" to={c.href}>Abrir gestão →</Link>
            ) : (
              <button
                className="btn btn-sm btn-outline-success align-self-start mt-auto"
                onClick={c.action}
              >
                {c.labelAction} →
              </button>
            )}
          </article>
        ))}
      </section>
      <p className="small text-muted">
        {loading
          ? "Atualizando operação…"
          : "Operação atualizada em " + dateLabel(data.generatedAt)}{" "}
        · Pendências atuais, independentes do período dos gráficos.
      </p>
      {data.reviewPending > 0 && (
        <p className="alert alert-light">
          <strong>
            {data.reviewPending} coleta(s) aguardando conferência.
          </strong>{" "}
          <Link className="btn btn-sm btn-outline-success align-self-center" to="/collected-waste?stage=review">Abrir conferência</Link>
        </p>
      )}
      <div className={aside?"dashboard-operation-grid":""}>
      <section ref={detailsRef} tabIndex={-1} className="card p-3 mb-4 dashboard-operation-details" aria-label="Detalhes da operação">
        <div className="dashboard-card-heading"><div><span className="dashboard-section-label">PRÓXIMAS AÇÕES</span><h2>Atendimento e campo</h2></div></div>
        <div
          className="waste-tabs"
          role="group"
          aria-label="Detalhes da operação"
        >
          <button
            aria-pressed={section === "pending"}
            className={`btn btn-sm ${section === "pending" ? "btn-success" : "btn-outline-secondary"}`}
            onClick={() => setSection("pending")}
          >
            Pendências de atendimento
          </button>
          <button
            aria-pressed={section === "field"}
            className={`btn btn-sm ${section === "field" ? "btn-success" : "btn-outline-secondary"}`}
            onClick={() => setSection("field")}
          >
            Em campo
          </button>
        </div>
        {section === "pending" ? (
          data.pending.length ? (
            <ul className="list-group list-group-flush">
              {data.pending.map((t) => (
                <li
                  className="list-group-item d-flex justify-content-between gap-3 flex-wrap"
                  key={t.kind + t.id}
                >
                  <div>
                    <strong>{t.name}</strong>
                    <small className="d-block text-muted">
                      {t.kind} · {dateLabel(t.date)}
                    </small>
                  </div>
                  <Link
                    to={t.href}
                    className="btn btn-sm btn-outline-success align-self-center flex-shrink-0"
                    aria-label={`Analisar ${t.kind.toLocaleLowerCase("pt-BR")} de ${t.name}`}
                  >
                    Analisar
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted mb-0">
              Nenhum pedido aguardando atendimento.
            </p>
          )
        ) : data.field.length ? (
          <ul className="list-group list-group-flush">
            {data.field.map((c) => (
              <li
                className="list-group-item d-flex justify-content-between gap-3 flex-wrap"
                key={(c.kind || "COLLECTION") + c.id}
              >
                <div>
                  <strong>
                    {c.kind === "ROUTE"
                      ? c.name
                      : c.bin?.name ||
                        c.bin?.binId ||
                        c.generator?.name ||
                        "Coleta avulsa"}
                  </strong>
                  <small className="d-block text-muted">
                    {c.kind === "ROUTE"
                      ? `${c.points - c.remainingPoints} de ${c.points} visitas encerradas`
                      : c.collector?.name || "Catador não informado"}{" "}
                    · {c.vehicle?.plate || "Sem veículo"} ·{" "}
                    {c.kind === "ROUTE"
                      ? c.driver?.name || "Motorista não informado"
                      : c.route?.name || "Sem rota"}
                  </small>
                </div>
                <Link className="btn btn-sm btn-outline-success align-self-center"
                  to={
                    c.href || `/waste-list?coleta=${encodeURIComponent(c.id)}`
                  }
                >
                  {c.kind === "ROUTE" ? "Acompanhar rota" : "Acompanhar coleta"}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted mb-0">
            Nenhuma operação em campo.{" "}
            <Link className="btn btn-sm btn-outline-success align-self-center" to="/waste-list?status=PENDING">
              Ver {data.scheduled} pontos aguardando saída
            </Link>
          </p>
        )}
        {section==="pending"&&data.requested>data.pending.length&&<p className="small text-muted mt-3 mb-0">Exibidas {data.pending.length} de {data.requested} pendências. Consulte as listas completas de solicitações, ordens extras e PEVs.</p>}
        {section==="field"&&data.inProgress>data.field.length&&<p className="small text-muted mt-3 mb-0">Exibidas {data.field.length} de {data.inProgress} operações. Use os acessos abaixo para ver todas.</p>}
        {section === "field" && (
          <div className="small text-muted mt-3">
            <p className="mb-2">
              Cada rota iniciada conta uma operação até seu encerramento; seus
              pontos não são contados novamente.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-sm btn-outline-success" to="/waste-list?tipo=normal&emCampo=true">
                Coletas normais em campo
              </Link>
              <Link className="btn btn-sm btn-outline-success" to="/waste-list?tipo=fixed&emCampo=true">
                Rotas fixas em campo
              </Link>
            </div>
          </div>
        )}
      </section>
      {aside}
      </div>
    </>
  );
}
