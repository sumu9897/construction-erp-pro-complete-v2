import {useMemo,useState} from 'react';
import {NavLink,Outlet,useNavigate} from 'react-router-dom';
import {BarChart3,Bell,Boxes,Building2,ChevronDown,CircleDollarSign,ClipboardList,FileText,HardHat,LayoutDashboard,LogOut,Menu,PackageSearch,Receipt,Search,Settings,ShieldCheck,Truck,Users,Warehouse,X} from 'lucide-react';
import {useDispatch,useSelector} from 'react-redux';
import type {RootState} from '../store';
import {logoutLocal} from '../features/auth/authSlice';
import {useGlobalSearchQuery,useNotificationsQuery} from '../features/api/api';
import {cn} from '../utils/cn';
import {Button} from '../components/ui/Button';
import {money} from '../utils/format';

const nav=[
 ['Dashboard','/dashboard',LayoutDashboard],['Clients','/clients',Building2],['Projects','/projects',HardHat],['Invoices','/invoices',Receipt],['Payments','/payments',CircleDollarSign],['Expenses','/expenses',ClipboardList],['Materials','/materials',Boxes],['Warehouse','/warehouse',Warehouse],['Purchases','/purchases',Truck],['Suppliers','/suppliers',PackageSearch],['Employees','/employees',Users],['Subcontractors','/subcontractors',HardHat],['Reports','/reports',BarChart3],['Work Orders','/work-orders',ClipboardList],['Documents','/documents',FileText],['Users & Roles','/users',Users],['Audit Logs','/audit-logs',ShieldCheck],['Settings','/settings',Settings]
] as const;

export function AppLayout(){
  const [open,setOpen]=useState(false);
  const [search,setSearch]=useState('');
  const [searchOpen,setSearchOpen]=useState(false);
  const user=useSelector((s:RootState)=>s.auth.user);
  const dispatch=useDispatch();
  const navigate=useNavigate();
  const term=search.trim();
  const searchQuery=useGlobalSearchQuery(term,{skip:term.length<2});
  const notifications=useNotificationsQuery();
  const unread=useMemo(()=>notifications.data?.data.filter((n:any)=>!n.isRead).length??0,[notifications.data]);
  const logout=()=>{dispatch(logoutLocal());navigate('/login')};
  const go=(to:string)=>{setSearch('');setSearchOpen(false);navigate(to)};
  const result=searchQuery.data?.data;
  const hasResults=Boolean(result&&(result.projects.length||result.bills.length||result.payments.length));

  return <div className="min-h-screen bg-[#f6f8fb] text-slate-900">
    <div className={cn('fixed inset-y-0 left-0 z-50 w-[278px] border-r border-slate-800 bg-navy text-white transition-transform lg:translate-x-0',open?'translate-x-0':'-translate-x-full')}>
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-5"><NavLink to="/dashboard" className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-navy"><HardHat size={22}/></div><div><div className="font-bold tracking-tight">Construction ERP</div><div className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Enterprise Suite</div></div></NavLink><button onClick={()=>setOpen(false)} className="lg:hidden"><X/></button></div>
      <div className="h-[calc(100vh-160px)] overflow-y-auto px-3 py-4 scrollbar-thin"><div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Workspace</div>{nav.map(([label,to,Icon])=><NavLink onClick={()=>setOpen(false)} key={to} to={to} className={({isActive})=>cn('mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',isActive?'bg-white text-navy shadow-sm':'text-slate-300 hover:bg-white/7 hover:text-white')}><Icon size={18}/><span>{label}</span></NavLink>)}</div>
      <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-3"><button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-300 hover:bg-white/10 hover:text-white"><LogOut size={18}/><span>Sign out</span></button></div>
    </div>
    <div className="lg:pl-[278px]"><header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-7"><div className="flex items-center gap-3"><button onClick={()=>setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 lg:hidden"><Menu size={20}/></button><div className="relative hidden w-[360px] md:block"><div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"><Search size={17} className="text-slate-400"/><input aria-label="Global search" value={search} onFocus={()=>setSearchOpen(true)} onChange={e=>{setSearch(e.target.value);setSearchOpen(true)}} placeholder="Search project, invoice, payment…" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"/>{search&&<button aria-label="Clear search" onClick={()=>setSearch('')}><X size={15} className="text-slate-400"/></button>}</div>{searchOpen&&term.length>=2&&<div className="absolute left-0 right-0 top-[52px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"><div className="border-b border-slate-100 px-4 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Global search</div>{searchQuery.isFetching?<div className="px-4 py-5 text-sm text-slate-500">Searching authorized projects…</div>:hasResults?<div className="max-h-[420px] overflow-y-auto p-2">{result?.projects.map((r:any)=><button key={`p-${r._id}`} onClick={()=>go(`/projects/${r._id}/overview`)} className="flex w-full items-start justify-between rounded-xl px-3 py-2.5 text-left hover:bg-slate-50"><div><div className="text-xs font-bold text-teal">PROJECT</div><div className="text-sm font-semibold">{r.projectCode} · {r.projectName}</div><div className="text-xs text-slate-400">{r.location||'No location'}</div></div></button>)}{result?.bills.map((r:any)=><button key={`b-${r._id}`} onClick={()=>go(`/projects/${String(r.projectId)}/bills`)} className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-slate-50"><div><div className="text-xs font-bold text-indigo-600">BILL</div><div className="text-sm font-semibold">{r.invoiceNumber}</div></div><span className="text-xs font-semibold">{money(r.netPayable)}</span></button>)}{result?.payments.map((r:any)=><button key={`pay-${r._id}`} onClick={()=>go(`/projects/${String(r.projectId)}/payments`)} className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-slate-50"><div><div className="text-xs font-bold text-emerald-600">PAYMENT</div><div className="text-sm font-semibold">{r.paymentCode||r.transactionReference||'Payment'}</div></div><span className="text-xs font-semibold">{money(r.amount)}</span></button>)}</div>:<div className="px-4 py-5 text-sm text-slate-500">No authorized project, bill or payment matched “{term}”.</div>}</div>}</div></div><div className="flex items-center gap-2"><button onClick={()=>navigate('/notifications')} title="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600"><Bell size={18}/>{unread>0&&<span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-500 px-1 text-center text-[10px] font-bold leading-5 text-white">{unread>99?'99+':unread}</span>}</button><Button className="hidden sm:inline-flex" onClick={()=>navigate('/projects')}>+ New Project</Button><button onClick={()=>navigate('/account/security')} title="Account security" className="ml-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5"><div className="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-xs font-bold text-white">{user?.name?.slice(0,2).toUpperCase()||'AD'}</div><div className="hidden text-left md:block"><div className="max-w-32 truncate text-xs font-semibold">{user?.name||'ERP User'}</div><div className="text-[10px] text-slate-500">{user?.role||'Authorized user'}</div></div><ChevronDown size={14} className="text-slate-400"/></button></div></header><main className="mx-auto max-w-[1680px] p-4 lg:p-7"><Outlet/></main></div>
    {open&&<button aria-label="Close menu" onClick={()=>setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"/>}
  </div>
}
