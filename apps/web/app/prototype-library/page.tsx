'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight, Search, LayoutDashboard, Home, Building2, Users, CalendarDays,
  ClipboardList, ShieldCheck, Sparkles, Workflow, CircleCheck, Clock3, Lightbulb,
  ChevronRight, ExternalLink, Layers3, SlidersHorizontal
} from 'lucide-react';

type Status = 'Implemented' | 'Partial' | 'Planned';
type Area = 'All' | 'Marketplace' | 'Customer journey' | 'Supply' | 'Operations' | 'Intelligence';
type Prototype = {
  id: string; title: string; area: Exclude<Area,'All'>; status: Status;
  summary: string; route?: string; routeLabel?: string; screens: string[];
  next: string;
};

const prototypes: Prototype[] = [
  { id:'home', title:'Marketplace homepage', area:'Marketplace', status:'Implemented', summary:'Main GoNest entry point for property discovery, featured content and supply-side calls to action.', route:'/', routeLabel:'Open homepage', screens:['Primary navigation','Search entry points','Featured homes / projects','List with GoNest','Trust and support content'], next:'Keep homepage claims tied to live inventory and verified operational capability.' },
  { id:'rent', title:'Rental discovery', area:'Marketplace', status:'Partial', summary:'Rental search and listing discovery. Validate the exact filters, map behaviour and availability freshness before calling the journey complete.', route:'/listings?purpose=rent', routeLabel:'Open listings', screens:['Rental intent','Locality and budget filters','Listing cards','Property detail','Contact / visit action'], next:'Confirm live listing route and query behaviour; test filters against the actual result set.' },
  { id:'buy', title:'Buy property discovery', area:'Marketplace', status:'Partial', summary:'Residential purchase discovery through the common listing experience.', route:'/listings?purpose=sale', routeLabel:'Open listings', screens:['Buy intent','Budget and configuration','Search results','Property detail','Enquiry'], next:'Verify sale filters, listing freshness and the customer hand-off.' },
  { id:'projects', title:'New projects directory', area:'Marketplace', status:'Partial', summary:'Project discovery with source-linked project information. Project references must not be mistaken for live unit inventory.', route:'/projects', routeLabel:'Open projects', screens:['Project directory','Project detail','Developer information','Project enquiry','Visit request'], next:'Show unit availability only when unit-level source and freshness are present.' },
  { id:'agents', title:'Agent and brokerage directory', area:'Marketplace', status:'Implemented', summary:'Public discovery of agent and brokerage profiles.', route:'/agents', routeLabel:'Open agents', screens:['Agent directory','Agent profile','Public brokerage information','Related listings','Contact action'], next:'Make verification evidence, service area and profile freshness visible where available.' },
  { id:'property-enquiry', title:'Property enquiry', area:'Customer journey', status:'Implemented', summary:'Customer can contact the listing owner or agent with consent and create a persistent enquiry record.', route:'/listings', routeLabel:'Open listings', screens:['Contact form','Consent copy','Enquiry submission','Confirmation state','Lead record'], next:'Test success, retry, duplicate submission and notification delivery.' },
  { id:'visit-booking', title:'Schedule a property visit', area:'Customer journey', status:'Implemented', summary:'Visit request workflow with date, time, visitor details and consent. A request is not a confirmed appointment until the responsible party confirms it.', route:'/listings', routeLabel:'Open listings', screens:['Select date','Available time slots','Visitor details','Consent','Booking reference / status'], next:'Run end-to-end tests for slot conflicts, confirmation, cancellation and notification retries.' },
  { id:'customer-dashboard', title:'Customer account dashboard', area:'Customer journey', status:'Partial', summary:'Customer activity area for saved homes, enquiries, visits and saved searches, subject to account state and connected data.', route:'/dashboard', routeLabel:'Open dashboard', screens:['Account overview','Saved homes','Enquiries','Visit requests','Saved searches'], next:'Validate every panel with real authenticated accounts and clear empty/error states.' },
  { id:'owner-onboarding', title:'Owner listing onboarding', area:'Supply', status:'Partial', summary:'Owner / agent role selection and property submission workflow.', route:'/dashboard/new', routeLabel:'Open listing form', screens:['Choose account role','Property basics','Location and pricing','Media upload','Submit for review'], next:'Verify ownership authority, duplicate checks, media rights and moderation states.' },
  { id:'supply-workspace', title:'Owner and agent workspace', area:'Supply', status:'Partial', summary:'Manage listings, leads and visit requests from an authenticated account workspace.', route:'/dashboard', routeLabel:'Open workspace', screens:['My listings','Listing status','Enquiries','Visit requests','Performance overview'], next:'Check role-based permissions, assignment, follow-up and listing lifecycle.' },
  { id:'builder-onboarding', title:'Builder / developer onboarding', area:'Supply', status:'Partial', summary:'Project and developer supply workflow. Do not imply that all builder inventory or unit availability is live.', route:'/dashboard/supply?role=builder', routeLabel:'Open supply workspace', screens:['Organization identity','Project details','Official source links','Project media','Review and approval'], next:'Add source provenance, project registration review and dated unit availability observations.' },
  { id:'admin', title:'Admin operations dashboard', area:'Operations', status:'Partial', summary:'Internal administration and moderation surface for GoNest operations.', route:'/admin', routeLabel:'Open admin', screens:['Admin overview','Pending listings','Lead and visit review','User / agent review','Audit trail'], next:'Verify admin-only access, audit logging, least privilege and operational queue ownership.' },
  { id:'lead-management', title:'Enquiry and lead management', area:'Operations', status:'Partial', summary:'Operational view of enquiries and visit activity; the target is one accountable workflow rather than disconnected inboxes.', route:'/enquiries', routeLabel:'Open enquiries', screens:['New enquiry','Assignment','Response status','Follow-up','Outcome'], next:'Connect assignment, response SLA, follow-up tasks and notification retries to a canonical lead timeline.' },
  { id:'project-enquiries', title:'Project enquiries and visits', area:'Operations', status:'Partial', summary:'Project-specific enquiry and visit requests in the supply workspace.', route:'/dashboard/project-enquiries', routeLabel:'Open project enquiries', screens:['Project enquiry list','Customer details','Visit request','Owner response','Outcome'], next:'Unify this workflow with the canonical leads, visits and notifications system.' },
  { id:'demo-inventory', title:'Demo inventory QA view', area:'Operations', status:'Implemented', summary:'Read-only demonstration inventory view for quality assurance; demo records are not production customer inventory.', route:'/demo-inventory', routeLabel:'Open demo inventory', screens:['Demo inventory','Sample-data distinction','Read-only QA review'], next:'Keep demo/sample inventory isolated from public production discovery.' },
  { id:'homepage-curation', title:'Homepage content management', area:'Operations', status:'Partial', summary:'Admin curation of featured homepage projects and content. Recent implementation work exists, but full role-based verification is still required.', route:'/admin', routeLabel:'Open admin', screens:['Featured project selection','Homepage ordering','Save changes','Public homepage rendering'], next:'Verify secure admin API, persistence, empty states and public rendering in preview.' },
  { id:'ai-search', title:'AI-assisted property search', area:'Intelligence', status:'Planned', summary:'Natural-language search grounded in actual GoNest listings, with deterministic filters and no fabricated inventory.', screens:['Natural-language query','Intent extraction','Grounded result set','Filter refinement','No-result fallback'], next:'Build only after live inventory coverage and search evaluation data are adequate.' },
  { id:'recommendations', title:'Personalised home recommendations', area:'Intelligence', status:'Planned', summary:'Explainable recommendations based on a customer’s budget, location, property preferences and saved activity.', screens:['Preference capture','Candidate properties','Reason for recommendation','Feedback','Updated results'], next:'Start with transparent rules; measure relevance before adding model-driven ranking.' },
  { id:'rental-workflow', title:'End-to-end rental transaction workspace', area:'Intelligence', status:'Planned', summary:'A shared, trackable journey from enquiry through visit, negotiation, agreement and handover, with human confirmation at every consequential step.', screens:['Lead qualification','Visit and follow-up','Offer / negotiation notes','Agreement checklist','Closure and feedback'], next:'Prototype the workflow with real operators; do not imply legal verification or automated closure.' },
  { id:'agent-crm', title:'Agent CRM and productivity', area:'Intelligence', status:'Planned', summary:'A focused operating system for agent leads, tasks, visits, follow-ups and deal pipeline.', screens:['Lead inbox','Daily tasks','Visit calendar','Deal stages','Agent performance'], next:'Validate willingness to pay and daily usage with a small group of active agents.' },
  { id:'builder-analytics', title:'Builder inventory and campaign analytics', area:'Intelligence', status:'Planned', summary:'Project inventory freshness, enquiry quality, visit outcomes and campaign reporting for developers.', screens:['Project portfolio','Unit status and source date','Enquiry funnel','Visit outcomes','Campaign report'], next:'Require verified project and unit records before presenting availability or performance claims.' },
];

