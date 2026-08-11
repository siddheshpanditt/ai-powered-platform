import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { productApi } from '../api';
import { ProductForm } from '../components/forms/ProductForm';
import type { Product } from '../types';
import toast from 'react-hot-toast';

export const ProductNewPage = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const handleCreate = async (data: Partial<Product>) => {
    setSaving(true);
    try {
      await productApi.create(data);
      toast.success('Product created');
      navigate('/products');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/products" className="hover:text-blue-600">Products</Link>
        <span>/</span>
        <span className="text-gray-900">New Product</span>
      </div>
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Product</h2>
        <ProductForm
          onSubmit={handleCreate}
          onCancel={() => navigate('/products')}
          loading={saving}
        />
      </div>
    </div>
  );
};
