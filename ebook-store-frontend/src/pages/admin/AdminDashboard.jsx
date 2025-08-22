// src/pages/admin/AdminDashboard.jsx
import React from 'react';
import { api } from '../../api/client';
import {
  Paper, Box, Chip, Avatar, Tooltip, LinearProgress, Divider, IconButton
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PaidIcon from '@mui/icons-material/Paid';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { inr } from '../../utils/format';

export default function AdminDashboard(){
  const [loading, setLoading] = React.useState(true);
  const [orders, setOrders] = React.useState([]);
  const [booksCount, setBooksCount] = React.useState(null);
  const [usersCount, setUsersCount] = React.useState(null);

  React.useEffect(()=>{
    let mounted = true;

    const loadAll = async ()=>{
      setLoading(true);
      try{
        // pull up to ~1000 orders (5 pages x 200) sorted by date desc
        let page = 0, size = 200, all = [], last = false, guard = 0;
        while(!last && guard < 5){
          const { data } = await api.get('/api/admin/orders', { params: { page, size, sort:'createdAt,desc' }});
          const content = Array.isArray(data?.content) ? data.content : [];
          all = all.concat(content);
          last = !!data?.last || content.length < size;
          page += 1; guard += 1;
        }
        if (mounted) setOrders(all);

        // total counts (cheap: ask for size=1 and read totalElements)
        try{
          const { data } = await api.get('/api/admin/books', { params:{ page:0, size:1, sort:'title' }});
          if (mounted) setBooksCount(Number(data?.totalElements ?? 0));
        }catch{}

        try{
          const { data } = await api.get('/api/admin/users', { params:{ page:0, size:1, sort:'email' }});
          if (mounted) setUsersCount(Number(data?.totalElements ?? 0));
        }catch{}
      }finally{
        if (mounted) setLoading(false);
      }
    };

    loadAll();
    return ()=>{ mounted = false; };
  }, []);

  // ---- helpers / metrics ----------------------------------------------------
  const paidOrders = React.useMemo(()=> orders.filter(o=>o.status === 'PAID'), [orders]);

  // Treat PENDING as FAILED (aggregate)
  const failedOrders = React.useMemo(()=>{
    const bad = new Set(['FAILED','EXPIRED','PENDING']); // <- PENDING counted as FAILED
    return orders.filter(o => bad.has(String(o.status)));
  }, [orders]);

  const totalRevenue = React.useMemo(()=> paidOrders.reduce((s,o)=> s + Number(o.amount||0), 0), [paidOrders]);
  const avgOrderValue = React.useMemo(()=> paidOrders.length ? (totalRevenue / paidOrders.length) : 0, [totalRevenue, paidOrders.length]);

  const conversion = React.useMemo(()=>{
    const total = orders.length || 1;
    return (paidOrders.length / total) * 100;
  }, [orders.length, paidOrders.length]);

  // revenue last 30 days (bars + avg line + tooltips)
  const rev30 = React.useMemo(()=>{
    const byDay = new Map();
    paidOrders.forEach(o=>{
      const t = Date.parse(o.createdAt||''); if(!Number.isFinite(t)) return;
      const d = new Date(t);
      const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      byDay.set(key, (byDay.get(key)||0) + Number(o.amount||0));
    });

    const days = [];
    const now = new Date();
    for(let i=29;i>=0;i--){
      const d = new Date(now); d.setDate(d.getDate()-i);
      const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      days.push({ key, value: byDay.get(key)||0, date: d });
    }
    return days;
  }, [paidOrders]);

  const rev30Sum = React.useMemo(()=> rev30.reduce((s,d)=>s+d.value,0), [rev30]);
  const rev14Sum = React.useMemo(()=> rev30.slice(-14).reduce((s,d)=>s+d.value,0), [rev30]);
  const rev7Sum  = React.useMemo(()=> rev30.slice(-7).reduce((s,d)=>s+d.value,0), [rev30]);

  const chartGeom = React.useMemo(()=>{
    const w = 360, h = 120, pad = 20, gap = 2;
    const values = rev30.map(d=>d.value);
    const max = Math.max(1, ...values);
    const innerW = w - pad*2;
    const barW = Math.max(3, Math.floor((innerW - gap*(rev30.length-1)) / rev30.length));
    const avg = rev30.length ? (rev30.reduce((s,d)=>s+d.value,0) / rev30.length) : 0;

    const bars = rev30.map((d,i)=>{
      const x = pad + i*(barW+gap);
      const height = (d.value / max) * (h - pad*2);
      const y = (h - pad) - height;
      return { x, y, width: barW, height, value: d.value, label: d.date.toLocaleDateString() };
    });

    // gridlines (0, 25, 50, 75, 100%)
    const ticks = [0,0.25,0.5,0.75,1].map(p => ({
      y: (h - pad) - p*(h - pad*2),
      val: Math.round(max*p)
    }));

    const avgY = (h - pad) - (avg / max) * (h - pad*2);

    const xLabels = [
      { x: pad, text: rev30[0]?.date?.toLocaleDateString() || '' },
      { x: pad + (innerW/2), text: rev30[Math.floor(rev30.length/2)]?.date?.toLocaleDateString() || '' },
      { x: pad + innerW, text: rev30.at(-1)?.date?.toLocaleDateString() || '' },
    ];

    return { w, h, pad, bars, ticks, avgY, xLabels };
  }, [rev30]);

  const recent = React.useMemo(()=>{
    const sorted = [...orders].sort((a,b)=> (Date.parse(b.createdAt||'')||0) - (Date.parse(a.createdAt||'')||0));
    return sorted.slice(0,6);
  }, [orders]);

  const renderStatusChip = (statusRaw) => {
    const s = String(statusRaw || '').toUpperCase();
    const label = (s === 'PAID') ? 'PAID' : 'FAILED'; // pending maps to FAILED
    const color = (s === 'PAID') ? 'success' : 'error';
    return <Chip size="small" label={label} color={color} />;
  };

  // ---- UI -------------------------------------------------------------------
  return (
    <div className="space-y-4">
      {/* top KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={inr(totalRevenue)}
          subtitle={`${paidOrders.length} paid orders`}
          icon={<PaidIcon/>}
          accent="from-emerald-500/20 via-teal-500/20 to-cyan-500/20"
          loading={loading}
        />
        <StatCard
          title="Orders"
          value={orders.length}
          subtitle={
            <span className="flex items-center gap-2">
              <Chip size="small" color="success" label={`Paid ${paidOrders.length}`}/>
              <Chip size="small" color="error" label={`Failed ${failedOrders.length}`}/>
            </span>
          }
          icon={<ShoppingCartIcon/>}
          accent="from-sky-500/20 via-indigo-500/20 to-fuchsia-500/20"
          loading={loading}
        />
        <StatCard
          title="Avg Order Value"
          value={inr(avgOrderValue)}
          subtitle={
            <span className="flex items-center gap-2">
              <CheckCircleIcon fontSize="small" className="text-emerald-600" />
              <span className="text-slate-600">{conversion.toFixed(0)}% conversion</span>
            </span>
          }
          icon={<TrendingUpIcon/>}
          accent="from-amber-500/20 via-orange-500/20 to-rose-500/20"
          loading={loading}
        />
        <StatCard
          title="Catalog & Users"
          value={`${booksCount ?? '—'} books`}
          subtitle={
            <span className="flex items-center gap-3 text-slate-600">
              <span className="inline-flex items-center gap-1"><PeopleAltIcon fontSize="small"/> {usersCount ?? '—'}</span>
              <span className="inline-flex items-center gap-1"><LibraryBooksIcon fontSize="small"/> {booksCount ?? '—'}</span>
            </span>
          }
          icon={<PeopleAltIcon/>}
          accent="from-violet-500/20 via-purple-500/20 to-pink-500/20"
          loading={loading}
        />
      </div>

      {/* chart + breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue – meaningful 30d bars + avg */}
        <Paper elevation={0} className="rounded-2xl border overflow-hidden">
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Revenue (last 30 days)</div>
                <div className="text-lg font-bold">{inr(rev30Sum)}</div>
              </div>
              <div className="flex items-center gap-2">
                <Chip size="small" label="PAID only" />
              </div>
            </div>
          </div>
          <Divider/>
          <div className="px-3 py-3">
            <div className="w-full overflow-x-auto">
              <svg width="100%" viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`} preserveAspectRatio="none">
                {/* gridlines */}
                {chartGeom.ticks.map((t,i)=>(
                  <g key={i}>
                    <line x1="0" x2={chartGeom.w} y1={t.y} y2={t.y} stroke="rgba(2,6,23,0.06)" />
                  </g>
                ))}
                {/* bars */}
                {chartGeom.bars.map((b, i)=>(
                  <g key={i}>
                    <rect
                      x={b.x} y={b.y}
                      width={b.width} height={b.height}
                      rx="3"
                      fill="rgba(59,130,246,0.8)"
                    />
                    {/* native tooltip */}
                    <title>{`${b.label} — ${inr(b.value)}`}</title>
                  </g>
                ))}
                {/* average line */}
                <line
                  x1="0" x2={chartGeom.w} y1={chartGeom.avgY} y2={chartGeom.avgY}
                  stroke="rgba(16,185,129,0.9)" strokeDasharray="4 4"
                />
              </svg>
            </div>

            {/* quick stats */}
            <div className="px-1 mt-3 grid grid-cols-4 gap-2 text-xs">
              <Chip size="small" variant="outlined" label={`7d: ${inr(rev7Sum)}`} />
              <Chip size="small" variant="outlined" label={`14d: ${inr(rev14Sum)}`} />
              <Chip size="small" variant="outlined" label={`30d: ${inr(rev30Sum)}`} />
              <Chip size="small" variant="outlined" label={`AOV: ${inr(avgOrderValue)}`} />
            </div>

            {/* axis labels */}
            <div className="px-1 mt-2 flex items-center justify-between text-[10px] text-slate-500">
              <span>{chartGeom.xLabels[0].text}</span>
              <span>{chartGeom.xLabels[1].text}</span>
              <span>{chartGeom.xLabels[2].text}</span>
            </div>
          </div>
        </Paper>

        {/* Status breakdown (Paid vs Failed; PENDING folded into Failed) */}
        <Paper elevation={0} className="rounded-2xl border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Status Breakdown</div>
            <ScheduleIcon className="text-slate-500"/>
          </div>
          <Row label="Paid"   value={paidOrders.length}   color="success" />
          <Row label="Failed" value={failedOrders.length} color="error" />
          <Divider/>
          <div className="text-xs text-slate-500">
            Conversion: <span className="font-medium text-slate-700">{conversion.toFixed(1)}%</span>
          </div>
        </Paper>

        {/* Recent Orders */}
        <Paper elevation={0} className="rounded-2xl border overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <div className="text-sm font-semibold">Recent Orders</div>
          </div>
          <Divider/>
          <div className="divide-y">
            {loading ? (
              <div className="p-4"><LinearProgress/></div>
            ) : recent.length ? recent.map(o=>(
              <div key={o.id} className="p-3 sm:p-4 flex items-center gap-3">
                <Avatar sx={{ bgcolor:'rgba(16,185,129,.12)', color:'#065f46', width:36, height:36 }}>
                  {o.userEmail ? o.userEmail[0]?.toUpperCase() : 'U'}
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate font-medium">{o.userEmail || o.userId || '—'}</div>
                    <div className="text-sm font-semibold shrink-0">{inr(Number(o.amount||0))}</div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">{safeDateStr(o.createdAt)}</span>
                    {renderStatusChip(o.status)}
                  </div>
                </div>
                {(o.rpOrderId || o.rpLinkId) ? (
                  <Tooltip title="Open in Razorpay">
                    <IconButton size="small" onClick={()=>{
                      const id = o.rpOrderId || o.rpLinkId;
                      window.open(`https://dashboard.razorpay.com/app/search?q=${encodeURIComponent(id)}`,'_blank','noopener,noreferrer');
                    }}>
                      <OpenInNewIcon fontSize="inherit"/>
                    </IconButton>
                  </Tooltip>
                ) : null}
                {o.rpPaymentId ? (
                  <Tooltip title="Copy payment id">
                    <IconButton size="small" onClick={()=>navigator.clipboard.writeText(String(o.rpPaymentId))}>
                      <ContentCopyIcon fontSize="inherit"/>
                    </IconButton>
                  </Tooltip>
                ) : null}
              </div>
            )) : (
              <div className="p-4 text-sm text-slate-500">No orders yet.</div>
            )}
          </div>
        </Paper>
      </div>
    </div>
  );
}