const areas: Area[] = ['All','Marketplace','Customer journey','Supply','Operations','Intelligence'];
const statusStyles: Record<Status,string> = {
  Implemented:'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Partial:'bg-amber-50 text-amber-800 ring-amber-200',
  Planned:'bg-slate-100 text-slate-600 ring-slate-200'
};
const areaIcon: Record<Exclude<Area,'All'>, typeof Home> = {
  Marketplace:Home, 'Customer journey':Workflow, Supply:Building2, Operations:LayoutDashboard, Intelligence:Sparkles
};

export default function PrototypeLibraryPage() {
  const [area,setArea] = useState<Area>('All');
  const [status,setStatus] = useState<'All'|Status>('All');
  const [query,setQuery] = useState('');
  const [selected,setSelected] = useState<string|null>(null);
  const visible = useMemo(()=>prototypes.filter(p =>
    (area==='All'||p.area===area) && (status==='All'||p.status===status) &&
    (p.title+' '+p.summary+' '+p.screens.join(' ')).toLowerCase().includes(query.toLowerCase())
  ),[area,status,query]);
  const active = prototypes.find(p=>p.id===selected);
  const counts = {
    total:prototypes.length,
    implemented:prototypes.filter(p=>p.status==='Implemented').length,
    partial:prototypes.filter(p=>p.status==='Partial').length,
    planned:prototypes.filter(p=>p.status==='Planned').length
  };

  return <main className="min-h-screen bg-[#f6f8fb] text-slate-900">
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950">← Back to GoNest</Link>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">Product workspace · Prototype catalogue</span>
      </div>

      <section className="overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-sm sm:p-9">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_.6fr] lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100"><Layers3 size={14}/> GO NEST PRODUCT LIBRARY</div>
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">Every GoNest journey.<br/><span className="text-blue-300">One place to explore.</span></h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">A working inventory of the current product, operational workflows and future concepts. Open existing product routes or inspect a prototype brief to see what exists and what remains to build.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {[['Total modules',counts.total],['Implemented',counts.implemented],['Partially built',counts.partial],['Planned',counts.planned]].map(([label,value])=><div key={label} className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><div className="text-2xl font-bold">{value}</div><div className="mt-1 text-xs text-slate-300">{label}</div></div>)}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={17} className="text-emerald-600"/> Source of truth</div><p className="mt-2 text-xs leading-5 text-slate-500">Existing routes are linked to the GoNest application. Planned concepts are clearly labelled and do not claim to be live.</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm font-bold"><Workflow size={17} className="text-blue-600"/> End-to-end journeys</div><p className="mt-2 text-xs leading-5 text-slate-500">Explore customer discovery, supply onboarding, enquiries, visits and internal operations as connected workflows.</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 text-sm font-bold"><Sparkles size={17} className="text-violet-600"/> Future product</div><p className="mt-2 text-xs leading-5 text-slate-500">AI search, recommendations, rental workflow and CRM concepts are separated from current functionality.</p></div>
      </section>

      <section className="mt-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">Prototype catalogue</h2>
            <p className="mt-1 text-sm text-slate-500">Select a module to inspect its screens, current status and next build step.</p>
          </div>
          <div className="relative w-full lg:max-w-sm"><Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search modules or workflows…" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"/></div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {areas.map(a=><button key={a} onClick={()=>setArea(a)} className={'rounded-full px-4 py-2 text-xs font-bold transition '+(area===a?'bg-slate-900 text-white':'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>{a}</button>)}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-slate-400"/>
          <div className="flex flex-wrap gap-2">{(['All','Implemented','Partial','Planned'] as const).map(s=><button key={s} onClick={()=>setStatus(s)} className={'rounded-lg px-3 py-1.5 text-xs font-semibold '+(status===s?'bg-blue-50 text-blue-700 ring-1 ring-blue-200':'text-slate-500 hover:bg-white')}>{s==='All'?'All statuses':s}</button>)}</div>
          <span className="ml-auto text-xs text-slate-400">{visible.length} modules</span>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map(p=>{
            const Icon=areaIcon[p.area];
            return <article key={p.id} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.03)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><Icon size={19}/></div>
                <span className={'rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 '+statusStyles[p.status]}>{p.status}</span>
              </div>
              <div className="mt-4 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">{p.area}</div>
              <h3 className="mt-1 text-base font-extrabold">{p.title}</h3>
              <p className="mt-2 min-h-[60px] text-sm leading-5 text-slate-500">{p.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{p.screens.slice(0,3).map(s=><span key={s} className="rounded-md bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-500">{s}</span>)}{p.screens.length>3&&<span className="px-1 py-1 text-[10px] text-slate-400">+{p.screens.length-3}</span>}</div>
              <div className="mt-auto flex items-center gap-3 border-t border-slate-100 pt-4 mt-5">
                <button onClick={()=>setSelected(p.id)} className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 hover:text-blue-700">View prototype brief <ChevronRight size={14}/></button>
                {p.route&&<Link href={p.route} className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900">{p.routeLabel}<ArrowUpRight size={14}/></Link>}
              </div>
            </article>
          })}
          {visible.length===0&&<div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><Search className="mx-auto text-slate-300" size={26}/><p className="mt-3 text-sm font-semibold">No matching prototypes</p><p className="mt-1 text-xs text-slate-500">Try another search or clear the filters.</p><button onClick={()=>{setQuery('');setArea('All');setStatus('All')}} className="mt-4 text-xs font-bold text-blue-700">Clear filters</button></div>}
        </div>
      </section>

      <section className="mt-9 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-6">
        <div className="flex items-start gap-3"><Lightbulb size={20} className="mt-0.5 shrink-0 text-blue-700"/><div><h2 className="text-sm font-extrabold text-slate-900">Important product rule</h2><p className="mt-1 text-sm leading-6 text-slate-600">A requested visit is not a confirmed visit. A project record is not available unit inventory. A listing is not proof of current availability. Prototype labels and future designs must preserve these distinctions.</p></div></div>
      </section>
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400"><span>GoNest · Product prototype library</span><span>Internal product workspace · Not a customer-facing feature</span></footer>
    </div>

    {active&&<div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onClick={()=>setSelected(null)}>
      <div role="dialog" aria-modal="true" aria-labelledby="prototype-title" onClick={e=>e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><div className="text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">{active.area} · {active.status}</div><h2 id="prototype-title" className="mt-2 text-2xl font-extrabold tracking-tight">{active.title}</h2></div><button onClick={()=>setSelected(null)} aria-label="Close prototype details" className="rounded-full bg-slate-100 px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-200">✕</button></div>
        <p className="mt-4 text-sm leading-6 text-slate-600">{active.summary}</p>
        <div className="mt-6"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Prototype screens / steps</h3><ol className="mt-3 space-y-2">{active.screens.map((s,i)=><li key={s} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3 text-sm"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-slate-500 ring-1 ring-slate-200">{i+1}</span><span className="font-medium text-slate-700">{s}</span></li>)}</ol></div>
        <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4"><div className="text-xs font-extrabold text-amber-900">Next validation / build step</div><p className="mt-1 text-sm leading-5 text-amber-800">{active.next}</p></div>
        <div className="mt-6 flex flex-wrap gap-3">{active.route&&<Link href={active.route} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-700">{active.routeLabel}<ExternalLink size={15}/></Link>}<button onClick={()=>setSelected(null)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Close</button></div>
      </div>
    </div>}
  </main>;
}
