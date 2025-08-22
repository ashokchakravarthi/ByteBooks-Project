// src/pages/admin/OrdersAdmin.jsx
import React from 'react';
import { api } from '../../api/client';
import { DataGrid } from '@mui/x-data-grid';
import {
  Paper, TextField, InputAdornment, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Divider, Stack, Avatar, Box
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { inr } from '../../utils/format';

export default function OrdersAdmin(){
    
  const [rows, setRows] = React.useState([]);
  const [rowCount, setRowCount] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  // one source of truth for server pagination
  const [paginationModel, setPaginationModel] = React.useState({ page: 0, pageSize: 12 });

  const [q, setQ] = React.useState('');
  const [status, setStatus] = React.useState('');

  // details dialog
  const [open, setOpen] = React.useState(false);
  const [detail, setDetail] = React.useState(null);
  const [detailLoading, setDetailLoading] = React.useState(false);

  const load = React.useCallback(async ()=>{
    setLoading(true);
    try{
      const { page, pageSize } = paginationModel;
      const { data } = await api.get('/api/admin/orders', {
        params: { page, size: pageSize, sort:'createdAt,desc', q, status }
      });
      const content = Array.isArray(data?.content) ? data.content : [];
      setRows(content.map(o => ({ id: o.id, ...o })));
      setRowCount(Number(data?.totalElements) || content.length || 0);
    } finally {
      setLoading(false);
    }
  }, [paginationModel, q, status]);

  React.useEffect(()=>{ load(); }, [load]);

  const show = async(id)=>{
    setDetailLoading(true);
    setOpen(true);
    try{
      const { data } = await api.get(`/api/admin/orders/${id}`);
      setDetail(data);
    } finally {
      setDetailLoading(false);
    }
  };

  const StatusChip = ({value}) => {
    const map = {
      PAID:   {label:'PAID',   color:'success'},
      PENDING:{label:'FAILED',color:'error'},
      FAILED: {label:'FAILED', color:'error'},
      
    };
    const meta = map[value] || {label:value||'-', color:'default'};
    return <Chip size="small" variant="filled" color={meta.color} label={meta.label} />;
  };

  // safer date string
  const safeDateStr = (iso)=>{
    if(!iso) return '—';
    const t = Date.parse(iso);
    return Number.isFinite(t) ? new Date(t).toLocaleString() : '—';
  };

  const columns = [
    {
      field: 'createdAt',
      headerName: 'Date',
      width: 190,
      // keep raw ISO for sort; render pretty text
      valueGetter: (p) => p?.row?.createdAt ?? null,
      renderCell: (p) => safeDateStr(p?.row?.createdAt),
      sortComparator: (a, b) => (Date.parse(a||'')||0) - (Date.parse(b||'')||0),
    },
    { field:'userEmail', headerName:'Customer', flex:1, minWidth: 180 },
    {
      field:'amount',
      headerName:'Amount',
      width: 140,
      align: 'right',
      headerAlign: 'right',
      valueGetter: (p) => {
        const a = p?.row?.amount;
        const n = typeof a === 'number' ? a : Number(a);
        return Number.isFinite(n) ? n : null;
      },
      renderCell: (p) => inr(Number(p?.row?.amount) || 0),
      type: 'number',
      sortComparator: (a, b) => (Number(a||0) - Number(b||0)),
    },
    {
      field:'status',
      headerName:'Status',
      width: 120,
      renderCell: (p) => <StatusChip value={p?.row?.status}/>
    },
    {
      field:'rpPaymentId',
      headerName:'Payment',
      width: 170,
      renderCell: (p) => {
        const val = p?.row?.rpPaymentId;
        return val ? (
          <div className="flex items-center gap-4">
            <span title={val}>{String(val).slice(0,12)}…</span>
            <IconButton size="small" onClick={()=>navigator.clipboard.writeText(String(val))}>
              <ContentCopyIcon fontSize="inherit"/>
            </IconButton>
          </div>
        ) : <span className="text-slate-400">—</span>;
      }
    },
    {
      field:'rpOrderId',
      headerName:'RP Order/Link',
      flex:1,
      minWidth: 220,
      renderCell: (p) => {
        const o = p?.row || {};
        const id = o.rpOrderId || o.rpLinkId || '';
        if(!id) return <span className="text-slate-400">—</span>;
        return (
          <div className="flex items-center gap-4">
            <span title={id}>{String(id).slice(0,16)}…</span>
            <Tooltip title="Open in Razorpay (dashboard)">
              <IconButton
                size="small"
                onClick={()=> {
                  const q = encodeURIComponent(id);
                  window.open(`https://dashboard.razorpay.com/app/search?q=${q}`,'_blank','noopener,noreferrer');
                }}
              >
                <OpenInNewIcon fontSize="inherit"/>
              </IconButton>
            </Tooltip>
          </div>
        );
      }
    },
  ];

  

  return (
    <div>
      {/* Controls */}
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
        <h1 className="text-2xl font-extrabold">Orders</h1>
        <div className="flex items-center gap-2">
          <TextField
            size="small"
            placeholder="Search email / payment / order id…"
            value={q}
            onChange={(e)=>{ setPaginationModel(m=>({...m, page:0})); setQ(e.target.value); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
          <TextField
            size="small"
            select
            SelectProps={{ native:true }}
            label="Status"
            value={status}
            onChange={(e)=>{ setPaginationModel(m=>({...m, page:0})); setStatus(e.target.value); }}
          >
            <option value="">All</option>
            <option value="PAID">PAID</option>
            <option value="PENDING">PENDING</option>
            <option value="FAILED">FAILED</option>
            
          </TextField>
        </div>
      </div>

      {/* Grid */}
      <Paper elevation={0} className="p-2 rounded-2xl border">
        <div style={{ height: 650, width: '100%' }}>
          <DataGrid
            getRowId={(r)=>r.id}
            rows={rows}
            columns={columns}
            pagination
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            rowCount={rowCount}
            loading={loading}
            onRowClick={(p)=> p?.id && show(p.id)}
            disableRowSelectionOnClick
            sx={{
              border:'none',
              '& .MuiDataGrid-columnHeaders':{
                background:'linear-gradient(90deg, rgba(16,185,129,.08), rgba(20,184,166,.08))',
                borderBottom:'1px solid rgba(0,0,0,0.06)'
              },
              '& .MuiDataGrid-row:hover':{ backgroundColor:'rgba(0,0,0,0.02)' },
              '& .MuiDataGrid-cell': { borderBottomColor:'rgba(0,0,0,0.06)' }
            }}
          />
        </div>
      </Paper>

      {/* Details — dialog card */}
      <Dialog
        open={open}
        onClose={()=>setOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          backdrop: { style:{ background:'rgba(0,0,0,.35)', backdropFilter:'blur(2px)' } }
        }}
        PaperProps={{
          sx:{
            borderRadius: 4,
            overflow: 'hidden',
            p: 0,
            background: `linear-gradient(135deg, rgba(255,255,255,0.70), rgba(255,255,255,0.62))`,
            backdropFilter: 'saturate(160%) blur(16px)',
            WebkitBackdropFilter: 'saturate(160%) blur(16px)',
            border: '1px solid rgba(255,255,255,0.7)',
            boxShadow: '0 24px 80px rgba(16,185,129,0.25)',
          }
        }}
      >
        <DialogTitle sx={{ p:0 }}>
          <Box
            sx={{
              px:3, py:2.2,
              display:'flex', alignItems:'center', justifyContent:'space-between',
              background:`linear-gradient(90deg, rgba(16,185,129,.18), rgba(20,184,166,.18), rgba(6,182,212,.18))`,
              borderBottom:'1px solid rgba(0,0,0,.06)'
            }}
          >
            <Box sx={{ display:'flex', alignItems:'center', gap:1.5, minWidth:0 }}>
              <Avatar sx={{ bgcolor:'rgba(16,185,129,.15)', color:'#065f46', width:40, height:40 }}>
                <SellOutlinedIcon fontSize="small" />
              </Avatar>
              <Box sx={{ minWidth:0 }}>
                <div className="text-xs text-slate-600">Order</div>
                <div className="font-bold leading-tight truncate" title={detail?.id || ''}>
                  {detail?.id ? detail.id : '—'}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <AccessTimeIcon fontSize="inherit"/>{detail ? safeDateStr(detail.createdAt) : '—'}
                </div>
              </Box>
            </Box>

            <Box sx={{ display:'flex', alignItems:'center', gap:2, flexWrap:'wrap', justifyContent:'flex-end' }}>
              <StatusChip value={detail?.status}/>
              <Box sx={{ textAlign:'right', lineHeight:1 }}>
                <div className="text-[11px] text-slate-500">Amount</div>
                <div className="text-xl font-extrabold">{inr(Number(detail?.amount||0))}</div>
              </Box>
              <IconButton onClick={()=>setOpen(false)} aria-label="close"><CloseRoundedIcon/></IconButton>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px:3, py:2 }}>
          {detailLoading ? (
            <div className="space-y-3">
              <div className="h-6 bg-black/5 rounded-xl animate-pulse w-1/2"/>
              <div className="h-5 bg-black/5 rounded-xl animate-pulse w-1/3"/>
              <div className="h-24 bg-black/5 rounded-2xl animate-pulse"/>
            </div>
          ) : !detail ? (
            <div className="text-sm text-slate-500">No details.</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-16">
              {/* Left: identifiers + customer */}
              <div className="space-y-10">
                <section>
                  <div className="font-semibold mb-2">Customer</div>
                  <Stack spacing={1.2}>
                    <Row icon={<PersonOutlineIcon fontSize="small"/>} label="Email" value={detail.userEmail || detail.userId || '—'} />
                  </Stack>
                </section>

                <section>
                  <div className="font-semibold mb-2">Identifiers</div>
                  <Stack spacing={1.2}>
                    <CopyRow label="Payment" value={detail.rpPaymentId}/>
                    <CopyRow
                      label={detail.rpOrderId ? 'RP Order' : 'RP Link'}
                      value={detail.rpOrderId || detail.rpLinkId}
                      onOpenDash={(id)=> window.open(`https://dashboard.razorpay.com/app/search?q=${encodeURIComponent(id)}`,'_blank')}
                    />
                  </Stack>
                </section>
              </div>

              {/* Right: items */}
              <div className="space-y-2">
                <div className="font-semibold mb-2">Items</div>
                {detail.items?.length ? detail.items.map((it)=>(
                  <div key={it.bookId} className="flex items-center justify-between rounded-xl border px-3 py-2"
                       style={{ background:'rgba(255,255,255,.85)', borderColor:'rgba(0,0,0,.06)' }}>
                    <div className="truncate pr-3">
                      <div className="font-medium leading-tight">{it.title}</div>
                      <div className="text-xs text-slate-500">{it.author}</div>
                    </div>
                    <div className="text-sm font-semibold">{inr(Number(it.price||0))}</div>
                  </div>
                )) : <div className="text-sm text-slate-500">No items.</div>}
              </div>
            </div>
          )}
        </DialogContent>

        <Divider sx={{ opacity:.6 }}/>
        <DialogActions sx={{ px:3, py:2 }}>
          {!!detail?.rpLinkId && (
            <Button
              variant="outlined"
              onClick={()=> window.open(`https://dashboard.razorpay.com/app/search?q=${encodeURIComponent(detail.rpLinkId)}`,'_blank')}
              startIcon={<OpenInNewIcon/>}
            >
              Open in Razorpay
            </Button>
          )}
          <Box sx={{ flex:1 }}/>
          <Button onClick={()=>setOpen(false)} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

/* helpers */
function Row({ icon, label, value }){
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="flex items-center gap-1.5 text-slate-600"><span className="opacity-70">{icon}</span><span>{label}</span></div>
      <div className="truncate" title={String(value||'')}>{value || '—'}</div>
    </div>
  );
}

function CopyRow({ label, value, onOpenDash }){
  if(!value) return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-600">{label}</span><span className="text-slate-400">—</span>
    </div>
  );
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="text-slate-600">{label}</div>
      <div className="flex items-center gap-2 min-w-0">
        <span className="truncate" title={String(value)}>{String(value)}</span>
        <Tooltip title="Copy">
          <IconButton size="small" onClick={()=>navigator.clipboard.writeText(String(value))}>
            <ContentCopyIcon fontSize="inherit"/>
          </IconButton>
        </Tooltip>
        {onOpenDash && (
          <Tooltip title="Open in Razorpay">
            <IconButton size="small" onClick={()=>onOpenDash(String(value))}>
              <OpenInNewIcon fontSize="inherit"/>
            </IconButton>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
