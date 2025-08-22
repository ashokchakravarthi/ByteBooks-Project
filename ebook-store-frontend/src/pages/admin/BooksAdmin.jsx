// src/pages/admin/BooksAdmin.jsx
import React from 'react';
import { api } from '../../api/client';
import { DataGrid } from '@mui/x-data-grid';
import {
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack,
  Paper, Tooltip, IconButton, InputAdornment
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';

// If you already have this exported elsewhere, you can import it instead.
// import { inr } from '../../utils/currency';
const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
    .format(Number.isFinite(Number(n)) ? Number(n) : 0);

/* ---------- Create / Edit Book ---------- */
function BookForm({ open, onClose, onSave, initial }) {
  const [f, setF] = React.useState(initial || {});
  React.useEffect(() => { setF(initial || {}); }, [initial]);
  const set = (k) => (e) => setF(v => ({ ...v, [k]: e.target.value }));

  const handleSave = () => {
    const normalized = {
      ...f,
      // normalize to number (or null) so backend gets the right type
      price: f.price === '' || f.price == null ? null : Number(f.price),
    };
    onSave(normalized);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle className="font-bold">{f?.id ? 'Edit Book' : 'Create Book'}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} mt={1}>
          {!f.id && <TextField label="ISBN" value={f.isbn || ''} onChange={set('isbn')} required />}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField label="Title" value={f.title || ''} onChange={set('title')} fullWidth />
            <TextField label="Author" value={f.author || ''} onChange={set('author')} fullWidth />
          </Stack>
          <TextField label="Category" value={f.category || ''} onChange={set('category')} />
          <TextField
            label="Price (INR)"
            type="number"
            inputProps={{ step: '0.01' }}
            value={f.price ?? ''}
            onChange={set('price')}
            helperText={inr(f.price ?? 0)}
          />
          <TextField label="Cover Image URL" value={f.coverImageUrl || ''} onChange={set('coverImageUrl')} />
          <TextField label="S3 Key (PDF)" value={f.s3Key || ''} onChange={set('s3Key')} />
          <TextField label="Author Bio" value={f.authorBio || ''} onChange={set('authorBio')} multiline minRows={2} />
          <TextField label="Description" value={f.description || ''} onChange={set('description')} multiline minRows={3} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSave}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ---------- Upload PDF ---------- */
function UploadDialog({ open, onClose, onUploaded }) {
  const [file, setFile] = React.useState(null);
  const [s3Key, setS3Key] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('s3Key', s3Key);
      await api.post('/api/admin/books/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onUploaded && onUploaded(s3Key);
    } finally {
      setBusy(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle className="font-bold">Upload PDF to S3</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} mt={1}>
          <TextField
            label="S3 Key (ebooks/<isbn>.pdf)"
            value={s3Key}
            onChange={(e) => setS3Key(e.target.value)}
            fullWidth
          />
          <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" disabled={!file || !s3Key || busy} onClick={submit}>
          {busy ? 'Uploading…' : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ---------- Books Admin Page ---------- */
export default function BooksAdmin() {
  const [rows, setRows] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(12);
  const [rowCount, setRowCount] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  const [edit, setEdit] = React.useState(null);
  const [openForm, setOpenForm] = React.useState(false);
  const [openUpload, setOpenUpload] = React.useState(false);

  const [q, setQ] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/books', { params: { page, size: pageSize, sort: 'title' } });
      const list = (data.content || []).map(b => ({
        id: b.id,
        ...b,
        // ensure number for grid
        price: b.price != null ? Number(b.price) : 0,
      }));
      setRows(list);
      setRowCount(data.totalElements || 0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  React.useEffect(() => { load(); }, [load]);

  const onCreate = () => { setEdit({}); setOpenForm(true); };
  const onEdit = (row) => { setEdit(row); setOpenForm(true); };
  const onSave = async (f) => {
    const payload = { ...f, price: f.price == null ? null : Number(f.price) };
    if (payload.id) { await api.put(`/api/admin/books/${payload.id}`, payload); }
    else { await api.post('/api/admin/books', payload); }
    setOpenForm(false);
    await load();
  };
  const onDelete = async (id) => {
    if (window.confirm('Delete this book?')) {
      await api.delete(`/api/admin/books/${id}`);
      await load();
    }
  };

  const columns = [
    {
      field: 'coverImageUrl',
      headerName: 'Cover',
      width: 90,
      sortable: false,
      renderCell: (p) => (
        <img
          alt=""
          src={p.value}
          className="w-12 h-16 object-cover rounded shadow-sm"
          onError={(e) => { e.currentTarget.style.opacity = 0.4; }}
        />
      )
    },
    { field: 'title', headerName: 'Title', flex: 1, minWidth: 200 },
    { field: 'author', headerName: 'Author', flex: 1, minWidth: 160 },
    { field: 'category', headerName: 'Category', width: 140 },
    {
      field: 'price',
      headerName: 'Price',
      width: 140,
      align: 'right',
      headerAlign: 'right',
      type: 'number',
      valueFormatter: (params) => inr(params.value),
      renderCell: (params) => <span>{inr(params.value)}</span>, // ensures consistent display
    },
    { field: 's3Key', headerName: 'S3 Key', flex: 1, minWidth: 220 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 240,
      sortable: false,
      renderCell: (p) => (
        <div className="flex items-center gap-1.5">
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => onEdit(p.row)}><EditIcon fontSize="small" /></IconButton>
          </Tooltip>
          <Tooltip title="Upload PDF">
            <IconButton size="small" onClick={() => setOpenUpload(true)}><CloudUploadIcon fontSize="small" /></IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={() => onDelete(p.row.id)}><DeleteForeverIcon fontSize="small" /></IconButton>
          </Tooltip>
        </div>
      )
    },
  ];

  // Client-side filter on current page (keeps server pagination behavior)
  const filteredRows = React.useMemo(() => {
    if (!q.trim()) return rows;
    const needle = q.toLowerCase();
    return rows.filter(r =>
      (r.title || '').toLowerCase().includes(needle) ||
      (r.author || '').toLowerCase().includes(needle) ||
      (r.category || '').toLowerCase().includes(needle) ||
      (r.isbn || '').toLowerCase().includes(needle)
    );
  }, [rows, q]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
        <h1 className="text-2xl font-extrabold">Books</h1>
        <div className="flex items-center gap-2">
          <TextField
            size="small"
            placeholder="Search in this page…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              )
            }}
          />
          <Button variant="outlined" startIcon={<CloudUploadIcon />} onClick={() => setOpenUpload(true)}>
            Upload PDF
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={onCreate}>
            New Book
          </Button>
        </div>
      </div>

      <Paper elevation={0} className="p-2 rounded-2xl border">
        <div style={{ height: 640, width: '100%' }}>
          <DataGrid
            rows={filteredRows}
            columns={columns}
            pageSizeOptions={[6, 12, 24]}
            pagination
            paginationMode="server"
            loading={loading}
            rowCount={rowCount}
            page={page}
            onPaginationModelChange={({ page: pg, pageSize: ps }) => { setPage(pg); setPageSize(ps); }}
            disableRowSelectionOnClick
            sx={{
              border: 'none',
              '& .MuiDataGrid-columnHeaders': {
                background: 'linear-gradient(90deg, rgba(16,185,129,.08), rgba(20,184,166,.08))',
                borderBottom: '1px solid rgba(0,0,0,0.06)',
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: 'rgba(0,0,0,0.02)',
              },
              '& .MuiDataGrid-cell': { borderBottomColor: 'rgba(0,0,0,0.06)' },
            }}
          />
        </div>
      </Paper>

      <BookForm open={openForm} onClose={() => setOpenForm(false)} onSave={onSave} initial={edit} />
      <UploadDialog open={openUpload} onClose={() => setOpenUpload(false)} onUploaded={() => load()} />
    </div>
  );
}
