import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { challanApi } from '../api';
import { Table } from '../components/ui/Table';
import { Pagination } from '../components/ui/Pagination';
import { challanStatusBadge } from '../components/ui/Badge';
import { useAuth } from '../contexts/AuthContext';
import type { SalesChallan } from '../types';
import toast from 'react-hot-toast';

export const ChallansPage = () => {
  const { user } = useAuth();
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  const fetchChallans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await challanApi.list({ status, page, limit: 10 });
      const d = res.data.data;
      setChallans(d.challans);
      setTotal(d.total);
      setTotalPages(d.totalPages);
    } catch {
      toast.error('Failed to load challans');
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => { fetchChallans(); }, [fetchChallans]);

  const canCreate = user?.role === 'ADMIN' || user?.role === 'SALES';

  const columns = [
    {
      key: 'challanNumber', header: 'Challan #',
      render: (c: SalesChallan) => (
        <Link to={`/challans/${c.id}`} className="font-medium text-blue-600 hover:underline">{c.challanNumber}</Link>
      ),
    },
    {
      key: 'customer', header: 'Customer',
      render: (c: SalesChallan) => (
        <div>
          <p className="font-medium text-gray-900">{c.customer.customerName}</p>
          {c.customer.businessName && <p className="text-xs text-gray-500">{c.customer.businessName}</p>}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (c: SalesChallan) => challanStatusBadge(c.status) },
    { key: 'totalQuantity', header: 'Total Qty', render: (c: SalesChallan) => `${c.totalQuantity} units` },
    { key: 'createdBy', header: 'Created By', render: (c: SalesChallan) => c.createdBy.name },
    { key: 'createdAt', header: 'Date', render: (c: SalesChallan) => new Date(c.createdAt).toLocaleDateString() },
    {
      key: 'actions', header: '',
      render: (c: SalesChallan) => (
        <Link to={`/challans/${c.id}`} className="text-blue-600 hover:underline text-sm">View</Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <select className="input max-w-[160px]" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="DRAFT">Draft</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        {canCreate && (
          <Link to="/challans/new" className="btn-primary whitespace-nowrap">+ New Challan</Link>
        )}
      </div>

      <div className="card">
        <Table columns={columns} data={challans} loading={loading} keyExtractor={c => c.id} emptyMessage="No challans found" />
        <Pagination page={page} totalPages={totalPages} total={total} limit={10} onPageChange={setPage} />
      </div>
    </div>
  );
};
