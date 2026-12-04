import { useRef, useState } from "react";
import { Link } from "react-router";
import { apiRequest } from "../../services/apiClient";
import { getCollectionById } from "../../services/collectionService";
import {
  collectionEntries,
  entryDisposition,
} from "../../utils/materialDisposition";
import { receivingWorkflow } from "../../utils/receivingWorkflow";
import {
  quantity,
  generatorName,
  location,
  COLLECTION_STAGES,
  dateLabel,
  collectionDateLabel,
  materials,
  canReceiveMixedBag,
} from "../../utils/collectionWorkspace";
import CollectionStageActions from "./CollectionStageActions";
import CollectionQuantityReview from "./CollectionQuantityReview";
import CollectionInitialWeigh from "./CollectionInitialWeigh";
import CollectionTeam from "./CollectionTeam";
import CollectionIncidents from "./CollectionIncidents";
import MaterialDestinations from "../waste/MaterialDestinations";
import WasteDestinationModal from "../waste/WasteDestinationModal";
import "./receivingWorkflow.css";
export default function CollectionWorkflow({
  collection: c,
  onChange,
  onBusy,
}) {
  const flow = receivingWorkflow(c),
    entries = collectionEntries(c);
  const signature = JSON.stringify([
    c.id,
    c.status,
    c.quantityReviewVersion,
    c.allocationVersion,
    c.allocationQuantityVersion,
    entries.map((e) => [e.id, e.remainingQuantity, e.destinations?.length]),
    c.incidents?.map((i) => i.status),
  ]);
  const [view, setView] = useState(null),
    [destination, setDestination] = useState(null),
    [stale, setStale] = useState(false),
    [error, setError] = useState(""),
    [receiving, setReceiving] = useState(false),
    [working, setWorking] = useState(false),
    [confirmed, setConfirmed] = useState(false);
  const reportBusy = (value) => {
    setWorking(value);
    onBusy?.(value);
  };
  const guard = useRef(false);
  const current = view?.signature === signature ? view.step : flow.current;
  const actualIndex = flow.steps.findIndex((s) => s.id === flow.current);
  async function refresh() {
    const r = await getCollectionById(c.id);
    if (!r.collection?.id)
      throw Error("Atualize os detalhes para conferir a operação.");
    onChange(r.collection);
    setStale(false);
    setError("");
  }
  async function arrive(e) {
    e.preventDefault();
    if (guard.current || !confirmed) return;
    guard.current = true;
    setReceiving(true);
    reportBusy(true);
    setError("");
    try {
      await apiRequest(`/material-intakes/${encodeURIComponent(c.id)}/arrive`, {
        method: "POST",
        body: {},
      });
      await refresh();
    } catch (e) {
      setError(e.error || e.message);
    } finally {
      guard.current = false;
      setReceiving(false);
      reportBusy(false);
    }
  }
  if (c.intakeKind === "MIXED_BAG") return <section className="receiving-workflow">
    <h3>Material em Triagem e bags</h3>
    <p>Esta coleta está vinculada a um recebimento de bags. Faça as pesagens e acompanhe os lotes na triagem, mantendo o mesmo registro de origem.</p>
    <Link className="btn btn-success" to={c.intakeOrigin?.mixedBagId ? `/mixed-bags/${encodeURIComponent(c.intakeOrigin.mixedBagId)}` : "/mixed-bags"}>Acompanhar triagem e lotes</Link>
  </section>;
  return (
    <section className="receiving-workflow" aria-label="Passos do recebimento">
      <div className="receiving-origin mb-3">
        <strong>
          {c.intakeOrigin?.name ||
            (c.extraOrder && !c.generator && !c.bin && !c.routePoint
              ? "Origem da coleta extra"
              : generatorName(c))}
        </strong>
        <p className="small mb-1">
          {c.intakeOrigin?.address || c.schedule?.pickupAddress || location(c)}
        </p>
        <span className="badge text-bg-light">
          {COLLECTION_STAGES[c.status] || "Situação não disponível"}
        </span>
      </div>
      <div className="receiving-next" role="status">
        <span className="small">
          {["done", "cancelled", "field"].includes(flow.current)
            ? "Situação atual"
            : "Próximo passo"}
        </span>
        <h3>{flow.title}</h3>
        <p>{flow.description}</p>
      </div>
      {stale && (
        <div role="alert" className="alert alert-warning">
          O encaminhamento foi confirmado, mas o saldo atualizado não pôde ser
          consultado. Atualize antes de continuar.
          <button
            type="button"
            className="btn btn-outline-success ms-2"
            disabled={receiving}
            onClick={async () => {
              setReceiving(true);
              reportBusy(true);
              try {
                await refresh();
              } catch {
                setError(
                  "Não foi possível atualizar. O registro enviado foi preservado.",
                );
              } finally {
                setReceiving(false);
                reportBusy(false);
              }
            }}
          >
            Atualizar atendimento
          </button>
        </div>
      )}
      {c.intakeOrigin?.performedBy === "COOPERATIVE" && <div className="alert alert-info">
        <strong>{c.intakeOrigin.historical ? "Registro retroativo pelo painel · estoque atualizado" : "Coleta efetuada pela cooperativa · sem aprovação de ordem extra"}</strong>
        <p className="mb-1">Coletada em {collectionDateLabel(c)} · Registrada por {c.intakeOrigin.registeredByName || "Cooperativa"}</p>
        {c.intakeOrigin.historical && <div className="my-2"><p className="mb-1">Lançada em {dateLabel(c.createdAt,true)} · Entrada na cooperativa: {collectionDateLabel(c,"receivedAt")}</p><p className="mb-1">Referência: {c.intakeOrigin.historicalReference||"Não informada"}</p><p className="mb-1">Justificativa: {c.intakeOrigin.historicalReason}</p>{c.intakeOrigin.historicalDuplicateJustification&&<p>Conferência de registro semelhante: {c.intakeOrigin.historicalDuplicateJustification}</p>}</div>}
        {c.intakeOrigin.team && <p className="mb-1">Equipe informada: {c.intakeOrigin.team}</p>}
        <small>{c.intakeOrigin.historical ? "Materiais anteriores já separados e pesados. Entrada no estoque registrada pelo painel, sem novo recebimento pendente." : c.intakeOrigin.completedInField ? "Pesagem e conferência concluídas pelo administrador. Os lotes abaixo já foram gerados no estoque; nenhuma repetição da operação é necessária na sede." : "Sem atribuição automática de produção individual. Esta coleta aguarda tratamento na sede e ainda não gerou lotes."}</small>
        {!!c.intakeOrigin.fieldStockLots?.length && <ul className="mt-2 mb-0">{c.intakeOrigin.fieldStockLots.map(l => <li key={l.id}><Link to={`/waste-stock/lots/${encodeURIComponent(l.id)}/edit`}>{l.code}</Link> · {l.name} · {quantity(l.quantity,l.unit)} registrada(s)</li>)}</ul>}
      </div>}
      {c.intakeKind === "DIRECT" && c.generatorId && <p className="alert alert-info">Material entregue diretamente pelo gerador na cooperativa.</p>}
      {(c.intakeOrigin?.description || c.intakeOrigin?.catalogMaterials?.length > 0) && <div className="alert alert-light border">
        <strong>Materiais informados na coleta</strong>
        {!!c.intakeOrigin?.catalogMaterials?.length && <p className="mb-1">{c.intakeOrigin.catalogMaterials.map(m => m.name).join(", ")}</p>}
        {c.intakeOrigin?.description && <p className="mb-1">{c.intakeOrigin.description}</p>}
        {!c.quantityReviewVersion && !!c.collectionMaterials?.length && <ul className="mb-1">{materials(c).map(m => <li key={m.id}>{m.name}: {m.value == null ? "Quantidade a conferir" : quantity(m.value, m.unit)}</li>)}</ul>}
        <small>Identificação preliminar. As quantidades são registradas na pesagem e conferência.</small>
      </div>}
      {canReceiveMixedBag(c) && <div className="alert alert-light border">
        <strong>O material chegou misturado em bags?</strong>
        <p className="mb-2">Registre o peso bruto e a tara em Triagem e bags, selecionando esta coleta pelo código #{String(c.id).slice(-8).toUpperCase()}. A triagem formará os lotes por material. Não crie uma segunda entrada para o mesmo material.</p>
        <Link className="btn btn-sm btn-outline-success" to="/mixed-bags">Abrir Triagem e bags</Link>
      </div>}
      <fieldset
        disabled={stale || receiving || working}
        style={{ minWidth: 0 }}
      >
        <nav aria-label="Etapas do recebimento" className="receiving-steps">
          {flow.steps.map((step, i) => (
            <button
              type="button"
              key={step.id}
              className={current === step.id ? "active" : ""}
              aria-current={current === step.id ? "step" : undefined}
              disabled={
                receiving ||
                !!destination ||
                flow.current === "cancelled" ||
                flow.current === "field" ||
                (flow.current !== "done" &&
                  (actualIndex < 0 || i > actualIndex))
              }
              onClick={() => setView({ signature, step: step.id })}
            >
              <span>{i + 1}</span>
              {step.label}
            </button>
          ))}
        </nav>
        {current !== flow.current && (
          <button
            type="button"
            className="btn btn-sm btn-outline-success mb-3"
            onClick={() => setView(null)}
          >
            Voltar ao próximo passo
          </button>
        )}
        {current === "receipt" &&
          (c.intakeKind &&
          ["PENDING", "IN_PROGRESS", "COLLECTED"].includes(c.status) ? (
            <form onSubmit={arrive}>
              <label className="d-flex gap-2 mb-3">
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={receiving}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                Conferi a chegada física do material.
              </label>
              <button
                className="btn btn-success"
                disabled={!confirmed || receiving}
              >
                Confirmar chegada à cooperativa
              </button>
            </form>
          ) : c.status === "COLLECTED" ? (
            <CollectionStageActions
              collection={c}
              onChange={onChange}
              onBusy={reportBusy}
            />
          ) : (
            <p>Recebimento já registrado.</p>
          ))}
        {current === "weigh" &&
          (c.intakeKind && !c.collectionMaterials?.length ? (
            <CollectionInitialWeigh
              collection={c}
              onChange={async () => refresh()}
              onBusy={reportBusy}
            />
          ) : (
            <CollectionQuantityReview
              collection={c}
              onChange={onChange}
              onBusy={reportBusy}
            />
          ))}
        {current === "team" && (
          <CollectionTeam
            collection={c}
            onChange={onChange}
            onBusy={reportBusy}
          />
        )}
        {current === "incidents" && (
          <CollectionIncidents
            collection={c}
            onChange={onChange}
            onBusy={reportBusy}
          />
        )}
        {current === "review" && (
          <p role="alert">
            Entradas dos materiais não disponíveis. Use “Atualizar detalhes”.
            Nenhuma conclusão será feita automaticamente.
          </p>
        )}
        {["destination", "done"].includes(current) && (
          <div>
            <h3 className="fs-18">Encaminhamento dos materiais</h3>
            {!entries.length && (
              <p>Consulte o histórico da coleta para verificar os registros.</p>
            )}
            {entries.map((e) => {
              const progress = entryDisposition(e);
              return (
                <article className="receiving-material" key={e.id}>
                  <strong>{e.materialNameSnapshot}</strong>
                  <p className="small mb-2">
                    {progress.label} · Sem encaminhamento:{" "}
                    {quantity(progress.remaining, e.unit)}
                  </p>
                  {["RECEIVED", "SORTING"].includes(c.status) &&
                    c.quantityReviewVersion > 0 &&
                    progress.remaining > 0 && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => {
                          setDestination({ ...e, collection: c });
                          reportBusy(true);
                        }}
                      >
                        Encaminhar {e.materialNameSnapshot}
                      </button>
                    )}
                  {progress.followUp > 0 && (
                    <div className="d-flex gap-2 flex-wrap mt-2">
                      {[
                        ...new Set(
                          (e.destinations || [])
                            .filter(
                              (d) =>
                                d.status !== "CANCELLED" &&
                                d.type === "STOCK" &&
                                (d.stockLotId || d.stockLot?.id) &&
                                (!d.stockLot ||
                                  Number(d.stockLot.availableQuantity) > 0),
                            )
                            .map((d) => d.stockLotId || d.stockLot.id),
                        ),
                      ].map((id) => (
                        <Link
                          key={id}
                          className="btn btn-sm btn-success"
                          to={`/waste-stock/lots/${encodeURIComponent(id)}/edit`}
                        >
                          Acompanhar lote de estoque
                        </Link>
                      ))}
                      {(e.destinations || []).some(
                        (d) =>
                          d.status !== "CANCELLED" &&
                          ["TRIAGE", "RESERVATION"].includes(d.type),
                      ) && (
                        <Link
                          className="btn btn-sm btn-outline-success"
                          to={`/waste-destinations?entryId=${encodeURIComponent(e.id)}`}
                        >
                          Atualizar destino do material
                        </Link>
                      )}
                    </div>
                  )}
                  <MaterialDestinations entry={e} compact showActions />
                </article>
              );
            })}
          </div>
        )}
        {current === "complete" && (
          <>
            <CollectionStageActions
              collection={c}
              onChange={onChange}
              onBusy={reportBusy}
            />
            <p className="small text-muted">
              Concluir a coleta não encerra lotes em estoque, triagem ou
              reserva. Esses materiais continuam acompanhados em seus registros.
            </p>
          </>
        )}
        {current !== "bags" && <details className="mt-3">
          <summary>Outras consultas e ajustes</summary>
          <div className="mt-3">
            {current !== "weigh" && (
              <CollectionQuantityReview
                collection={c}
                onChange={onChange}
                onBusy={reportBusy}
              />
            )}
            {["RECEIVED", "SORTING"].includes(c.status) &&
              flow.current !== "complete" && (
                <CollectionStageActions
                  collection={c}
                  onChange={onChange}
                  onBusy={reportBusy}
                />
              )}
            {current !== "incidents" && (
              <CollectionIncidents
                collection={c}
                onChange={onChange}
                onBusy={reportBusy}
              />
            )}

            <Link
              to={`/service-orders?collectionId=${encodeURIComponent(c.id)}`}
              className="btn btn-sm btn-outline-secondary"
            >
              O.S. e documentos
            </Link>
          </div>
        </details>}
        {!!error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
      </fieldset>
      <WasteDestinationModal
        open={!!destination}
        entry={destination}
        onClose={() => {
          setDestination(null);
          reportBusy(false);
        }}
        onSuccess={async () => {
          try {
            await refresh();
          } catch {
            setError(
              "Encaminhamento enviado. Atualize os detalhes para conferir o saldo antes de repetir.",
            );
            setStale(true);
          }
        }}
      />
    </section>
  );
}
