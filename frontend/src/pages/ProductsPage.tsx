import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productApi } from '../api';
import { Table } from '../components/ui/Table';
import { Pagination } from '../components/ui/Pagination';
import { Modal } from '../components/ui/Modal';
import { ProductForm } from '../components/forms/ProductForm';
import { movementTypeBadge } from '../components/ui/Badge';
import { useAuth } from '../contexts/AuthContext';
import type { Product, StockMovement } from '../types';
import toast from 'react-hot-toast';

export const ProductsPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStock, setLowStock] = useState(searchParams.get('lowStock') === 'true');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const [stockForm, setStockForm] = useState({ movementType: 'IN', quantityChanged: '', reason: '' });
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [movPage, setMovPage] = useState(1);
  const [movTotal, setMovTotal] = useState(0);
  const [movTotalPages, setMovTotalPages] = useState(1);
  const [saving, setSaving] = useState(false);

  const canManage = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.list({ search, lowStock: lowStock || undefined, page, limit: 10 });
      const d = res.data.data;
      setProducts(d.products);
      setTotal(d.total);
      setTotalPages(d.totalPages);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [search, lowStock, page]);

  const fetchMovements = useCallback(async () => {
    try {
      const res = await productApi.stockMovements({ page: movPage, limit: 10 });
      const d = res.data.data;
      setMovements(d.movements);
      setMovTotal(d.total);
      setMovTotalPages(d.totalPages);
    } catch {}
  }, [movPage]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { fetchMovements(); }, [fetchMovements]);

  const handleSaveProduct = async (data: Partial<Product>) => {
    setSaving(true);
    try {
      if (editProduct) {
        await productApi.update(editProduct.id, data);
        toast.success('Product updated');
      } else {
        await productApi.create(data);
        toast.success('Product created');
      }
      setShowProductModal(false);
      setEditProduct(null);
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleStockMovement = async () => {
    if (!stockProduct || !stockForm.quantityChanged || !stockForm.reason) return;
    setSaving(true);
    try {
      await productApi.addStockMovement({
        productId: stockProduct.id,
        quantityChanged: parseInt(stockForm.quantityChanged),
        movementType: stockForm.movementType,
        reason: stockForm.reason,
      });
      toast.success('Stock movement recorded');
      setShowStockModal(false);
      setStockForm({ movementType: 'IN', quantityChanged: '', reason: '' });
      fetchProducts();
      fetchMovements();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record movement');
    } finally {
      setSaving(false);
    }
  };

  const productColumns = [
    {
      key: 'productName', header: 'Product',
      render: (p: Product) => (
        <div>
          <p className="font-medium text-gray-900">{p.productName}</p>
          <p className="text-xs text-gray-500">{p.sku}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category' },
    {
      key: 'unitPrice', header: 'Unit Price',
      render: (p: Product) => `₹${Number(p.unitPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      key: 'currentStock', header: 'Stock',
      render: (p: Product) => (
        <div className="flex items-center gap-2">
          <span className={`font-semibold ${p.currentStock <= p.minimumStockAlertQuantity ? 'text-red-600' : 'text-gray-900'}`}>
            {p.currentStock}
          </span>
          {p.currentStock <= p.minimumStockAlertQuantity && (
            <span className="badge bg-red-100 text-red-700">Low</span>
          )}
        </div>
      ),
    },
    { key: 'warehouseLocation', header: 'Location', render: (p: Product) => p.warehouseLocation || '—' },
    {
      key: 'actions', header: '',
      render: (p: Product) => (
        <div className="flex gap-2">
          {canManage && (
            <>
              <button onClick={() => { setEditProduct(p); setShowProductModal(true); }} className="text-blue-600 hover:underline text-sm">Edit</button>
              <button onClick={() => { setStockProduct(p); setShowStockModal(true); }} className="text-green-600 hover:underline text-sm">Stock</button>
            </>
          )}
        </div>
      ),
    },
  ];

  const movColumns = [
    {
      key: 'product', header: 'Product',
      render: (m: StockMovement) => (
        <div>
          <p className="font-medium text-gray-900">{m.product?.productName}</p>
          <p className="text-xs text-gray-500">{m.product?.sku}</p>
        </div>
      ),
    },
    { key: 'movementType', header: 'Type', render: (m: StockMovement) => movementTypeBadge(m.movementType) },
    {
      key: 'quantityChanged', header: 'Qty',
      render: (m: StockMovement) => (
        <span className={`font-semibold ${m.movementType === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
          {m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged}
        </span>
      ),
    },
    { key: 'reason', header: 'Reason' },
    { key: 'createdBy', header: 'By', render: (m: StockMovement) => m.createdBy?.name || '—' },
    { key: 'createdAt', header: 'Date', render: (m: StockMovement) => new Date(m.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <input className="input max-w-xs" placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" checked={lowStock} onChange={e => { setLowStock(e.target.checked); setPage(1); }} className="rounded" />
            Low stock only
          </label>
        </div>
        {canManage && (
          <button onClick={() => { setEditProduct(null); setShowProductModal(true); }} className="btn-primary whitespace-nowrap">
            + Add Product
          </button>
        )}
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Products ({total})</h3>
        </div>
        <Table columns={productColumns} data={products} loading={loading} keyExtractor={p => p.id} emptyMessage="No products found" />
        <Pagination page={page} totalPages={totalPages} total={total} limit={10} onPageChange={setPage} />
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Stock Movements</h3>
        </div>
        <Table columns={movColumns} data={movements} keyExtractor={m => m.id} emptyMessage="No movements yet" />
        <Pagination page={movPage} totalPages={movTotalPages} total={movTotal} limit={10} onPageChange={setMovPage} />
      </div>

      <Modal isOpen={showProductModal} onClose={() => { setShowProductModal(false); setEditProduct(null); }} title={editProduct ? 'Edit Product' : 'Add Product'} size="lg">
        <ProductForm initial={editProduct || {}} onSubmit={handleSaveProduct} onCancel={() => { setShowProductModal(false); setEditProduct(null); }} loading={saving} />
      </Modal>

      <Modal isOpen={showStockModal} onClose={() => setShowStockModal(false)} title={`Stock Movement — ${stockProduct?.productName}`}>
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-3 text-sm">
            <span className="text-gray-500">Current Stock: </span>
            <span className="font-semibold text-gray-900">{stockProduct?.currentStock} units</span>
          </div>
          <div>
            <label className="label">Movement Type</label>
            <select className="input" value={stockForm.movementType} onChange={e => setStockForm(p => ({ ...p, movementType: e.target.value }))}>
              <option value="IN">IN (Add Stock)</option>
              <option value="OUT">OUT (Remove Stock)</option>
            </select>
          </div>
          <div>
            <label className="label">Quantity</label>
            <input type="number" min="1" className="input" value={stockForm.quantityChanged} onChange={e => setStockForm(p => ({ ...p, quantityChanged: e.target.value }))} />
          </div>
          <div>
            <label className="label">Reason</label>
            <input className="input" value={stockForm.reason} onChange={e => setStockForm(p => ({ ...p, reason: e.target.value }))} placeholder="e.g. Purchase order, Adjustment" />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowStockModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleStockMovement} className="btn-primary" disabled={saving || !stockForm.quantityChanged || !stockForm.reason}>
              {saving ? 'Saving...' : 'Record Movement'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
