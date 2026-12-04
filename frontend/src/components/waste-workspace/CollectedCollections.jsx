import MaterialDestinations from "../waste/MaterialDestinations";
import { entryDisposition } from "../../utils/materialDisposition";
import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getWasteCollections } from "../../services/wasteWorkspaceService";
import { useWasteResource } from "./useWasteResource";
import { WastePage, ResourceState, ExportButton } from "./WastePage";
import { Summary, WorkspacePagination } from "../collections/WorkspaceParts";
import {
  COLLECTION_STAGES,
  quantity,
  collectionDateLabel,
  shortId,
  materials,
} from "../../utils/collectionWorkspace";
import { downloadCsv } from "../../utils/wasteReports";
const stages = [
  ["all", "Todas"],
  ["receipt", "A receber"],
  ["review", "A conferir"],
  ["destination", "Destinação pendente"],
  ["ready", "A concluir"],
  ["follow-up", "Materiais em acompanhamento"],
  ["completed", "Coletas concluídas"],
  ["cancelled", "Canceladas"],
];
const units = (rows = [], field) => {
  const totals = new Map();
  for (const row of rows)
    totals.set(row.unit, (totals.get(row.unit) || 0) + Number(row[field] || 0));
  return (
    [...totals].map(([unit, value]) => quantity(value, unit)).join(" · ") || "0"
  );
};
export default function CollectedCollections({ editor, revision }) {
  const [params] = useSearchParams();
  const initial = {
      q: params.get("q") || "",
      stage: stages.some(([v]) => v === params.get("stage"))
        ? params.get("stage")
        : "all",
      origin: "",
      dateFrom: "",
      dateTo: "",
    },
    [draft, setDraft] = useState(initial),
    [filters, setFilters] = useState(initial),
    [page, setPage] = useState(1),
    [limit, setLimit] = useState(20),
    [expanded, setExpanded] = useState(null);
  const loader = useCallback(() => {
      void revision;
      return getWasteCollections({ ...filters, page, limit });
    }, [filters, page, limit, revision]),
    r = useWasteResource(loader),
    rows = r.data?.collections || [];
  function stage(value) {
    setFilters((v) => ({ ...v, stage: value }));
    setDraft((v) => ({ ...v, stage: value }));
    setPage(1);
    setExpanded(null);
  }
  const periodInvalid =
    draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo;
  return (
    <WastePage
      title="Resíduos Coletados"
      description="Confira o que chegou à cooperativa e encaminhe os materiais para a próxima etapa."
      actions={
        <>
          <ExportButton
            page
            disabled={r.loading || !!r.error || !rows.length}
            onClick={() =>
              downloadCsv(
                "katua-coletas-materiais-pagina.csv",
                [
                  "Coleta",
                  "Origem",
                  "Data",
                  "Etapa",
                  "Material",
                  "Conferido",
                  "Destinado",
                  "Saldo",
                  "Unidade",
                ],
                rows.flatMap((c) =>
                  c.collectionWasteEntries.map((e) => [
                    c.id,
                    c.intakeOrigin?.name || c.bin?.name || c.generator?.name || "Coleta extra / avulsa",
                    c.collectedAt,
                    COLLECTION_STAGES[c.status],
                    e.materialNameSnapshot,
                    e.collectedQuantity,
                    e.destinedQuantity,
                    e.remainingQuantity,
                    e.unit,
                  ]),
                ),
              )
            }
          />
          <button
            className="btn btn-outline-success"
            disabled={r.loading}
            onClick={r.refresh}
          >
            Atualizar entradas
          </button>
        </>
      }
    >
      <div className="waste-stage-filter mb-3"><label htmlFor="collected-stage">Etapa da coleta</label><select id="collected-stage" className="form-select" value={filters.stage} onChange={e=>stage(e.target.value)}>{stages.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></div>
      <Summary
        cards={[
          ["Coletas encontradas", r.data?.pagination.total ?? "—"],
          [
            "Quantidade registrada",
            r.data ? units(r.data.units, "collectedQuantity") : "—",
          ],
          [
            "A encaminhar",
            r.data ? units(r.data.units, "remainingQuantity") : "—",
          ],
        ]}
      />
      <form
        className="card p-3 mb-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!periodInvalid) {
            setFilters({ ...draft });
            setPage(1);
            setExpanded(null);
          }
        }}
      >
        <div className="row g-3">
          <div className="col-md-5">
            <label htmlFor="collected-search" className="form-label">
              Buscar origem, material, coleta ou solicitação
            </label>
            <input
              id="collected-search"
              className="form-control"
              type="search"
              placeholder="Nome, #código da coleta ou da solicitação"
              value={draft.q}
              onChange={(e) => setDraft((v) => ({ ...v, q: e.target.value }))}
            />
          </div>
          <div className="col-md-3">
            <label htmlFor="collected-origin" className="form-label">
              Origem
            </label>
            <select
              id="collected-origin"
              className="form-select"
              value={draft.origin}
              onChange={(e) =>
                setDraft((v) => ({ ...v, origin: e.target.value }))
              }
            >
              <option value="">Todas</option>
              <option value="PEV">PEVs</option>
              <option value="GENERATOR">Geradores</option>
              <option value="EXTRA">O.C.s extras</option>
              <option value="OTHER">Outras origens</option>
              <option value="COOPERATIVE">Coletas pela cooperativa</option>
            </select>
          </div>
          <div className="col-md-4 d-flex align-items-end">
            <details>
              <summary>Período da coleta</summary>
              <div className="d-flex gap-2 mt-2">
                <input
                  aria-label="Data inicial"
                  className="form-control"
                  type="date"
                  value={draft.dateFrom}
                  onChange={(e) =>
                    setDraft((v) => ({ ...v, dateFrom: e.target.value }))
                  }
                />
                <input
                  aria-label="Data final"
                  className="form-control"
                  type="date"
                  value={draft.dateTo}
                  onChange={(e) =>
                    setDraft((v) => ({ ...v, dateTo: e.target.value }))
                  }
                />
              </div>
            </details>
          </div>
        </div>
        {periodInvalid && (
          <p role="alert" className="text-danger">
            A data inicial deve ser anterior à final.
          </p>
        )}
        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-success" disabled={periodInvalid}>
            Aplicar filtros
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setDraft(initial);
              setFilters(initial);
              setPage(1);
            }}
          >
            Limpar filtros
          </button>
        </div>
      </form>
      {editor.notice && (
        <p role="status" className="alert alert-success">
          {editor.notice}
        </p>
      )}
      {editor.error && (
        <p role="alert" className="alert alert-danger">
          {editor.error}
        </p>
      )}
      <section className="card p-3">
        <ResourceState resource={r}>
          {!rows.length ? (
            <p className="p-3">Nenhuma coleta corresponde aos filtros.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle waste-compact-table">
                <thead>
                  <tr>
                    <th>Coleta / origem</th>
                    <th>Etapa e materiais</th>
                    <th>Saldo</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <CollectionRow
                      key={c.id}
                      c={c}
                      expanded={expanded === c.id}
                      toggle={() =>
                        setExpanded((v) => (v === c.id ? null : c.id))
                      }
                      destine={editor.open}
                      busy={editor.busy || r.loading || !!r.error}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {r.data && (
            <WorkspacePagination
              page={page}
              size={limit}
              total={r.data.pagination.total}
              onPage={setPage}
              onSize={(n) => {
                setLimit(n);
                setPage(1);
              }}
            />
          )}
        </ResourceState>
      </section>
      {editor.view}
    </WastePage>
  );
}
const entryLots = (entry) => [
  ...new Map(
    (entry.destinations || [])
      .filter(
        (destination) =>
          destination.status !== "CANCELLED" &&
          destination.type === "STOCK" &&
          (destination.stockLotId || destination.stockLot?.id),
      )
      .map((destination) => {
        const id = destination.stockLotId || destination.stockLot.id;
        return [
          id,
          {
            id,
            code: destination.stockLot?.code || destination.stockLot?.lotCode,
          },
        ];
      }),
  ).values(),
];
function CollectionRow({ c, expanded, toggle, destine, busy }) {
  const entries = c.collectionWasteEntries,
    preliminary = ["COLLECTED", "RECEIVED", "SORTING"].includes(c.status) && c.intakeOrigin?.performedBy === "COOPERATIVE" && !c.quantityReviewVersion,
    editable =
      ["RECEIVED", "SORTING"].includes(c.status) && c.quantityReviewVersion > 0;
  return (
    <>
      <tr>
        <td>
          <strong>
            {c.intakeOrigin?.name || c.bin?.name ||
              c.bin?.binId ||
              c.generator?.companyName ||
              c.generator?.name ||
              c.routePoint?.name ||
              c.schedule?.requestedBy?.displayName ||
              (c.extraOrder ? "Coleta extra" : "Coleta avulsa")}
          </strong>
          <small className="d-block text-muted">
            Coleta #{shortId(c.id)} · {collectionDateLabel(c)}
          </small>
          {c.scheduleId && (
            <small className="d-block text-muted">
              Solicitação #{shortId(c.scheduleId)}
            </small>
          )}
          <small>
            {c.intakeOrigin?.performedBy === "COOPERATIVE" ? `Cooperativa · ${c.intakeOrigin.registeredByName || "Registro da equipe"}` : c.collector?.name || "Responsável não informado"}
            {c.route?.name ? " · " + c.route.name : ""}
          </small>
        </td>
        <td>
          <span className="badge text-bg-light">
            {c.intakeOrigin?.historical ? "Registro retroativo · estoque registrado" : c.intakeOrigin?.completedInField ? "Concluída no app · estoque registrado" : COLLECTION_STAGES[c.status]}
          </span>
          <small className="d-block text-primary">
            {c.intakeKind === "MIXED_BAG" || c.intakeOrigin?.processingMode === "MIXED_BAG" ? "Sede: acompanhar Triagem e bags" : preliminary ? (c.status === "COLLECTED" ? "Confirmar chegada e conferir os materiais" : "Pesar e conferir os materiais recebidos") : !entries.length ? "Materiais aguardando identificação e pesagem" : entries.some((e) => entryDisposition(e).followUp > 0)
              ? "Materiais em acompanhamento"
              : entries.every((e) => Number(e.remainingQuantity) <= 0)
                ? "Etapa dos materiais finalizada"
                : "Há material sem encaminhamento"}
          </small>
          <small className="d-block">
            {entries.length} material(is) ·{" "}
            {c.quantityReviewVersion
              ? "Conferência registrada"
              : "Conferência pendente"}
          </small>
        </td>
        <td>
          <strong>{c.intakeKind === "MIXED_BAG" && !c.quantityReviewVersion ? "A triar nas bags" : preliminary ? "A conferir na sede" : units(entries, "remainingQuantity")}</strong>
          {!preliminary && entries.length > 0 && entries.every((entry) => Number(entry.remainingQuantity) <= 0) &&
            entries.map((entry) => (
              <MaterialDestinations key={entry.id} entry={entry} compact />
            ))}
        </td>
        <td>
          <div className="d-flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              disabled={busy}
              onClick={toggle}
            >
              {expanded ? "Recolher materiais" : "Ver materiais"}
            </button>
            <Link
              className="btn btn-sm btn-success"
              to={`/waste-list?coleta=${encodeURIComponent(c.id)}`}
            >
              {c.intakeOrigin?.completedInField ? "Ver lotes e movimentações" : c.status === "COMPLETED"
                ? "Acompanhar materiais"
                : c.status === "CANCELLED"
                  ? "Consultar registro"
                  : "Continuar atendimento"}
            </Link>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={4}>
            <div className="waste-material-cards">
              {preliminary && <div className="alert alert-info">
                <strong>Materiais informados em campo · sem estoque gerado</strong>
                <p>{c.intakeOrigin.description || "Confira a identificação e a pesagem na sede."}</p>
                <ul>{materials(c).map(m => <li key={m.id}>{m.name}: {m.value == null ? "Quantidade a conferir" : quantity(m.value, m.unit)}</li>)}</ul>
                {!c.collectionMaterials?.length && <p>Sem quantidades por material. Abra Continuar atendimento para registrar o recebimento e a pesagem.</p>}
              </div>}

              {!preliminary && entries.map((e) => (
                <article className="border rounded p-3" key={e.id}>
                  <strong>{e.materialNameSnapshot}</strong>
                  <div className="small mt-2">
                    Registrado: {quantity(e.collectedQuantity, e.unit)} ·
                    Alocado em movimentações:{" "}
                    {quantity(e.destinedQuantity, e.unit)}
                  </div>
                  <p className="mb-2">
                    Saldo:{" "}
                    <strong>{quantity(e.remainingQuantity, e.unit)}</strong>
                  </p>
                  {entryDisposition(e).followUp > 0 && (
                    <p className="small text-warning">
                      Material em acompanhamento:{" "}
                      {quantity(entryDisposition(e).followUp, e.unit)}. Continue
                      nas destinações ou no lote de estoque.
                    </p>
                  )}
                  <MaterialDestinations entry={e} showActions={false} />
                  <div className="d-flex align-items-center gap-2 flex-wrap mt-3">
                    <button
                      className="btn btn-sm btn-success"
                      disabled={
                        busy || !editable || Number(e.remainingQuantity) <= 0
                      }
                      onClick={() => destine(e)}
                      title={
                        !editable
                          ? "Confirme o recebimento e a conferência antes de destinar"
                          : "Registrar movimentação"
                      }
                    >
                      Destinar
                    </button>
                    {entryLots(e).map((lot) => (
                      <Link
                        className="btn btn-sm btn-outline-success"
                        key={lot.id}
                        to={`/waste-stock/lots/${lot.id}/edit`}
                      >
                        {entryLots(e).length > 1
                          ? `Ver lote ${lot.code || shortId(lot.id)}`
                          : "Ver lote e todas as saídas"}
                      </Link>
                    ))}
                    <Link
                      className="btn btn-sm btn-outline-secondary"
                      to={`/waste-destinations?entryId=${encodeURIComponent(e.id)}`}
                    >
                      Ver destinações e documentos
                    </Link>
                    <Link
                      className="btn btn-sm btn-outline-secondary"
                      to={`/collected-waste/${e.id}`}
                    >
                      Histórico da entrada
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
