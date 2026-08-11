import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { challanApi } from '../api';
import { challanStatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Spinner';
import { ConfirmDialog } from '../components/ui/Modal';
import { useAuth } from '../contexts/AuthContext';
import type { SalesChallan } from '../types';
import toast from 'react-hot-toast';

export const ChallanDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [challan, setChallan] = useState<SalesChallan | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchChallan = async () => {
    try {
      const res = await challanApi.get(parseInt(id!));
      setChallan(res.data.data);
    } catch {
      toast.error('Challan not found');
      navigate('/challans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchChallan(); }, [id]);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await challanApi.confirm(parseInt(id!));
      toast.success('Challan confirmed! Stock has been reduced.');
      setShowConfirm(false);
      fetchChallan();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to confirm challan');
      setShowConfirm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    setSaving(true);
    try {
      await challanApi.cancel(parseInt(id!));
      toast.success('Challan cancelled');
      setShowCancel(false);
      fetchChallan();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel challan');
      setShowCancel(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!challan) return null;

  const canConfirm = (user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'WAREHOUSE') && challan.status === 'DRAFT';
  const canCancel = (user?.role === 'ADMIN' || user?.role === 'SALES') && challan.status === 'DRAFT';

  const totalValue = challan.items.reduce((s, i) => s + Number(i.totalPrice), 0);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/challans" className="hover:text-blue-600">Challans</Link>
        <span>/</span>
        <span className="text-gray-900">{challan.challanNumber}</span>
      </div>

      <div className="card p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-bold text-gray-900">{challan.challanNumber}</h2>
              {challanStatusBadge(challan.status)}
            </div>
            <p className="text-sm text-gray-500">Created by {challan.createdBy.name} on {new Date(challan.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            {canConfirm && (
              <button onClick={() => setShowConfirm(true)} className="btn-primary">Confirm Challan</button>
            )}
            {canCancel && (
              <button onClick={() => setShowCancel(true)} className="btn-danger">Cancel</button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Customer</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{challan.customer.customerName}</p>
            {challan.customer.businessName && <p className="text-xs text-gray-500">{challan.customer.businessName}</p>}
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Mobile</p>
            <p className="text-sm text-gray-900 mt-0.5">{challan.customer.mobileNumber}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Total Quantity</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{challan.totalQuantity} units</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['Product', 'SKU', 'Unit Price', 'Qty', 'Total'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {challan.items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.productNameSnapshot}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{item.skuSnapshot}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">₹{Number(item.unitPriceSnapshot).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">{item.quantity}</td>
                  <td className="px-4 py-3 text-sm font-bold text-gray-900">₹{Number(item.totalPrice).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-gray-700">Total</td>
                <td className="px-4 py-3 text-sm font-bold text-gray-900">{challan.totalQuantity} units</td>
                <td className="px-4 py-3 text-sm font-bold text-gray-900">₹{totalValue.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Confirm Challan"
        message="This will reduce stock for all items. This action cannot be undone. Proceed?"
        confirmLabel="Confirm & Reduce Stock"
        loading={saving}
      />

      <ConfirmDialog
        isOpen={showCancel}
        onClose={() => setShowCancel(false)}
        onConfirm={handleCancel}
        title="Cancel Challan"
        message="Are you sure you want to cancel this challan?"
        confirmLabel="Cancel Challan"
        variant="danger"
        loading={saving}
      />
    </div>
  );
};
