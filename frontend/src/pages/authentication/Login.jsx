import "./loginGlass.css";
import { useEffect, useState } from "react";
import { Link, useNavigate, Navigate } from "react-router";
import {
  ArrowUpRight,
  Bell,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Recycle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAdminAuth } from "../../context/AdminAuthContext";
import { login as loginService, requestLoginLink, consumeLoginLink } from "../../services/authService";
import HeadTags from "../../components/HeadTags";

const Login = () => {
  const { login, admin, loading } = useAdminAuth();

  const [linkToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get("token") || "");
  const [sessionExpired] = useState(() => sessionStorage.getItem("katua:session-expired") === "1");
  useEffect(() => { sessionStorage.removeItem("katua:session-expired"); }, []);
  const [quickAccess, setQuickAccess] = useState(false);
  useEffect(() => {
    if (linkToken) window.history.replaceState(null, "", window.location.pathname);
  }, [linkToken]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  if (!loading && admin) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!linkToken && (!email || (!quickAccess && !password))) {
      toast.error(quickAccess ? "Informe seu e-mail." : "Informe e-mail ou celular e senha.");
      return;
    }

    try {
      setSubmitting(true);

      if (quickAccess && !linkToken) {
        const result = await requestLoginLink(email);
        toast.success(result.message);
        return;
      }
      const response = linkToken ? await consumeLoginLink(linkToken) : await loginService({ email, password });

      login({
        token: response?.token,
        user: response?.user,
      });

      navigate("/", { replace: true });
    } catch (err) {
      if (err?.errors) {
        setErrors(err.errors);
      }

      toast.error(
        err?.message ||
          (typeof err?.error === "string" ? err.error : "") ||
          "Não foi possível fazer login. Verifique suas credenciais."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <HeadTags title="Login" />
      <main className="katua-login login-glass">
        <div className="login-glass-shell">
          <section className="katua-login-main" aria-labelledby="login-title">
            <div className="katua-login-form">
              <div className="login-brand"><img src="/images/logo-1759318675551-812040927.png" alt="Katuá"/><span>PAINEL DE GESTÃO</span></div>
              <div className="login-heading">
                <span className="login-welcome-icon"><Recycle size={24} aria-hidden="true"/></span>
                <p className="login-eyebrow">SUA OPERAÇÃO, CONECTADA</p>
                <h1 id="login-title">Bem-vindo de volta!</h1>
                <p>Acesse o painel KATUÁ e acompanhe a operação da sua cooperativa em um só lugar.</p>
              </div>
              {!linkToken && <div className="katua-login-methods" role="group" aria-label="Forma de acesso">
                <button type="button" aria-pressed={!quickAccess} disabled={submitting} onClick={() => setQuickAccess(false)}><Lock size={16} aria-hidden="true"/>Senha</button>
                <button type="button" aria-pressed={quickAccess} disabled={submitting} onClick={() => setQuickAccess(true)}><Mail size={16} aria-hidden="true"/>Acesso rápido</button>
              </div>}
              {(quickAccess || linkToken) && <p className="login-access-note">{linkToken ? "Confirme abaixo para entrar com o link recebido. O link só pode ser usado uma vez." : "Você receberá um link de acesso no e-mail informado. Válido por 15 minutos."}</p>}
              {sessionExpired && <p className="alert alert-warning" role="status">Sua sessão expirou. Entre novamente para continuar.</p>}
              <form onSubmit={handleSubmit} aria-label="Entrar no painel">
                {!linkToken && <div className="login-field">
                  <label htmlFor="email">{quickAccess ? "E-mail" : "E-mail ou celular"} <span className="text-danger">*</span></label>
                  <div className="login-input-wrap">
                    <Mail size={18} className="login-input-icon" aria-hidden="true"/>
                    <input type={quickAccess ? "email" : "text"} id="email" autoComplete="username" inputMode={quickAccess ? "email" : "text"} autoCapitalize="none"
                      className={`form-control ${errors.email ? "border-danger" : ""}`} placeholder={quickAccess ? "email@cooperativa.com" : "E-mail ou celular com DDD"}
                      value={email} onChange={(e) => setEmail(e.target.value)} disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-email-error" : undefined}/>
                  </div>
                  {errors.email && <div id="login-email-error" className="text-danger small mt-1" role="alert">{errors.email[0]}</div>}
                </div>}
                {!quickAccess && !linkToken && <div className="login-field">
                  <label htmlFor="password">Senha <span className="text-danger">*</span></label>
                  <div className="login-input-wrap">
                    <Lock size={18} className="login-input-icon" aria-hidden="true"/>
                    <input type={visible ? "text" : "password"} id="password" autoComplete="current-password" className={`form-control ${errors.password ? "border-danger" : ""}`}
                      placeholder="Digite sua senha" value={password} onChange={(e) => setPassword(e.target.value)} disabled={submitting} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "login-password-error" : undefined}/>
                    <button type="button" className="login-password-toggle" aria-label={visible ? "Ocultar senha" : "Mostrar senha"} onClick={() => setVisible(prev => !prev)} disabled={submitting}>
                      {visible ? <Eye size={18} aria-hidden="true"/> : <EyeOff size={18} aria-hidden="true"/>}
                    </button>
                  </div>
                  {errors.password && <div id="login-password-error" className="text-danger small mt-1" role="alert">{errors.password[0]}</div>}
                </div>}
                <button type="submit" className="login-submit" disabled={submitting}>
                  {submitting ? "Aguarde..." : linkToken ? "Confirmar acesso" : quickAccess ? "Enviar link" : "Entrar"}<ArrowUpRight size={19} aria-hidden="true"/>
                </button>
              </form>
              <Link to="/forgot-password" className="login-forgot">Esqueci minha senha</Link>
              <div className="login-footer"><ShieldCheck size={17} aria-hidden="true"/><span>Gestão que conecta pessoas e transforma materiais.</span></div>
            </div>
          </section>
          <aside className="katua-login-visual" aria-label="Conheça o painel Katuá">
            <div className="login-visual-content">
              <span className="login-visual-badge"><span/>DA COLETA AO DESTINO</span>
              <h2>Mais clareza para gerir.<br/>Mais tempo para transformar.</h2>
              <p>Coletas, rotas, materiais e indicadores conectados à rotina da sua cooperativa.</p>
              <div className="login-preview" aria-label="Prévia ilustrativa do painel, com dados de exemplo">
                <div className="login-preview-heading"><div><span>KATUÁ · CENTRO OPERACIONAL</span><h3>Painel geral</h3></div><span className="login-preview-status">Visão da operação</span></div>
                <div className="login-preview-kpis">
                  {[{label:"Materiais recebidos",value:"352 kg",icon:<Recycle size={18}/>},{label:"Rotas realizadas",value:"8",icon:<Truck size={18}/>},{label:"Coletas registradas",value:"14",icon:<Bell size={18}/>}].map(item=><div key={item.label}><span>{item.icon}{item.label}</span><strong>{item.value}</strong></div>)}
                </div>
                <div className="login-preview-charts">
                  <div className="login-preview-evolution"><h4>Evolução das coletas</h4><span>Visão por período</span><div className="login-preview-bars" aria-hidden="true">{[32,52,70,45,86,98,80].map((height,index)=><i key={index} style={{height:`${height}%`}}/>)}</div></div>
                  <div className="login-preview-materials"><h4>Materiais</h4>{[["Vidro",42],["Plástico",28],["Papel",18],["Metal",12]].map(([label,value])=><div key={label}><span>{label}<strong>{value}%</strong></span><div aria-hidden="true"><i style={{width:`${value*2}%`}}/></div></div>)}</div>
                </div>
                <small className="login-preview-caption">Prévia ilustrativa · dados de exemplo</small>
              </div>
              <div className="login-visual-features"><span><Truck size={17} aria-hidden="true"/>Operação integrada</span><span><Recycle size={17} aria-hidden="true"/>Materiais rastreáveis</span><span><ShieldCheck size={17} aria-hidden="true"/>Visão para a gestão</span></div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
};

export default Login;