/* --- tiny helpers --- */
function StatCard({ title, value, subtitle, icon, accent, loading }){
  return (
    <Paper elevation={0} className="rounded-2xl border overflow-hidden">
      <div className={`relative`}>
        <div className={`absolute inset-0 bg-gradient-to-r ${accent}`} />
        <div className="relative px-4 pt-4 pb-3 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-600">{title}</div>
            <div className="text-xl font-extrabold">{value}</div>
          </div>
          <Avatar sx={{ bgcolor:'white', color:'#0f766e', width:44, height:44, boxShadow:'0 8px 20px rgba(0,0,0,0.06)' }}>
            {icon}
          </Avatar>
        </div>
        <Divider/>
        <div className="relative px-4 py-2 text-sm text-slate-700">
          {loading ? <LinearProgress /> : subtitle || <span className="opacity-60">—</span>}
        </div>
      </div>
    </Paper>
  );
}

function Row({ label, value, color }){
  return (
    <div className="flex items-center gap-3">
      <div className="w-28 text-sm text-slate-600">{label}</div>
      <LinearProgress
        variant="determinate"
        value={100}
        sx={{
          flex:1, height:8, borderRadius:2,
          backgroundColor:'rgba(2,6,23,0.06)',
          '& .MuiLinearProgress-bar':{
            backgroundColor:
              color==='success' ? 'rgba(16,185,129,0.55)'
              : 'rgba(239,68,68,0.55)'
          }
        }}
      />
      <Chip size="small" color={color} label={value}/>
    </div>
  );
}

function safeDateStr(v){
  if(!v) return '—';
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toLocaleString() : '—';
}
