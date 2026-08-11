import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerApi, productApi, challanApi } from '../api';
import type { Customer, Product } from '../types';
import toast from 'react-hot-toast';

interface LineItem {
  productId: number;
  product: Product;
  quantity: number;
}

export const NewChallanPage = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [items, setItems] = useState<LineItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState('1');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      customerApi.list({ limit: 100, status: 'ACTIVE' }),
      productApi.list({ limit: 100 }),
    ]).then(([cRes, pRes]) => {
      setCustomers(cRes.data.data.customers);
      setProducts(pRes.data.data.products);
    }).catch(() => toast.error('Failed to load data'));
  }, []);

  const addItem = () => {
    if (!selectedProduct || !qty || parseInt(qty) < 1) return;
    const product = products.find(p => p.id === parseInt(selectedProduct));
    if (!product) return;
    if (items.find(i => i.productId === product.id)) {
      toast.error('Product already added');
      return;
    }
    setItems(prev => [...prev, { productId: product.id, product, quantity: parseInt(qty) }]);
    setSelectedProduct('');
    setQty('1');
  };

  const removeItem = (productId: number) => setItems(prev => prev.filter(i => i.productId !== productId));

  const updateQty = (productId: number, quantity: number) => {
    if (quantity < 1) return;
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, quantity } : i));
  };

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const totalValue = items.reduce((s, i) => s + Number(i.product.unitPrice) * i.quantity, 0);

  const handleSubmit = async (confirm: boolean) => {
    if (!selectedCustomer) { toast.error('Select a customer'); return; }
    if (items.length === 0) { toast.error('Add at least one product'); return; }
    setSaving(true);
    try {
      const res = await challanApi.create({
        customerId: parseInt(selectedCustomer),
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
      });
      const challanId = res.data.data.id;

      if (confirm) {
        try {
          await challanApi.confirm(challanId);
          toast.success('Challan created and confirmed!');
        } catch (confirmErr: any) {
          // Draft was saved but confirmation failed (e.g. insufficient stock)
          // Navigate to the draft so user can review/retry
          toast.error(confirmErr.response?.data?.message || 'Confirmation failed — challan saved as draft');
          navigate(`/challans/${challanId}`);
          return;
        }
      } else {
        toast.success('Draft challan saved');
      }
      navigate(`/challans/${challanId}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create challan');
    } finally {
      setSaving(false);
    }
  };

  const availableProducts = products.filter(p => !items.find(i => i.productId === p.id));

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button onClick={() => navigate('/challans')} className="hover:text-blue-600">Challans</button>
        <span>/</span>
        <span className="text-gray-900">New Challan</span>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-gray-900">Customer</h3>
        <select className="input" value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}>
          <option value="">Select customer...</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>{c.customerName}{c.businessName ? ` — ${c.businessName}` : ''}</option>
          ))}
        </select>
      </div>

      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-gray-900">Add Products</h3>
        <div className="flex gap-2">
          <select className="input flex-1" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
            <option value="">Select product...</option>
            {availableProducts.map(p => (
              <option key={p.id} value={p.id}>
                {p.productName} ({p.sku}) — Stock: {p.currentStock} — ₹{Number(p.unitPrice).toFixed(2)}
              </option>
            ))}
          </select>
          <input type="number" min="1" className="input w-24" value={qty} onChange={e => setQty(e.target.value)} placeholder="Qty" />
          <button onClick={addItem} className="btn-primary whitespace-nowrap" disabled={!selectedProduct}>Add</button>
        </div>

        {items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Product', 'SKU', 'Unit Price', 'Qty', 'Total', ''].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map(item => (
                  <tr key={item.productId}>
                    <td className="px-3 py-2 text-sm font-medium text-gray-900">{item.product.productName}</td>
                    <td className="px-3 py-2 text-sm text-gray-500">{item.product.sku}</td>
                    <td className="px-3 py-2 text-sm text-gray-700">₹{Number(item.product.unitPrice).toFixed(2)}</td>
                    <td className="px-3 py-2">
                      <input
                        type="number" min="1"
                        className="input w-20 py-1"
                        value={item.quantity}
                        onChange={e => updateQty(item.productId, parseInt(e.target.value) || 1)}
                      />
                    </td>
                    <td className="px-3 py-2 text-sm font-semibold text-gray-900">
                      ₹{(Number(item.product.unitPrice) * item.quantity).toFixed(2)}
                    </td>
                    <td className="px-3 py-2">
                      <button onClick={() => removeItem(item.productId)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={3} className="px-3 py-2 text-sm font-semibold text-gray-700">Total</td>
                  <td className="px-3 py-2 text-sm font-bold text-gray-900">{totalQty} units</td>
                  <td className="px-3 py-2 text-sm font-bold text-gray-900">₹{totalValue.toFixed(2)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        <button onClick={() => navigate('/challans')} className="btn-secondary" disabled={saving}>Cancel</button>
        <button onClick={() => handleSubmit(false)} className="btn-secondary" disabled={saving || !selectedCustomer || items.length === 0}>
          {saving ? 'Saving...' : 'Save as Draft'}
        </button>
        <button onClick={() => handleSubmit(true)} className="btn-primary" disabled={saving || !selectedCustomer || items.length === 0}>
          {saving ? 'Processing...' : 'Create & Confirm'}
        </button>
      </div>
    </div>
  );
};
