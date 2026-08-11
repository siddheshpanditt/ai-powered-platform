import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productApi } from '../api';
import { ProductForm } from '../components/forms/ProductForm';
import { PageLoader } from '../components/ui/Spinner';
import type { Product } from '../types';
import toast from 'react-hot-toast';

export const ProductEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    productApi.get(parseInt(id!))
      .then(res => setProduct(res.data.data))
      .catch(() => { toast.error('Product not found'); navigate('/products'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (data: Partial<Product>) => {
    setSaving(true);
    try {
      await productApi.update(parseInt(id!), data);
      toast.success('Product updated');
      navigate('/products');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!product) return null;

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/products" className="hover:text-blue-600">Products</Link>
        <span>/</span>
        <span className="text-gray-900">Edit {product.productName}</span>
      </div>
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Edit Product</h2>
        <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
          SKU <span className="font-mono font-semibold">{product.sku}</span> cannot be changed after creation.
        </div>
        <ProductForm
          initial={product}
          onSubmit={handleUpdate}
          onCancel={() => navigate('/products')}
          loading={saving}
        />
      </div>
    </div>
  );
};
