import "../pages/analytics/analyticsGlass.css";
import "../components/settings/settingsGlass.css";
import "../components/management/materialReportsGlass.css";
import "../components/management/staffGlass.css";
import "../components/management/logisticsGlass.css";
import {managementModule} from "../components/management/managementModules";
import "../pages/generator-management/generatorGlass.css";
import CollectionPages from "../components/collection-pages/CollectionPages";
import {isCollectionPage} from "../components/collection-pages/collectionRoutes";
import AgentsProvider from "../components/agents/AgentsProvider";
import AgentChat from "../components/agents/AgentChat";
import UsageTracker from '../components/analytics/UsageTracker';
import { ASSISTANT_VISIBLE } from '../config/features';
import { useAdminAuth } from "../context/AdminAuthContext";
import PanelReadNotice from "../components/PanelReadNotice";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { Outlet, useLocation } from "react-router";
import HeadTags from "../components/HeadTags";
import { ManagementWorkspace } from "../components/management/ManagementWorkspace";

const AdminWorkspace = () => {
  const [active, setActive] = useState(true);
  const {pathname}=useLocation();
  const analyticsPage=pathname.startsWith("/analytics/participation");
  const collectionPage=isCollectionPage(pathname);
  const settingsPage=managementModule(pathname)?.id === "settings";
  const materialReportsPage=["materials","reports"].includes(managementModule(pathname)?.id);
  const staffPage=["drivers","collectors"].includes(managementModule(pathname)?.id);
  const logisticsPage=["vehicles","routes"].includes(managementModule(pathname)?.id);
  const generatorPage=["generator-list","create-generator","edit-generator","generator-documents","generator-history"].includes(pathname.split("/").filter(Boolean)[0])||pathname==="/quick-registration/generator";
  const pevPage=["bin-list","create-bin","edit-bin"].includes(pathname.split("/").filter(Boolean)[0]);
  return (
    <div className={`katua-admin${pathname === "/" ? " katua-admin--dashboard" : ""}${collectionPage ? " katua-admin--collections" : ""}${pevPage ? " katua-admin--pevs" : ""}${generatorPage ? " katua-admin--generators" : ""}${logisticsPage ? " katua-admin--logistics" : ""}${staffPage ? " katua-admin--staff" : ""}${materialReportsPage ? " katua-admin--material-reports" : ""}${settingsPage ? " katua-admin--settings" : ""}${analyticsPage ? " katua-admin--analytics" : ""}`}>
      <UsageTracker />
      <HeadTags />
      <Sidebar active={active} setActive={setActive} />
      <Header active={active} setActive={setActive} />
      <main className="page-content mt-5">
        <div className="custom-container">
          <ManagementWorkspace>
            <PanelReadNotice />
            {collectionPage ? <CollectionPages><Outlet /></CollectionPages> : <Outlet />}
          </ManagementWorkspace>
        </div>
      </main>
      {ASSISTANT_VISIBLE && <AgentChat />}
    </div>
  );
};

export default function AdminLayout(){
  const { admin, token } = useAdminAuth();
  return <AgentsProvider key={`${admin?.id}:${token}`} enabled={ASSISTANT_VISIBLE && admin?.role === 'COOPERATIVE'}><AdminWorkspace /></AgentsProvider>;
}
