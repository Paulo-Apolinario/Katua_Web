import "./headerProfile.css";
import InboxBell from "./InboxBell";
import useProfileImage from "../hooks/useProfileImage";
import { PanelRight, LogOut, Settings, UserRoundPen } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useAdminAuth } from "../context/AdminAuthContext";
import { toast } from "react-hot-toast";
import default_img from "../../public/images/profile.png";

const Header = ({ active, setActive }) => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const userName =
    admin?.displayName ||
    admin?.name ||
    admin?.fullName ||
    admin?.companyName ||
    admin?.email ||
    "Cooperativa";

  const userImage = useProfileImage(admin);

  const handleLogout = () => {
    try {
      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(`Erro ao sair: ${error.message}`);
      logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="header">
      <ul className="nav align-items-center">
        <li className="nav-item">
          <button
            className="nav-link sidebar-btn"
            aria-label="Abrir ou recolher menu lateral" aria-controls="katua-sidebar"
            onClick={() => setActive(!active)}
          >
            <PanelRight />
          </button>
        </li>

        {admin?.role === "COOPERATIVE" && <li className="nav-item ms-auto me-3"><InboxBell key={admin.id} /></li>}
        <li className={`nav-item dropdown ${admin?.role === "COOPERATIVE" ? "" : "ms-auto"}`}>
          <button type="button" className="nav-link text-dark header-profile-toggle" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Abrir menu do perfil">
            <span>
              {userImage ? (
                <img
                  className="rounded-circle object-fit-cover profile-img"
                  width="35"
                  height="35"
                  src={userImage}
                  alt="Imagem do perfil"
                />
              ) : (
                <img
                  className="rounded-circle object-fit-cover profile-img"
                  width="35"
                  height="35"
                  src={default_img}
                  alt="Imagem do perfil"
                />
              )}
            </span>

            <span className="fs-15 fw-500 text-muted ms-2 d-none d-lg-inline-block">
              {userName}
            </span>
          </button>

          <ul className="dropdown-menu dropdown-menu-end header-profile-menu border-0 mt-2">
            {admin?.role !== "MUNICIPAL_MANAGER" && (
              <>
                <li>
                  <Link
                    to="/profile-setup"
                    className="dropdown-item d-flex align-items-center gap-10"
                  >
                    <UserRoundPen size={20} />
                    Configuração de perfil
                  </Link>
                </li>

                <li>
                  <Link
                    to="/settings"
                    className="dropdown-item d-flex align-items-center gap-10"
                  >
                    <Settings size={20} />
                    Configuração
                  </Link>
                </li>
              </>
            )}
            <li className="border-top pt-2 mt-2">
              <button
                className="dropdown-item d-flex align-items-center gap-10"
                onClick={handleLogout}
              >
                <LogOut size={20} />
                Sair
              </button>
            </li>
          </ul>
        </li>
      </ul>
    </header>
  );
};

export default Header;
