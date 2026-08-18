import {useParams} from 'react-router-dom';
import {useState} from 'react';
import {CalendarDays,Plus,Route} from 'lucide-react';
import {useActivitiesQuery,useCreateActivityMutation,useDeleteActivityMutation,useUpdateActivityMutation} from '../../features/api/api';
import {Card,CardContent,CardHeader} from '../../components/ui/Card';
import {Button} from '../../components/ui/Button';
import {Gantt} from '../../components/project/Gantt';
import {LoadingPanel,ErrorPanel,EmptyState} from '../../components/ui/State';
import {StatusBadge} from '../../components/ui/Badge';
import {Progress} from '../../components/ui/Progress';
import {shortDate} from '../../utils/format';

export function ActivitiesPage(){
  const {id=''}=useParams();
  const {data,isLoading,isError}=useActivitiesQuery(id);
  const [create,{isLoading:creating}]=useCreateActivityMutation();
  const [update]=useUpdateActivityMutation();
  const [remove]=useDeleteActivityMutation();
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({activityName:'',category:'Civil',sequence:'1',plannedStartDate:'',plannedEndDate:'',quantity:'',unit:'SFT'});
  if(isLoading)return <LoadingPanel/>;
  if(isError)return <ErrorPanel/>;
  const activities=data?.data??[];
  const submit=async(e:React.FormEvent)=>{e.preventDefault();await create({projectId:id,body:{...form,sequence:Number(form.sequence),quantity:form.quantity?Number(form.quantity):undefined}}).unwrap();setOpen(false);setForm({...form,activityName:'',sequence:String(Number(form.sequence)+1)})};
  return <div className="space-y-4">
    <Card><CardHeader><div className="flex items-center gap-3"><Route size={18} className="text-slate-400"/><div><div className="font-semibold">Work Activity Schedule</div><div className="text-xs text-slate-500">Planned vs actual timeline with dependency-safe completion</div></div></div><Button onClick={()=>setOpen(v=>!v)}><Plus size={16}/>Add Activity</Button></CardHeader>
      {open&&<CardContent className="border-b border-slate-100 bg-slate-50/60"><form onSubmit={submit} className="grid gap-3 md:grid-cols-4"><Input label="Activity name"><input className="input" required value={form.activityName} onChange={e=>setForm({...form,activityName:e.target.value})}/></Input><Input label="Category"><input className="input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></Input><Input label="Sequence"><input className="input" type="number" min="0" value={form.sequence} onChange={e=>setForm({...form,sequence:e.target.value})}/></Input><Input label="Unit"><input className="input" value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}/></Input><Input label="Planned start"><input className="input" type="date" value={form.plannedStartDate} onChange={e=>setForm({...form,plannedStartDate:e.target.value})}/></Input><Input label="Planned end"><input className="input" type="date" min={form.plannedStartDate||undefined} value={form.plannedEndDate} onChange={e=>setForm({...form,plannedEndDate:e.target.value})}/></Input><Input label="Planned quantity"><input className="input" type="number" min="0" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></Input><div className="flex items-end"><Button disabled={creating} className="w-full">{creating?'Adding…':'Add to schedule'}</Button></div></form></CardContent>}
      <CardContent className="p-0"><Gantt activities={activities}/></CardContent>
    </Card>
    <Card><CardHeader><div><div className="font-semibold">Activity register</div><div className="text-xs text-slate-500">Actual execution remains historically traceable</div></div><CalendarDays size={18} className="text-slate-400"/></CardHeader><CardContent className="p-0">{activities.length?<div className="divide-y divide-slate-100">{activities.map(a=><div key={a._id} className="grid gap-3 px-5 py-4 xl:grid-cols-[1.2fr_220px_220px_160px_180px] xl:items-center"><div><div className="font-semibold">{a.sequence}. {a.activityName}</div><div className="mt-1 text-xs text-slate-500">{a.category||'General'} {a.quantity?`· ${a.quantity} ${a.unit||''}`:''}</div></div><div className="text-xs text-slate-500"><b className="text-slate-700">Plan:</b> {shortDate(a.plannedStartDate)} → {shortDate(a.plannedEndDate)}</div><div className="text-xs text-slate-500"><b className="text-slate-700">Actual:</b> {shortDate(a.actualStartDate)} → {shortDate(a.actualEndDate)}</div><div><div className="mb-1 flex justify-between text-xs"><span>Progress</span><b>{Math.round(a.progressPercentage)}%</b></div><Progress value={a.progressPercentage}/></div><div className="flex items-center justify-between gap-2"><StatusBadge status={a.status}/><div className="flex flex-wrap items-center gap-2"><button onClick={async()=>{const name=prompt('Activity name',a.activityName);if(name===null)return;const progress=prompt('Progress %',String(a.progressPercentage));if(progress===null)return;try{await update({id:a._id,body:{activityName:name,progressPercentage:Number(progress),status:Number(progress)>=100?'Completed':Number(progress)>0?'In Progress':a.status}}).unwrap()}catch(e:any){alert(e?.data?.message||'Update failed')}}} className="text-xs font-semibold text-teal hover:underline">Edit</button>{a.status!=='Completed'&&<button onClick={()=>update({id:a._id,body:{status:'Completed'}})} className="text-xs font-semibold text-teal hover:underline">Complete</button>}<button onClick={async()=>{if(!confirm('Archive this activity? Approved work history will prevent deletion.'))return;try{await remove(a._id).unwrap()}catch(e:any){alert(e?.data?.message||'Archive failed')}}} className="text-xs font-semibold text-rose-600 hover:underline">Archive</button></div></div></div>)}</div>:<div className="p-5"><EmptyState title="No activities scheduled"/></div>}</CardContent></Card>
    <style>{`.input{height:42px;width:100%;border:1px solid #e2e8f0;border-radius:10px;padding:0 11px;background:white;outline:none}.input:focus{border-color:#0f766e;box-shadow:0 0 0 3px rgba(15,118,110,.08)}`}</style>
  </div>
}
function Input({label,children}:{label:string;children:React.ReactNode}){return <label><span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>{children}</label>}
