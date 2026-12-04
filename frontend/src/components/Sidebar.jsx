import "./sidebarGlass.css";
import { useEffect, useState } from "react";
import { apiRequest } from "../services/apiClient";
import {
  House,
  ChevronRight,
  Settings,
  ChartLine,
  Boxes,
  Users,
  Route,
  Truck,
  Archive,
  Recycle,
  Command,
  Search,
  X,
  Building2,
} from "lucide-react";

import MunicipalSidebar from "./environmental/MunicipalSidebar";
import { useAdminAuth } from "../context/AdminAuthContext";
import MenuSearch from "./modal/MenuSearch";
import { NavLink, useLocation } from "react-router";
import { ASSISTANT_VISIBLE } from '../config/features';

const Sidebar = ({ active, setActive }) => {
  const location = useLocation();
  const { admin } = useAdminAuth();
  const [brand, setBrand] = useState(null);
  useEffect(() => {
    let mounted = true;
    const load = () => {
      if (admin?.role !== "COOPERATIVE") return;
      apiRequest("/settings/branding")
        .then((response) => {
          if (mounted) setBrand(response.data);
        })
        .catch(() => {
          if (mounted) setBrand(null);
        });
    };
    load();
    window.addEventListener("katua-brand-updated", load);
    return () => {
      mounted = false;
      window.removeEventListener("katua-brand-updated", load);
    };
  }, [admin?.id, admin?.role]);

  useEffect(()=>{if(window.innerWidth<1366)setActive(true);},[location.pathname,setActive]);
  useEffect(()=>{let mobile=window.innerWidth<1366;const resize=()=>{const next=window.innerWidth<1366;if(next&&!mobile)setActive(true);mobile=next;};window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize);},[setActive]);
  useEffect(()=>{if(active||window.innerWidth>=1366)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const escape=e=>{if(e.key==='Escape')setActive(true);};window.addEventListener('keydown',escape);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',escape);};},[active,setActive]);
  const isWasteSectionActive =
    location.pathname.startsWith("/service-orders") ||
    location.pathname.startsWith("/extra-collection-orders") ||
    location.pathname.startsWith("/intake-deliverers") || location.pathname.startsWith("/material-intakes") || location.pathname.startsWith("/waste-list") ||
    location.pathname.startsWith("/create-waste") ||
    location.pathname.startsWith("/edit-waste") ||
    location.pathname.startsWith("/collection-requests");

  const isGeneratorSectionActive =
    location.pathname.startsWith("/generator-list") ||
    location.pathname.startsWith("/create-generator") ||
    location.pathname.startsWith("/edit-generator") ||
    location.pathname.startsWith("/generator-documents") ||
    location.pathname.startsWith("/generator-history");

  const isVehicleSectionActive =
    location.pathname.startsWith("/vehicle-list") ||
    location.pathname.startsWith("/create-vehicle") ||
    location.pathname.startsWith("/edit-vehicle") ||
    location.pathname.startsWith("/vehicle-history") ||
    location.pathname.startsWith("/vehicle-document-registers") ||
    location.pathname.startsWith("/document-list") ||
    location.pathname.startsWith("/create-document") ||
    location.pathname.startsWith("/edit-document") ||
    location.pathname.startsWith("/maintenance-list") ||
    location.pathname.startsWith("/create-maintenance") ||
    location.pathname.startsWith("/edit-maintenance");

  const isBinSectionActive =
    location.pathname.startsWith("/bin-list") ||
    location.pathname.startsWith("/create-bin") ||
    location.pathname.startsWith("/edit-bin");

  const isRouteSectionActive =
    location.pathname.startsWith("/route-list") ||
    location.pathname.startsWith("/route-plans") ||
    location.pathname.startsWith("/create-route") ||
    location.pathname.startsWith("/edit-route") ||
    location.pathname.startsWith("/operational-calendar") ||
    location.pathname.startsWith("/mtr-online");

  const isDriverSectionActive = [
    "/staff-list",
    "/create-staff",
    "/edit-staff",
    "/driver-documents",
    "/driver-history",
    "/driver-tracking",
    "/attendance-list",
    "/create-attendance",
    "/edit-attendance",
    "/staff-document-list",
    "/create-staff-document",
    "/edit-staff-document",
  ].some((p) => location.pathname.startsWith(p));
  const isCollectorSectionActive = [
    "/collector-list",
    "/create-collector",
    "/edit-collector",
    "/collector-documents",
    "/collector-history",
    "/collector-profile",
    "/collector-teams",
  ].some((p) => location.pathname.startsWith(p));

  const isWasteManagementSectionActive =
    location.pathname.startsWith("/sales") ||
    location.pathname.startsWith("/collected-waste") ||
    location.pathname.startsWith("/mixed-bags") ||
    location.pathname.startsWith("/waste-destinations") ||
    location.pathname.startsWith("/waste-stock") ||
    location.pathname.startsWith("/waste-type-list") ||
    location.pathname.startsWith("/create-type") ||
    location.pathname.startsWith("/edit-waste-type");

  const isReportSectionActive =
    location.pathname.startsWith("/analytics-dashboard") ||
    location.pathname.startsWith("/waste-collection-reports") ||
    location.pathname.startsWith("/waste-type-reports") ||
    location.pathname.startsWith("/vehicle-reports") ||
    location.pathname.startsWith("/staff-reports") ||
    location.pathname.startsWith("/environmental-impact");

  const isSettingSectionActive =
    location.pathname.startsWith("/agents") ||
    location.pathname.startsWith("/system-alerts") ||
    location.pathname.startsWith("/settings") ||
    location.pathname.startsWith("/smtp-config") ||
    location.pathname.startsWith("/account-security") ||
    location.pathname.startsWith("/operational-preferences");

  const closeSidebarOnMobile = () => {
    setActive(true);
  };

  if (admin?.role === "MUNICIPAL_MANAGER")
    return <MunicipalSidebar active={active} setActive={setActive} />;

  return (
    <>
      <MenuSearch />

      <div
        className={`back-drop ${active ? "" : "close"}`}
        onClick={closeSidebarOnMobile}
      />

      <div id="katua-sidebar" className={`sidebar katua-sidebar-glass tablet-sidebar py-3 ${active ? "" : "close"}`}>
        <div className="logo-wrap">
          <div className="logo-a">
            <img
              src={brand?.logo || "/images/logo-1759318675551-812040927.png"}
              className="logo"
              alt="KATUÁ"
              style={{
                width: "150px",
                height: "auto",
                objectFit: "contain",
              }}
            />
          </div>

          <button
            type="button"
            className="sidebar-close border-0 bg-transparent"
            onClick={closeSidebarOnMobile}
            aria-label="Fechar menu lateral"
          >
            <X size={30} />
          </button>
        </div>

        <button
          type="button"
          aria-label="Buscar no menu"
          className="search-bar d-flex justify-content-between"
          data-bs-toggle="modal"
          data-bs-target="#staticBackdrop"
        >
          <div className="left-content">
            <Search />
            <span>Procurando...</span>
          </div>

          <div className="right-content">
            <Command />
            <span>k</span>
          </div>
        </button>

        <ul className="nav flex-column mt-4">
          {/* Dashboard */}
          <li className="nav-item">
            <NavLink
              to="/"
              onClick={closeSidebarOnMobile}
              end
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <div className="icon-wrap">
                <House />
              </div>

              <span className="text">Painel Geral</span>
            </NavLink>
          </li>

          {/* Waste Collection */}
          <li className="nav-item">
            <a
              href="#waste"
              className={`nav-link ${isWasteSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#waste"
              aria-expanded={isWasteSectionActive}
              aria-controls="waste"
            >
              <div className="icon-wrap">
                <Recycle />
              </div>

              <span className="text">Coleta de Resíduo</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isWasteSectionActive ? "show" : ""
              }`}
              id="waste"
            >
              <li><NavLink to="/intake-deliverers" className={({isActive})=>isActive?"active":""}><span className="dot-wrap"><span className="dot"/></span><span className="submenu-text">Entregadores avulsos</span></NavLink></li>
              <li><NavLink to="/material-intakes" className={({isActive})=>isActive?"active":""}><span className="dot-wrap"><span className="dot" /></span><span className="submenu-text">Entradas e coletas avulsas</span></NavLink></li>
              <li><NavLink to="/service-orders" className={({ isActive }) => isActive ? "active" : ""}><span className="dot-wrap"><span className="dot" /></span><span className="submenu-text">Ordens de Serviço</span></NavLink></li>
              <li>
                <NavLink
                  to="/waste-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Lista de Coletas</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/collection-requests"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Coletas Solicitadas</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/extra-collection-orders"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>
                  <span className="submenu-text">Ordens de coleta extras</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* PEV */}
          <li className="nav-item">
            <a
              href="#bin"
              className={`nav-link ${isBinSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#bin"
              aria-expanded={isBinSectionActive}
              aria-controls="bin"
            >
              <div className="icon-wrap">
                <Archive />
              </div>

              <span className="text">Gestão de PEVs</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isBinSectionActive ? "show" : ""
              }`}
              id="bin"
            >
              <li>
                <NavLink
                  to="/bin-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Lista de PEVs</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/create-bin"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Cadastrar PEV</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Generators */}
          <li className="nav-item">
            <a
              href="#generator"
              className={`nav-link ${isGeneratorSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#generator"
              aria-expanded={isGeneratorSectionActive}
              aria-controls="generator"
            >
              <div className="icon-wrap">
                <Building2 />
              </div>

              <span className="text">Gestão de Geradores</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isGeneratorSectionActive ? "show" : ""
              }`}
              id="generator"
            >
              <li>
                <NavLink
                  to="/generator-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Listar Geradores</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/create-generator"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Criar Gerador</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/generator-documents"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Documentos do Gerador</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/generator-history"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>
                  <span className="submenu-text">Histórico dos Geradores</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Vehicles */}
          <li className="nav-item">
            <a
              href="#vehicle"
              className={`nav-link ${isVehicleSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#vehicle"
              aria-expanded={isVehicleSectionActive}
              aria-controls="vehicle"
            >
              <div className="icon-wrap">
                <Truck />
              </div>

              <span className="text">Gestão de Veículos</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isVehicleSectionActive ? "show" : ""
              }`}
              id="vehicle"
            >
              <li>
                <NavLink
                  to="/vehicle-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Lista de Veículos</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/create-vehicle"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Criar Veículo</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/document-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Documentos do Veículo</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/vehicle-history"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>
                  <span className="submenu-text">Histórico dos Veículos</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/maintenance-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Log de Manutenção</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Routes */}
          <li className="nav-item">
            <a
              href="#route"
              className={`nav-link ${isRouteSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#route"
              aria-expanded={isRouteSectionActive}
              aria-controls="route"
            >
              <div className="icon-wrap">
                <Route />
              </div>

              <span className="text">Gestão de Rotas</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isRouteSectionActive ? "show" : ""
              }`}
              id="route"
            >
              <li>
                <NavLink
                  to="/route-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Programação de rotas</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/route-plans"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>
                  <span className="submenu-text">Rotas fixas</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/mtr-online"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">
                    Central ambiental e SINIR
                  </span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/operational-calendar"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Calendário Operacional</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/create-route"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Criar Rota</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {[
            {
              id: "drivers",
              label: "Gestão de Motoristas",
              active: isDriverSectionActive,
              links: [
                ["/staff-list", "Listar motoristas"],
                ["/driver-tracking", "Acompanhar coletas"],
                ["/create-staff", "Adicionar motorista"],
                ["/driver-documents", "Documentos dos motoristas"],
                ["/driver-history", "Histórico dos motoristas"],
              ],
            },
            {
              id: "collectors",
              label: "Gestão de Catadores",
              active: isCollectorSectionActive,
              links: [
                ["/collector-list", "Listar catadores"],
                ["/create-collector", "Adicionar catador"],
                ["/collector-teams", "Equipes de catadores"],
                ["/collector-documents", "Documentos dos catadores"],
                ["/collector-history", "Histórico dos catadores"],
              ],
            },
          ].map((section) => (
            <li className="nav-item" key={section.id}>
              <a
                href={"#" + section.id}
                className={`nav-link ${section.active ? "active" : ""}`}
                data-bs-toggle="collapse"
                data-bs-target={"#" + section.id}
                aria-expanded={section.active}
                aria-controls={section.id}
              >
                <div className="icon-wrap">
                  <Users />
                </div>
                <span className="text">{section.label}</span>
                <ChevronRight className="ms-auto arrow align-middle" />
              </a>
              <ul
                id={section.id}
                className={`submenu collapse transition ${section.active ? "show" : ""}`}
              >
                {section.links.map(([to, label]) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className={({ isActive }) => (isActive ? "active" : "")}
                    >
                      <span className="dot-wrap">
                        <span className="dot" />
                      </span>
                      <span className="submenu-text">{label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
          ))}

          {/* Waste Management */}
          <li className="nav-item">
            <a
              href="#waste-management-menu"
              className={`nav-link ${
                isWasteManagementSectionActive ? "active" : ""
              }`}
              data-bs-toggle="collapse"
              data-bs-target="#waste-management-menu"
              aria-expanded={isWasteManagementSectionActive}
              aria-controls="waste-management-menu"
            >
              <div className="icon-wrap">
                <Boxes />
              </div>

              <span className="text">Gestão de Resíduos</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isWasteManagementSectionActive ? "show" : ""
              }`}
              id="waste-management-menu"
            >
              <li>
                <NavLink
                  to="/collected-waste"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Resíduos Coletados</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/waste-destinations"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">
                    Movimentações
                  </span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/mixed-bags"
                  onClick={closeSidebarOnMobile}
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>
                  <span className="submenu-text">Triagem e bags</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/waste-stock"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Estoque e Lotes</span>
                </NavLink>
              </li>

              <li><NavLink to="/sales" onClick={closeSidebarOnMobile} className={({ isActive }) => isActive ? "active" : ""}><span className="dot-wrap"><span className="dot" /></span><span className="submenu-text">Vendas</span></NavLink></li>
              <li>
                <NavLink
                  to="/waste-type-list"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Catálogo de materiais</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Reports */}
          <li className="nav-item">
            <a
              href="#reports"
              className={`nav-link ${isReportSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#reports"
              aria-expanded={isReportSectionActive}
              aria-controls="reports"
            >
              <div className="icon-wrap">
                <ChartLine />
              </div>

              <span className="text">Relatórios da operação</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isReportSectionActive ? "show" : ""
              }`}
              id="reports"
            >
              <li>
                <NavLink
                  to="/analytics-dashboard"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Painel de Indicadores</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/waste-collection-reports"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Relatórios de Coletas</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/waste-type-reports"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Relatórios de Resíduos</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/environmental-impact"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>
                  <span className="submenu-text">Impacto ambiental</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/staff-reports"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Relatórios de Equipe</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/vehicle-reports"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Relatórios de Veículos</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Settings */}
          <li className="nav-item">
            <a
              href="#system"
              className={`nav-link ${isSettingSectionActive ? "active" : ""}`}
              data-bs-toggle="collapse"
              data-bs-target="#system"
              aria-expanded={isSettingSectionActive}
              aria-controls="system"
            >
              <div className="icon-wrap">
                <Settings />
              </div>

              <span className="text">Configurações do Sistema</span>

              <ChevronRight className="ms-auto arrow align-middle" />
            </a>

            <ul
              className={`submenu collapse transition ${
                isSettingSectionActive ? "show" : ""
              }`}
              id="system"
            >
              <li>
                <NavLink
                  to="/settings"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Dados da cooperativa</span>
                </NavLink>
              </li>

              {[
                ["/account-security", "Minha conta e segurança"],
                ["/operational-preferences", "Preferências operacionais"],
                ...(ASSISTANT_VISIBLE && admin?.role === "COOPERATIVE"
                  ? [["/agents", "Central de Agentes"]]
                  : []),
                ["/settings-history", "Histórico de alterações"],
              ].map(([to, label]) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    <span className="dot-wrap">
                      <span className="dot" />
                    </span>
                    <span className="submenu-text">{label}</span>
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink
                  to="/smtp-config"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Configuração SMTP</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/system-alerts"
                  className={({ isActive }) => (isActive ? "active" : "")}
                >
                  <span className="dot-wrap">
                    <span className="dot" />
                  </span>

                  <span className="submenu-text">Central de Pendências</span>
                </NavLink>
              </li>
            </ul>
          </li>
          {admin?.role === "COOPERATIVE" && (
            <li className="nav-item"><NavLink to="/analytics/participation" onClick={closeSidebarOnMobile} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><div className="icon-wrap"><ChartLine /></div><span className="text">Participação e atendimento</span></NavLink></li>
          )}
        </ul>
      </div>
    </>
  );
};

export default Sidebar;
