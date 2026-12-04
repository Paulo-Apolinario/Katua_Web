import test from "node:test";
import assert from "node:assert/strict";
import {
  materials,
  unitTotals,
  quantity,
  requestGroup,
  inPeriod,
  scheduledDate,
  assignmentProblem,
  searchText,
} from "../src/utils/collectionWorkspace.js";
test("Unidades e ausência de dados: sem kg presumido, sem somar litros com peso", () => {
  assert.equal(quantity(null, "KG"), "Não informada");
  assert.match(quantity(2, null), /unidade não informada/);
  assert.deepEqual(
    unitTotals([
      {
        status: "COLLECTED",
        collectionMaterials: [
          { nameSnapshot: "Óleo", quantity: 2.5, unit: "LITER" },
          { nameSnapshot: "Papel", quantity: 3, unit: "KG" },
        ],
      },
      { status: "CANCELLED", materials: [{ quantity: 99, unit: "KG" }] },
    ]),
    ["2,5 L", "3 kg"],
  );
  assert.equal(
    materials({ materials: [{ name: "Sem medida", quantity: 4 }] })[0].unit,
    "",
  );
});
test("Datas não confundem criação com programação e filtro exclui ausência", () => {
  assert.equal(scheduledDate({ createdAt: "2026-10-01" }), null);
  assert.equal(inPeriod(null, "2026-10-01", ""), false);
  assert.equal(inPeriod(null, "", ""), true);
  assert.equal(searchText("São José"), "sao jose");
});
test("Solicitação com coleta vinculada não retorna à fila para nova delegação", () => {
  assert.equal(
    requestGroup({
      status: "REQUESTED",
      collections: [{ status: "CANCELLED" }],
    }),
    "DELEGATED",
  );
  assert.equal(requestGroup({ status: "CANCELLED" }), "CLOSED");
  assert.equal(requestGroup({ status: "IN_PROGRESS" }), "IN_PROGRESS");
});
test("Atribuição detecta manutenção e equipe incompatível em rota", () => {
  const opts = {
    collectors: [{ id: "c", status: "AVAILABLE" }],
    drivers: [{ id: "d", status: "ON_ROUTE" }],
    vehicles: [{ id: "v", status: "MAINTENANCE" }],
    routes: [{ id: "r", status: "IN_PROGRESS", driverId: "d", vehicleId: "v" }],
  };
  const form = {
    collectorId: "c",
    driverId: "d",
    vehicleId: "v",
    routeId: "r",
  };
  assert.match(assignmentProblem(form, opts), /manutenção/);
  opts.vehicles[0].status = "ACTIVE";
  assert.equal(assignmentProblem(form, opts), "");
  assert.match(assignmentProblem({ ...form, routeId: "" }, opts), /motorista/);
  assert.match(assignmentProblem({ ...form, driverId: "" }, opts), /equipe/);
});

test("Coleta da cooperativa distingue quantidade pendente de zero conferido", async () => {
  const { fieldQuantityPending, canReceiveMixedBag } = await import("../src/utils/collectionWorkspace.js");
  const c = { status: "RECEIVED", intakeKind: "PICKUP", intakeOrigin: { performedBy: "COOPERATIVE", fieldRegistration: true }, quantityReviewVersion: 0, collectionMaterials: [{ id: "oil", nameSnapshot: "Óleo", unit: "LITER", quantity: 0, reportedQuantity: null }] };
  assert.equal(fieldQuantityPending(c.collectionMaterials[0], c), true);
  assert.equal(materials(c)[0].value, null);
  assert.deepEqual(unitTotals([c]), []);
  assert.equal(canReceiveMixedBag(c), false);
  c.quantityReviewVersion = 1;
  assert.equal(fieldQuantityPending(c.collectionMaterials[0], c), false);
  assert.equal(materials(c)[0].value, 0);
  assert.equal(canReceiveMixedBag({status:"RECEIVED",intakeKind:"PICKUP",collectionMaterials:[],totalWeightKg:0}), true);
  assert.equal(canReceiveMixedBag({status:"RECEIVED",intakeKind:"PICKUP",collectionMaterials:[],totalWeightKg:0,quantityReviewVersion:1}), false);
  assert.equal(canReceiveMixedBag({status:"CANCELLED"}), false);
  assert.equal(canReceiveMixedBag({status:"RECEIVED",intakeKind:"MIXED_BAG"}), false);
});

test("Coleta concluída no app não pede novo recebimento; bag exige triagem", async () => {
  const { receivingWorkflow } = await import("../src/utils/receivingWorkflow.js");
  const done=receivingWorkflow({status:"COMPLETED",receivedAt:null,quantityReviewVersion:1,intakeOrigin:{completedInField:true}});
  assert.equal(done.current,"done");assert.equal(done.title,"Concluída no app da cooperativa");assert.match(done.description,/não há recebimento/);
  const bags=receivingWorkflow({status:"COLLECTED",intakeKind:"PICKUP",intakeOrigin:{processingMode:"MIXED_BAG"}});
  assert.equal(bags.current,"bags");assert.equal(bags.title,"Sede: receber e triar a bag");
});

test("Coleta histórica preserva data sem inventar horário e mantém conclusão", async () => {
  const {collectionDateLabel}=await import("../src/utils/collectionWorkspace.js");
  const {receivingWorkflow}=await import("../src/utils/receivingWorkflow.js");
  const c={status:"COMPLETED",collectedAt:"2026-11-20T03:00:00Z",receivedAt:"2026-11-21T03:00:00Z",intakeOrigin:{historical:true,historicalCollectionTime:null}};
  assert.match(collectionDateLabel(c),/20\/11\/2026.*sem horário informado/);
  assert.match(collectionDateLabel(c,"receivedAt"),/21\/11\/2026.*sem horário informado/);
  assert.equal(receivingWorkflow(c).title,"Registro retroativo concluído");
  assert.equal(receivingWorkflow(c).current,"done");
});
