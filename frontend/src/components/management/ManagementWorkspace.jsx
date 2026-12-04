import {createElement} from "react";
import {UsersRound,History,UserRoundPlus,FolderOpen,Truck,Plus,Route,CalendarDays,Repeat2,Leaf,Wrench,MapPinned,UserRound,ChartNoAxesCombined,ClipboardList,Package,Leaf as ImpactLeaf} from "lucide-react";
const generatorIcons={"/generator-list":UsersRound,"/generator-history":History,"/create-generator":UserRoundPlus,"/generator-documents":FolderOpen};
const logisticsIcons={"/vehicle-list":Truck,"/create-vehicle":Plus,"/document-list":FolderOpen,"/vehicle-history":History,"/maintenance-list":Wrench,"/route-list":Route,"/create-route":Plus,"/route-plans":Repeat2,"/operational-calendar":CalendarDays,"/mtr-online":Leaf};
const staffIcons={"/driver-tracking":MapPinned,"/staff-list":Truck,"/driver-documents":FolderOpen,"/driver-history":History,"/collector-list":UserRound,"/collector-teams":UsersRound,"/collector-documents":FolderOpen,"/collector-history":History};
const reportIcons={"/analytics-dashboard":ChartNoAxesCombined,"/waste-collection-reports":ClipboardList,"/waste-type-reports":Package,"/staff-reports":UsersRound,"/vehicle-reports":Truck,"/environmental-impact":ImpactLeaf};
import { Link, useLocation } from "react-router";
import { managementModule } from "./managementModules";
import "./managementWorkspace.css";

export function ManagementWorkspace({ children }) {
  const { pathname } = useLocation();
  const module = managementModule(pathname);
  return module ? (
    <div
      className="container-fluid py-4 management-workspace"
      data-management-module={module.id}
    >
      {children}
    </div>
  ) : (
    children
  );
}

export function ManagementHeader({
  title,
  description,
  actions,
  hideNavigation = false,
  eyebrow,
}) {
  const { pathname } = useLocation();
  const module = managementModule(pathname);
  return (
    <>
      <div className="management-eyebrow">
        KATUÁ · {eyebrow || module?.label}
      </div>
      <header className="management-header d-flex justify-content-between align-items-start flex-wrap gap-3 mt-2 mb-4">
        <div className="management-heading">
          <h1 className="h3 fw-bold">{title}</h1>
          <p className="text-muted mb-0">
            {description || module?.description}
          </p>
        </div>
        {actions && (
          <div className="management-header-actions d-flex gap-2 flex-wrap">
            {actions}
          </div>
        )}
      </header>
      {module && module.links.length > 0 && !hideNavigation && (
        <nav
          className="management-nav d-flex gap-2 mb-4"
          aria-label={module.label}
        >
          {module.links.map((item) => {
            const active = item.paths.includes(module.path);
            const Icon=module.id === "generators" ? generatorIcons[item.to] : ["vehicles","routes"].includes(module.id) ? logisticsIcons[item.to] : ["drivers","collectors"].includes(module.id) ? staffIcons[item.to] : module.id === "reports" ? reportIcons[item.to] : null;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`btn btn-sm ${active ? "btn-success" : "btn-outline-secondary"}`}
              >
                {Icon && createElement(Icon,{size:19,"aria-hidden":true})}
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
