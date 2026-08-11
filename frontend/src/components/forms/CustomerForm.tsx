import { useState, FormEvent } from 'react';
import type { Customer } from '../../types';

interface CustomerFormProps {
  initial?: Partial<Customer>;
  onSubmit: (data: Partial<Customer>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export const CustomerForm = ({ initial = {}, onSubmit, onCancel, loading }: CustomerFormProps) => {
  const [form, setForm] = useState({
    customerName: initial.customerName || '',
    mobileNumber: initial.mobileNumber || '',
    email: initial.email || '',
    businessName: initial.businessName || '',
    gstNumber: initial.gstNumber || '',
    customerType: initial.customerType || 'RETAIL',
    address: initial.address || '',
    status: initial.status || 'LEAD',
    followUpDate: initial.followUpDate ? initial.followUpDate.split('T')[0] : '',
    notes: initial.notes || '',
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...form, followUpDate: form.followUpDate || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Customer Name *</label>
          <input className="input" value={form.customerName} onChange={set('customerName')} required />
        </div>
        <div>
          <label className="label">Mobile Number *</label>
          <input className="input" value={form.mobileNumber} onChange={set('mobileNumber')} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" className="input" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label">Business Name</label>
          <input className="input" value={form.businessName} onChange={set('businessName')} />
        </div>
        <div>
          <label className="label">GST Number</label>
          <input className="input" value={form.gstNumber} onChange={set('gstNumber')} />
        </div>
        <div>
          <label className="label">Customer Type *</label>
          <select className="input" value={form.customerType} onChange={set('customerType')}>
            <option value="RETAIL">Retail</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="DISTRIBUTOR">Distributor</option>
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={form.status} onChange={set('status')}>
            <option value="LEAD">Lead</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <div>
          <label className="label">Follow-up Date</label>
          <input type="date" className="input" value={form.followUpDate} onChange={set('followUpDate')} />
        </div>
      </div>
      <div>
        <label className="label">Address *</label>
        <textarea className="input" rows={2} value={form.address} onChange={set('address')} required />
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={3} value={form.notes} onChange={set('notes')} />
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary" disabled={loading}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Customer'}
        </button>
      </div>
    </form>
  );
};
