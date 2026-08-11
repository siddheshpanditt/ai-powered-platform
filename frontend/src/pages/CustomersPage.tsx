import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { customerApi } from '../api';
import { Table } from '../components/ui/Table';
import { Pagination } from '../components/ui/Pagination';
import { Modal } from '../components/ui/Modal';
import { CustomerForm } from '../components/forms/CustomerForm';
import { customerStatusBadge } from '../components/ui/Badge';
import { useAuth } from '../contexts/AuthContext';
import type { Customer } from '../types';
import toast from 'react-hot-toast';

export const CustomersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [customerType, setCustomerType] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerApi.list({ search, status, customerType, page, limit: 10 });
      const d = res.data.data;
      setCustomers(d.customers);
      setTotal(d.total);
      setTotalPages(d.totalPages);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [search, status, customerType, page]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleCreate = async (data: Partial<Customer>) => {
    setSaving(true);
    try {
      await customerApi.create(data);
      toast.success('Customer created');
      setShowModal(false);
      fetchCustomers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create customer');
    } finally {
      setSaving(false);
    }
  };

  const canManage = user?.role === 'ADMIN' || user?.role === 'SALES';

  const columns = [
    {
      key: 'customerName', header: 'Customer',
      render: (c: Customer) => (
        <div>
          <Link to={`/customers/${c.id}`} className="font-medium text-gray-900 hover:text-blue-600">{c.customerName}</Link>
          {c.businessName && <p className="text-xs text-gray-500">{c.businessName}</p>}
        </div>
      ),
    },
    { key: 'mobileNumber', header: 'Mobile' },
    { key: 'customerType', header: 'Type' },
    {
      key: 'status', header: 'Status',
      render: (c: Customer) => customerStatusBadge(c.status),
    },
    {
      key: 'followUpDate', header: 'Follow-up',
      render: (c: Customer) => c.followUpDate
        ? <span className={new Date(c.followUpDate) < new Date() ? 'text-red-600 font-medium' : ''}>
            {new Date(c.followUpDate).toLocaleDateString()}
          </span>
        : '—',
    },
    {
      key: 'actions', header: '',
      render: (c: Customer) => (
        <Link to={`/customers/${c.id}`} className="text-blue-600 hover:underline text-sm">View</Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <input
            className="input max-w-xs"
            placeholder="Search customers..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          <select className="input max-w-[160px]" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="LEAD">Lead</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <select className="input max-w-[160px]" value={customerType} onChange={e => { setCustomerType(e.target.value); setPage(1); }}>
            <option value="">All Types</option>
            <option value="RETAIL">Retail</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="DISTRIBUTOR">Distributor</option>
          </select>
        </div>
        {canManage && (
          <button onClick={() => setShowModal(true)} className="btn-primary whitespace-nowrap">
            + Add Customer
          </button>
        )}
      </div>

      <div className="card">
        <Table columns={columns} data={customers} loading={loading} keyExtractor={c => c.id} emptyMessage="No customers found" />
        <Pagination page={page} totalPages={totalPages} total={total} limit={10} onPageChange={setPage} />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Customer" size="xl">
        <CustomerForm onSubmit={handleCreate} onCancel={() => setShowModal(false)} loading={saving} />
      </Modal>
    </div>
  );
};
