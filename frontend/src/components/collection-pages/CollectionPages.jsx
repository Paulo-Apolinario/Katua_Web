import {createElement} from 'react';
import {NavLink} from 'react-router';
import {UsersRound,PackagePlus,ClipboardList,Truck,CalendarCheck,MapPinPlus,Recycle} from 'lucide-react';
import './collectionPages.css';
const pages=[
 {to:'/intake-deliverers',label:'Entregadores',icon:UsersRound},
 {to:'/material-intakes',label:'Entradas e coletas',icon:PackagePlus},
 {to:'/service-orders',label:'Ordens de serviço',icon:ClipboardList},
 {to:'/waste-list',label:'Lista de coletas',icon:Truck},
 {to:'/collection-requests',label:'Solicitações',icon:CalendarCheck},
 {to:'/extra-collection-orders',label:'Ordens extras',icon:MapPinPlus},
];

export default function CollectionPages({children}){
 return <div className="collection-pages">
  <div className="collection-area-label"><Recycle size={17} aria-hidden="true"/><span>OPERAÇÃO · COLETA DE RESÍDUOS</span></div>
  <nav className="collection-page-nav" aria-label="Telas de coleta de resíduos">{pages.map(({icon,...p})=><NavLink key={p.to} to={p.to} end className={({isActive})=>'collection-page-link'+(isActive?' active':'')}>{createElement(icon,{size:19,'aria-hidden':true})}<span>{p.label}</span></NavLink>)}</nav>
  <div className="collection-surface">{children}</div>
 </div>;
}
