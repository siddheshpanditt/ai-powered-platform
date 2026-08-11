import { useState, FormEvent } from 'react';
import type { Product } from '../../types';

interface ProductFormProps {
  initial?: Partial<Product>;
  onSubmit: (data: Partial<Product>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export const ProductForm = ({ initial = {}, onSubmit, onCancel, loading }: ProductFormProps) => {
  const [form, setForm] = useState({
    productName: initial.productName || '',
    sku: initial.sku || '',
    category: initial.category || '',
    unitPrice: initial.unitPrice?.toString() || '',
    currentStock: initial.currentStock?.toString() || '0',
    minimumStockAlertQuantity: initial.minimumStockAlertQuantity?.toString() || '10',
    warehouseLocation: initial.warehouseLocation || '',
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      unitPrice: parseFloat(form.unitPrice),
      currentStock: parseInt(form.currentStock),
      minimumStockAlertQuantity: parseInt(form.minimumStockAlertQuantity),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Product Name *</label>
          <input className="input" value={form.productName} onChange={set('productName')} required />
        </div>
        <div>
          <label className="label">SKU *</label>
          <input className="input" value={form.sku} onChange={set('sku')} required disabled={!!initial.id} />
        </div>
        <div>
          <label className="label">Category *</label>
          <input className="input" value={form.category} onChange={set('category')} required />
        </div>
        <div>
          <label className="label">Unit Price (₹) *</label>
          <input type="number" step="0.01" min="0" className="input" value={form.unitPrice} onChange={set('unitPrice')} required />
        </div>
        <div>
          <label className="label">Current Stock</label>
          <input type="number" min="0" className="input" value={form.currentStock} onChange={set('currentStock')} />
        </div>
        <div>
          <label className="label">Min Stock Alert Qty</label>
          <input type="number" min="0" className="input" value={form.minimumStockAlertQuantity} onChange={set('minimumStockAlertQuantity')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Warehouse Location</label>
          <input className="input" value={form.warehouseLocation} onChange={set('warehouseLocation')} placeholder="e.g. A-01-01" />
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary" disabled={loading}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Product'}
        </button>
      </div>
    </form>
  );
};
