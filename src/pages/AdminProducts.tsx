import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, Plus, Image as ImageIcon, MoreHorizontal, 
  Trash2, Edit, CheckCircle2, XCircle, AlertTriangle, RefreshCcw 
} from 'lucide-react';

const MOCK_PRODUCTS = Array.from({ length: 15 }).map((_, i) => ({
  id: `NVF-SAR-${i.toString().padStart(3, '0')}`,
  name: i % 3 === 0 ? 'Crimson Banarasi Silk Saree with Zari' : i % 3 === 1 ? 'Emerald Kanjivaram Bridal Saree' : 'Gold Plated Kundan Choker',
  category: i % 3 === 2 ? 'Jewellery' : 'Sarees',
  price: Math.floor(Math.random() * 20000) + 5000,
  stock: Math.floor(Math.random() * 50),
  status: Math.random() > 0.2 ? 'Active' : 'Inactive',
  featured: Math.random() > 0.8,
  image: i % 3 === 2 ? 'https://images.unsplash.com/photo-1599643478524-fb66f70d00f8?w=100&h=100&fit=crop' : 'https://images.unsplash.com/photo-1605557202138-1647895521e1?w=100&h=100&fit=crop'
}));

export default function AdminProducts() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());

  // Filter products
  let filtered = MOCK_PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );
  if (categoryFilter) filtered = filtered.filter(p => p.category === categoryFilter);
  if (statusFilter) filtered = filtered.filter(p => p.status === statusFilter);
  if (stockFilter) {
    if (stockFilter === 'In Stock') filtered = filtered.filter(p => p.stock > 5);
    if (stockFilter === 'Low Stock') filtered = filtered.filter(p => p.stock > 0 && p.stock <= 5);
    if (stockFilter === 'Out of Stock') filtered = filtered.filter(p => p.stock === 0);
  }

  const toggleSelectAll = () => {
    if (selectedProducts.size === filtered.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(filtered.map(p => p.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedProducts);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedProducts(newSet);
  };

  const handleDeleteSelected = () => {
    if (confirm(`Are you sure you want to delete ${selectedProducts.size} products?`)) {
      alert('Mock delete successful');
      setSelectedProducts(new Set());
    }
  };

  const handleDeactivateSelected = () => {
    alert('Mock deactivate successful');
  };

  const handleSyncWhatsApp = async () => {
    try {
      const res = await fetch('/api/admin/sync-whatsapp-catalog', { method: 'POST' });
      const data = await res.json();
      if (res.ok) alert(data.message);
      else alert('Failed to sync: ' + data.error);
    } catch (err) {
      alert('Error syncing to WhatsApp.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Products</h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Manage your store catalog</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSyncWhatsApp}
            className="flex items-center gap-2 bg-[#25D366] px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-[#128C7E] transition-colors shadow-lg shadow-[#25D366]/20"
          >
            <RefreshCcw className="w-4 h-4" /> Sync WhatsApp Catalog
          </button>
          <Link 
            to="/admin/products/new"
            className="flex items-center gap-2 bg-burgundy px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-charcoal transition-colors shadow-lg shadow-burgundy/20"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </Link>
        </div>
      </div>

      <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm flex flex-col">
        {/* Filters */}
        <div className="p-4 border-b border-charcoal/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
            <input 
              type="text" 
              placeholder="Search by Name or SKU..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy bg-charcoal/5"
            />
          </div>
          <select 
            value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">All Categories</option>
            <option value="Sarees">Sarees</option>
            <option value="Jewellery">Jewellery</option>
            <option value="Necklaces">Necklaces</option>
          </select>
          <select 
            value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select 
            value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">Inventory</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        {/* Bulk Actions */}
        {selectedProducts.size > 0 && (
          <div className="bg-charcoal/5 px-4 py-3 border-b border-charcoal/10 flex items-center gap-4">
            <span className="text-sm font-bold text-charcoal">{selectedProducts.size} selected</span>
            <div className="h-4 w-px bg-charcoal/20"></div>
            <button 
              onClick={handleDeactivateSelected}
              className="text-xs font-bold uppercase tracking-widest text-charcoal hover:text-burgundy flex items-center gap-1"
            >
              <XCircle className="w-3.5 h-3.5" /> Deactivate
            </button>
            <button 
              onClick={handleDeleteSelected}
              className="text-xs font-bold uppercase tracking-widest text-red-600 hover:text-red-800 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-white border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                <th className="px-6 py-4 font-bold w-12 text-center">
                  <input 
                    type="checkbox" 
                    checked={selectedProducts.size === filtered.length && filtered.length > 0} 
                    onChange={toggleSelectAll} 
                    className="accent-burgundy" 
                  />
                </th>
                <th className="px-4 py-4 font-bold w-16 text-center">Image</th>
                <th className="px-4 py-4 font-bold">Product</th>
                <th className="px-4 py-4 font-bold">Price</th>
                <th className="px-4 py-4 font-bold">Stock</th>
                <th className="px-4 py-4 font-bold text-center">Status</th>
                <th className="px-4 py-4 font-bold text-center">Featured</th>
                <th className="px-6 py-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className={`border-b border-charcoal/5 transition-colors ${selectedProducts.has(product.id) ? 'bg-burgundy/5' : 'hover:bg-charcoal/5'}`}>
                  <td className="px-6 py-4 text-center">
                     <input 
                       type="checkbox" 
                       checked={selectedProducts.has(product.id)} 
                       onChange={() => toggleSelect(product.id)} 
                       className="accent-burgundy cursor-pointer w-4 h-4" 
                     />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <img src={product.image} alt={product.name} className="w-12 h-12 object-cover border border-charcoal/10 inline-block bg-white" />
                  </td>
                  <td className="px-4 py-4">
                    <Link to={`/admin/products/${product.id}`} className="text-sm font-bold text-charcoal hover:text-burgundy line-clamp-1">
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1 -mb-1">
                      <span className="text-[10px] font-mono text-charcoal/50">{product.id}</span>
                      <span className="text-[10px] uppercase tracking-widest text-charcoal/50 bg-charcoal/5 px-1.5 py-0.5">{product.category}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-charcoal">
                    ₹{product.price.toLocaleString()}
                  </td>
                  <td className="px-4 py-4">
                    {product.stock > 5 ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {product.stock}
                      </span>
                    ) : product.stock > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-600">
                        <AlertTriangle className="w-3.5 h-3.5" /> {product.stock}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600">
                        <XCircle className="w-3.5 h-3.5" /> Out
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked={product.status === 'Active'} />
                      <div className="w-9 h-5 bg-charcoal/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked={product.featured} />
                      <div className="w-9 h-5 bg-charcoal/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gold"></div>
                    </label>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <Link to={`/admin/products/${product.id}`} className="text-charcoal/40 hover:text-burgundy transition-colors">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button className="text-charcoal/40 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-charcoal/50">
                    No products found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
