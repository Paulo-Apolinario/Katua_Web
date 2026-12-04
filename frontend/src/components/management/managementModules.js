// Escopo explícito: páginas fora destas rotas mantêm o próprio tema.
const generatorRoutes = [
  "generator-list",
  "create-generator",
  "edit-generator",
  "generator-documents",
  "generator-history",
];
const vehicleRoutes = [
  "vehicle-history",
  "vehicle-document-registers",
  "vehicle-list",
  "create-vehicle",
  "edit-vehicle",
  "document-list",
  "create-document",
  "edit-document",
  "maintenance-list",
  "create-maintenance",
  "edit-maintenance",
];
const routeRoutes = [
  "route-plans",
  "route-list",
  "create-route",
  "edit-route",
  "mtr-online",
  "operational-calendar",
];
const driverRoutes = [
  "driver-tracking",
  "staff-list",
  "create-staff",
  "edit-staff",
  "driver-documents",
  "driver-history",
];
const collectorRoutes = [
  "collector-teams",
  "collector-list",
  "create-collector",
  "edit-collector",
  "collector-documents",
  "collector-history",
  "collector-profile",
];
const teamRoutes = [
  "assign-list",
  "create-assign",
  "edit-assign",
  "attendance-list",
  "create-attendance",
  "edit-attendance",
  "staff-document-list",
  "create-staff-document",
  "edit-staff-document",
];
const link = (to, label, paths) => ({ to, label, paths });
const driverLinks = [
  link("/driver-tracking", "Acompanhar coletas", ["driver-tracking"]),
  link("/staff-list", "Motoristas", [
    "staff-list",
    "create-staff",
    "edit-staff",
  ]),
  link("/driver-documents", "Documentos", ["driver-documents"]),
  link("/driver-history", "Histórico", ["driver-history"]),
];
const collectorLinks = [
  link("/collector-list", "Catadores", [
    "collector-list",
    "create-collector",
  "edit-collector",
    "collector-profile",
  ]),
  link("/collector-teams", "Equipes", ["collector-teams"]),
  link("/collector-documents", "Documentos", ["collector-documents"]),
  link("/collector-history", "Histórico", ["collector-history"]),
];
const teamLinks = [...driverLinks, ...collectorLinks];
const modules = [
  {id:"materials",label:"Gestão de resíduos",paths:["collected-waste","mixed-bags","waste-stock","waste-destinations","sales","waste-type-list","create-type","edit-waste-type"],description:"Acompanhe materiais, triagem, estoque e saídas da cooperativa.",links:[]},
  {id:"reports",label:"Relatórios da operação",paths:["analytics-dashboard","waste-collection-reports","waste-type-reports","staff-reports","vehicle-reports","environmental-impact"],description:"Consulte resultados, composição dos materiais e indicadores da operação.",links:[
    link("/analytics-dashboard","Indicadores",["analytics-dashboard"]),link("/waste-collection-reports","Coletas",["waste-collection-reports"]),link("/waste-type-reports","Resíduos",["waste-type-reports"]),link("/staff-reports","Equipe",["staff-reports"]),link("/vehicle-reports","Veículos",["vehicle-reports"]),link("/environmental-impact","Impacto ambiental",["environmental-impact"])
  ]},

  {
    id: "settings",
    label: "Configurações do sistema",
    paths: [
      "settings",
      "smtp-config",
      "system-alerts",
      "account-security",
      "operational-preferences",
      "settings-history",
    ],
    description: "Preferências da cooperativa e segurança da conta.",
    links: [],
  },
  {
    id: "reports",
    label: "Relatórios da operação",
    paths: [
      "",
      "environmental-impact",
      "analytics-dashboard",
      "waste-collection-reports",
      "waste-type-reports",
      "staff-reports",
      "vehicle-reports",
    ],
    description: "Indicadores e conferência das operações da cooperativa.",
    links: [],
  },
  {
    id: "generators",
    label: "Gestão de geradores",
    paths: generatorRoutes,
    description:
      "Cadastros, localização e acompanhamento dos geradores vinculados à cooperativa.",
    links: [
      link("/generator-list", "Geradores cadastrados", [
        "generator-list",
        "edit-generator",
      ]),
      link("/generator-history", "Histórico de coletas", ["generator-history"]),
      link("/create-generator", "Cadastrar gerador", ["create-generator"]),
      link("/generator-documents", "Documentos", ["generator-documents"]),
    ],
  },
  {
    id: "vehicles",
    label: "Gestão de veículos",
    paths: vehicleRoutes,
    description:
      "Organize a frota, os vínculos operacionais, a documentação e as manutenções.",
    links: [
      link("/vehicle-list", "Veículos cadastrados", [
        "vehicle-list",
        "edit-vehicle",
      ]),
      link("/create-vehicle", "Cadastrar veículo", ["create-vehicle"]),
      link("/document-list", "Documentos", [
        "document-list",
        "vehicle-document-registers",
        "create-document",
        "edit-document",
      ]),
      link("/vehicle-history", "Histórico de coletas", ["vehicle-history"]),
      link("/maintenance-list", "Manutenções", [
        "maintenance-list",
        "create-maintenance",
        "edit-maintenance",
      ]),
    ],
  },
  {
    id: "routes",
    label: "Gestão de rotas",
    paths: routeRoutes,
    description:
      "Consulte as rotas e organize os dados da operação e da equipe responsável.",
    links: [
      link("/route-list", "Rotas cadastradas", ["route-list", "edit-route"]),
      link("/create-route", "Cadastrar rota", ["create-route"]),
      link("/route-plans", "Rotas fixas", ["route-plans"]),
      link("/operational-calendar", "Calendário operacional", [
        "operational-calendar",
      ]),
      link("/mtr-online", "Central ambiental e SINIR", ["mtr-online"]),
    ],
  },
  {
    id: "drivers",
    label: "Gestão de motoristas",
    paths: driverRoutes,
    description:
      "Mantenha os dados dos motoristas e seus vínculos com a operação atualizados.",
    links: driverLinks,
  },
  {
    id: "collectors",
    label: "Gestão de catadores",
    paths: collectorRoutes,
    description:
      "Acompanhe o cadastro, a documentação e o histórico dos catadores da cooperativa.",
    links: collectorLinks,
  },
  {
    id: "team",
    label: "Motoristas e catadores",
    paths: teamRoutes,
    description:
      "Consulte os registros e vínculos da equipe com a operação da cooperativa.",
    links: teamLinks,
  },
];
export function managementModule(pathname) {
  const path = pathname === "/quick-registration/generator" ? "create-generator" : pathname === "/quick-registration/collector" ? "create-collector" : pathname.split("/").filter(Boolean)[0] || "";
  const module = modules.find((item) => item.paths.includes(path));
  return module ? { ...module, path } : null;
}
