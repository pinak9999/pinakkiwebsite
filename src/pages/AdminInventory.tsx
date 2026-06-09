import React, { useState } from 'react';
import { Search, UploadCloud, Download, MessageCircle, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

const MOCK_INVENTORY = Array.from({ length: 25 }).map((_, i) => {
  const stock = i % 5 === 0 ? 0 : i % 5 === 1 ? Math.floor(Math.random() * 5) + 1 : i % 5 === 2 ? Math.floor(Math.random() * 5) + 6 : Math.floor(Math.random() * 50) + 15;
  return {
    id: `NVF-SKU-${i.toString().padStart(4, '0')}`,
    name: `Product Style ${i + 1}`,
    category: i % 2 === 0 ? 'Sarees' : 'Jewellery',
    stock,
    supplier: `Supplier ${i % 3 + 1}`,
    supplierPhone: '+919876543210'
  };
});

export default function AdminInventory() {
  const [inventory, setInventory] = useState(MOCK_INVENTORY);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  // For inline editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingStock, setEditingStock] = useState<number>(0);

  const filtered = inventory.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    
    if (filter === 'out') return p.stock === 0;
    if (filter === 'critical') return p.stock > 0 && p.stock <= 5;
    if (filter === 'low') return p.stock > 5 && p.stock <= 10;
    if (filter === 'healthy') return p.stock > 10;
    return true;
  });

  const getStockColor = (stock: number) => {
    if (stock === 0) return 'text-red-600 bg-red-50';
    if (stock <= 5) return 'text-orange-600 bg-orange-50';
    if (stock <= 10) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-700 bg-green-50';
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { icon: XCircle, label: 'Out of Stock', color: 'text-red-600' };
    if (stock <= 5) return { icon: AlertTriangle, label: 'Critical Low', color: 'text-orange-600' };
    if (stock <= 10) return { icon: AlertTriangle, label: 'Low Stock', color: 'text-yellow-600' };
    return { icon: CheckCircle2, label: 'Healthy', color: 'text-green-700' };
  };

  const startEditing = (item: any) => {
    setEditingId(item.id);
    setEditingStock(item.stock);
  };

  const saveEditing = (id: string) => {
    setInventory(inventory.map(item => item.id === id ? { ...item, stock: editingStock } : item));
    setEditingId(null);
  };

  const handleRestockWhatsApp = (item: any) => {
    const text = encodeURIComponent(`Hi ${item.supplier}, we need to restock SKU ${item.id} (${item.name}). Our current stock is ${item.stock}. Please let me know lead times.`);
    window.open(`https://wa.me/${item.supplierPhone.replace('+', '')}?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Inventory Management</h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Monitor stock levels and restock alerts</p>
        </div>
        
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-charcoal/20 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-charcoal hover:bg-charcoal/5 transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button className="flex items-center gap-2 bg-charcoal text-white px-4 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-burgundy transition-colors shadow-lg shadow-charcoal/20">
            <UploadCloud className="w-4 h-4" /> Bulk Update Stock
          </button>
        </div>
      </div>

      <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm flex flex-col">
         {/* Filters */}
         <div className="p-4 border-b border-charcoal/10 flex flex-col md:flex-row gap-4">
           <div className="relative flex-1">
             <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
             <input 
               type="text" placeholder="Search by SKU or Product Name..." 
               value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-10 pr-4 py-2.5 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy bg-charcoal/5"
             />
           </div>
           <select 
             value={filter} onChange={(e) => setFilter(e.target.value)}
             className="w-full md:w-64 border border-charcoal/20 px-4 py-2.5 text-sm font-bold text-charcoal focus:outline-none focus:border-burgundy bg-white"
           >
             <option value="all">All Inventory</option>
             <option value="out">Out of Stock (0)</option>
             <option value="critical">Critical Low (1-5)</option>
             <option value="low">Low Stock (6-10)</option>
             <option value="healthy">Healthy Stock (10+)</option>
           </select>
         </div>

         {/* Alert Banner for Out of Stock */}
         {inventory.filter(i => i.stock === 0).length > 0 && filter === 'all' && (
           <div className="bg-red-50 border-b border-red-100 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-800 text-sm font-bold">
                 <AlertTriangle className="w-5 h-5" />
                 {inventory.filter(i => i.stock === 0).length} products are currently out of stock!
              </div>
              <button 
                onClick={() => setFilter('out')}
                className="text-xs font-bold uppercase tracking-widest text-red-600 hover:text-red-800"
              >
                View Items
              </button>
           </div>
         )}

         {/* Table */}
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-charcoal/5 border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                  <th className="px-6 py-4 font-bold max-w-[120px]">SKU</th>
                  <th className="px-4 py-4 font-bold">Product Name</th>
                  <th className="px-4 py-4 font-bold">Category</th>
                  <th className="px-4 py-4 font-bold text-center">Current Stock</th>
                  <th className="px-4 py-4 font-bold text-center">Status</th>
                  <th className="px-6 py-4 font-bold text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const StatusObj = getStockStatus(item.stock);
                  const Icon = StatusObj.icon;
                  return (
                  <tr key={item.id} className="border-b border-charcoal/5 hover:bg-charcoal/5 transition-colors">
                    <td className="px-6 py-4 text-xs font-mono font-semibold text-charcoal/80">{item.id}</td>
                    <td className="px-4 py-4 text-sm font-bold text-charcoal line-clamp-1">{item.name}</td>
                    <td className="px-4 py-4"><span className="text-[10px] uppercase tracking-widest text-charcoal/50 bg-charcoal/5 px-2 py-0.5">{item.category}</span></td>
                    <td className="px-4 py-4 text-center">
                      {editingId === item.id ? (
                        <div className="flex items-center justify-center gap-2">
                           <input 
                             type="number" 
                             value={editingStock} 
                             onChange={(e) => setEditingStock(Number(e.target.value))}
                             className="w-16 border border-charcoal/20 px-2 py-1 text-sm focus:outline-none focus:border-burgundy text-center"
                             autoFocus
                             onKeyDown={e => e.key === 'Enter' && saveEditing(item.id)}
                           />
                           <button onClick={() => saveEditing(item.id)} className="bg-charcoal text-white px-2 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-burgundy">Save</button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => startEditing(item)}
                          className={`inline-block px-3 py-1 font-bold text-sm border hover:border-burgundy hover:opacity-80 transition-colors ${getStockColor(item.stock)}`}
                          title="Click to edit stock"
                        >
                          {item.stock}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold ${StatusObj.color}`}>
                         <Icon className="w-3.5 h-3.5" />
                         {StatusObj.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                         onClick={() => handleRestockWhatsApp(item)}
                         className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#25D366] hover:text-[#128C7E] transition-colors"
                         title={`Send restock reminder to ${item.supplier}`}
                      >
                         <MessageCircle className="w-4 h-4" /> Restock
                      </button>
                    </td>
                  </tr>
                )})}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-charcoal/50">
                      No inventory records found.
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
