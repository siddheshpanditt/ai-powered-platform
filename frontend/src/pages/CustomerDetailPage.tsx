import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { customerApi } from '../api';
import { Modal, ConfirmDialog } from '../components/ui/Modal';
import { CustomerForm } from '../components/forms/CustomerForm';
import { customerStatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Spinner';
import { useAuth } from '../contexts/AuthContext';
import type { Customer } from '../types';
import toast from 'react-hot-toast';

export const CustomerDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCustomer = async () => {
    try {
      const res = await customerApi.get(parseInt(id!));
      setCustomer(res.data.data);
    } catch {
      toast.error('Customer not found');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomer(); }, [id]);

  const handleUpdate = async (data: Partial<Customer>) => {
    setSaving(true);
    try {
      await customerApi.update(parseInt(id!), data);
      toast.success('Customer updated');
      setShowEdit(false);
      fetchCustomer();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await customerApi.delete(parseInt(id!));
      toast.success('Customer deleted');
      navigate('/customers');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    setSaving(true);
    try {
      await customerApi.addNote(parseInt(id!), note);
      toast.success('Note added');
      setNote('');
      setShowNoteModal(false);
      fetchCustomer();
    } catch {
      toast.error('Failed to add note');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!customer) return null;

  const canManage = user?.role === 'ADMIN' || user?.role === 'SALES';

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/customers" className="hover:text-blue-600">Customers</Link>
        <span>/</span>
        <span className="text-gray-900">{customer.customerName}</span>
      </div>

      <div className="card p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-bold text-gray-900">{customer.customerName}</h2>
              {customerStatusBadge(customer.status)}
            </div>
            {customer.businessName && <p className="text-gray-500">{customer.businessName}</p>}
          </div>
          {canManage && (
            <div className="flex gap-2">
              <button onClick={() => setShowEdit(true)} className="btn-secondary">Edit</button>
              {user?.role === 'ADMIN' && (
                <button onClick={() => setShowDelete(true)} className="btn-danger">Delete</button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Mobile', value: customer.mobileNumber },
            { label: 'Email', value: customer.email || '—' },
            { label: 'Type', value: customer.customerType },
            { label: 'GST Number', value: customer.gstNumber || '—' },
            { label: 'Follow-up Date', value: customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : '—' },
            { label: 'Total Challans', value: customer._count?.challans ?? 0 },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs font-medium text-gray-500 uppercase">{label}</p>
              <p className="text-sm text-gray-900 mt-0.5">{String(value)}</p>
            </div>
          ))}
          <div className="sm:col-span-2">
            <p className="text-xs font-medium text-gray-500 uppercase">Address</p>
            <p className="text-sm text-gray-900 mt-0.5">{customer.address}</p>
          </div>
          {customer.notes && (
            <div className="sm:col-span-3">
              <p className="text-xs font-medium text-gray-500 uppercase">Notes</p>
              <p className="text-sm text-gray-900 mt-0.5">{customer.notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Follow-up Notes</h3>
          {canManage && (
            <button onClick={() => setShowNoteModal(true)} className="btn-primary text-xs py-1.5">
              + Add Note
            </button>
          )}
        </div>
        <div className="divide-y divide-gray-50">
          {!customer.followUpNotes?.length ? (
            <p className="px-6 py-8 text-sm text-gray-400 text-center">No follow-up notes yet</p>
          ) : customer.followUpNotes.map(n => (
            <div key={n.id} className="px-6 py-4">
              <p className="text-sm text-gray-800">{n.note}</p>
              <p className="text-xs text-gray-400 mt-1">
                {n.createdBy.name} · {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Customer" size="xl">
        <CustomerForm initial={customer} onSubmit={handleUpdate} onCancel={() => setShowEdit(false)} loading={saving} />
      </Modal>

      <Modal isOpen={showNoteModal} onClose={() => setShowNoteModal(false)} title="Add Follow-up Note">
        <div className="space-y-4">
          <textarea
            className="input"
            rows={4}
            placeholder="Enter follow-up note..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowNoteModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleAddNote} className="btn-primary" disabled={saving || !note.trim()}>
              {saving ? 'Saving...' : 'Add Note'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete ${customer.customerName}? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        loading={saving}
      />
    </div>
  );
};
