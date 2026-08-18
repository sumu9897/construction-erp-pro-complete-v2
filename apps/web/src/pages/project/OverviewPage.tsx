import {useParams} from 'react-router-dom';
import {CalendarClock,CircleDollarSign,Clock3,HandCoins,ReceiptText,TrendingUp,WalletCards} from 'lucide-react';
import {useProjectOverviewQuery} from '../../features/api/api';
import {LoadingPanel,ErrorPanel} from '../../components/ui/State';
import {StatCard} from '../../components/ui/StatCard';
import {Card,CardContent,CardHeader} from '../../components/ui/Card';
import {StatusBadge} from '../../components/ui/Badge';
import {Progress} from '../../components/ui/Progress';
import {money,pct,shortDate} from '../../utils/format';

export function ProjectOverviewPage(){
  const {id=''}=useParams();
  const {data,isLoading,isError}=useProjectOverviewQuery(id);
  if(isLoading)return <LoadingPanel/>;
  if(isError||!data)return <ErrorPanel/>;
  const {project:p,finance:f,recentActivities,activityStats}=data.data;
  const delayed=activityStats.find(x=>x._id==='Delayed')?.count??0;
  const active=activityStats.find(x=>x._id==='In Progress')?.count??0;
  return <div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Contract Value" value={money(p.contractValue)} detail={`Budget ${money(p.revisedBudget||p.originalBudget||0)}`} icon={CircleDollarSign}/>
      <StatCard label="Total Billed" value={money(f.billed)} detail={`Received ${money(f.received)}`} icon={ReceiptText}/>
      <StatCard label="Outstanding" value={money(f.due)} detail="Billed less received" icon={HandCoins} alert={f.due>0}/>
      <StatCard label="Estimated Profit" value={money(f.estimatedProfit)} detail={`Expense ${money(f.expense)}`} icon={TrendingUp}/>
    </div>
    <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
      <Card><CardHeader><div><div className="font-semibold">Delivery control</div><div className="text-xs text-slate-500">Planned vs actual project execution</div></div><CalendarClock size={18} className="text-slate-400"/></CardHeader><CardContent>
        <div className="grid gap-6 md:grid-cols-2"><div><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-slate-500">Actual progress</span><b>{pct(p.progressPercentage)}</b></div><Progress value={p.progressPercentage}/></div><div><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-slate-500">Planned progress</span><b>{pct(p.plannedProgress)}</b></div><Progress value={p.plannedProgress}/></div></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3"><Info label="Project start" value={shortDate(p.startDate)}/><Info label="Planned completion" value={shortDate(p.plannedEndDate)}/><Info label="Schedule variance" value={`${Math.round((p.progressPercentage||0)-(p.plannedProgress||0))}%`} danger={(p.progressPercentage||0)<(p.plannedProgress||0)}/></div>
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="mb-3 flex items-center justify-between"><div className="text-sm font-semibold">Activity health</div><div className="flex gap-2 text-xs"><span className="rounded-full bg-sky-50 px-2 py-1 text-sky-700">{active} active</span><span className="rounded-full bg-red-50 px-2 py-1 text-red-700">{delayed} delayed</span></div></div><div className="flex flex-wrap gap-2">{activityStats.map(s=><div key={s._id} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs shadow-sm"><StatusBadge status={s._id}/><b>{s.count}</b></div>)}</div></div>
      </CardContent></Card>
      <Card><CardHeader><div><div className="font-semibold">Financial controls</div><div className="text-xs text-slate-500">Current project balance snapshot</div></div><WalletCards size={18} className="text-slate-400"/></CardHeader><CardContent className="space-y-3"><MoneyRow label="Gross billed" value={f.billed}/><MoneyRow label="Cash received" value={f.received}/><MoneyRow label="Outstanding" value={f.due} strong/><MoneyRow label="Advance recovered" value={f.advanceRecovered}/><MoneyRow label="Retention held" value={f.retention}/><MoneyRow label="Project expenses" value={f.expense}/></CardContent></Card>
    </div>
    <Card className="mt-4"><CardHeader><div><div className="font-semibold">Current work schedule</div><div className="text-xs text-slate-500">First activities by execution sequence</div></div><Clock3 size={18} className="text-slate-400"/></CardHeader><CardContent className="p-0"><div className="divide-y divide-slate-100">{recentActivities.map(a=><div key={a._id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_160px_160px_140px] md:items-center"><div><div className="font-semibold text-slate-900">{a.sequence}. {a.activityName}</div><div className="mt-1 text-xs text-slate-500">{a.category||'General construction activity'}</div></div><div className="text-xs text-slate-500">{shortDate(a.plannedStartDate)} → {shortDate(a.plannedEndDate)}</div><div><div className="mb-1 flex justify-between text-xs"><span>Progress</span><b>{pct(a.progressPercentage)}</b></div><Progress value={a.progressPercentage}/></div><div><StatusBadge status={a.status}/></div></div>)}</div></CardContent></Card>
  </div>
}
function Info({label,value,danger=false}:{label:string;value:string;danger?:boolean}){return <div className="rounded-xl border border-slate-100 bg-white p-3"><div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</div><div className={`mt-1 text-sm font-bold ${danger?'text-red-600':'text-slate-900'}`}>{value}</div></div>}
function MoneyRow({label,value,strong=false}:{label:string;value:number;strong?:boolean}){return <div className={`flex items-center justify-between rounded-xl px-3 py-3 ${strong?'bg-navy text-white':'bg-slate-50'}`}><span className={`text-xs font-semibold ${strong?'text-slate-300':'text-slate-500'}`}>{label}</span><b className="text-sm">{money(value)}</b></div>}
