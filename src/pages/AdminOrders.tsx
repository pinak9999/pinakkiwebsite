import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, Filter, Download, Eye, Truck, MoreHorizontal, 
  ChevronLeft, ChevronRight, CheckCircle2 
} from 'lucide-react';

const MOCK_ORDERS = Array.from({ length: 45 }).map((_, i) => {
  const id = `NVF-26-${(1045 - i).toString().padStart(3, '0')}`;
  const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const payStatuses = ['Paid', 'Unpaid', 'Refunded'];
  const payStatus = status === 'Cancelled' ? 'Refunded' : 'Paid';
  return {
    id,
    date: `2026-06-${Math.floor(Math.random() * 9 + 1).toString().padStart(2, '0')}`,
    customer: { name: `Customer ${i}`, phone: `+91 9876543${i.toString().padStart(3, '0')}`, email: `cust${i}@example.com` },
    itemsCount: Math.floor(Math.random() * 4) + 1,
    amount: Math.floor(Math.random() * 50000) + 5000,
    status,
    paymentStatus: payStatus,
    paymentMethod: Math.random() > 0.5 ? 'Razorpay' : 'Stripe',
    shipping: Math.random() > 0.8 ? 'International' : 'Domestic'
  };
});

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Processing': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Delivered': return 'bg-green-100 text-green-800 border-green-200';
    case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function AdminOrders() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [payFilter, setPayFilter] = useState('');
  const [shippingFilter, setShippingFilter] = useState('');
  
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Filtering
  let filtered = MOCK_ORDERS.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customer.phone.includes(searchTerm) ||
    o.customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
  if (statusFilter) filtered = filtered.filter(o => o.status === statusFilter);
  if (payFilter) filtered = filtered.filter(o => o.paymentStatus === payFilter);
  if (shippingFilter) filtered = filtered.filter(o => o.shipping === shippingFilter);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentOrders = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleSelectAll = () => {
    if (selectedOrders.size === currentOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(currentOrders.map(o => o.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedOrders);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedOrders(newSet);
  };

  const handleExportCSV = () => {
    const ordersToExport = selectedOrders.size > 0 
      ? filtered.filter(o => selectedOrders.has(o.id))
      : filtered;
      
    let csv = 'Order ID,Date,Customer Name,Customer Phone,Customer Email,Items,Amount,Status,Payment Status,Payment Method,Shipping\n';
    ordersToExport.forEach(o => {
      csv += `${o.id},${o.date},${o.customer.name},${o.customer.phone},${o.customer.email},${o.itemsCount},${o.amount},${o.status},${o.paymentStatus},${o.paymentMethod},${o.shipping}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_export_${new Date().getTime()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Orders</h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Manage and track customer orders</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-white border border-charcoal/20 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-charcoal hover:border-burgundy hover:text-burgundy transition-colors"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm flex flex-col">
        {/* Filters */}
        <div className="p-4 border-b border-charcoal/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
            <input 
              type="text" 
              placeholder="Search by Order #, Customer, Phone, Email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy bg-charcoal/5"
            />
          </div>
          <select 
            value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select 
            value={payFilter} onChange={(e) => setPayFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">Payment Status</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Refunded">Refunded</option>
          </select>
          <select 
            value={shippingFilter} onChange={(e) => setShippingFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">Shipping Type</option>
            <option value="Domestic">Domestic</option>
            <option value="International">International</option>
          </select>
        </div>

        {/* Bulk Actions */}
        {selectedOrders.size > 0 && (
          <div className="bg-charcoal/5 px-4 py-3 border-b border-charcoal/10 flex items-center gap-4">
            <span className="text-sm font-bold text-charcoal">{selectedOrders.size} selected</span>
            <div className="h-4 w-px bg-charcoal/20"></div>
            <button className="text-xs font-bold uppercase tracking-widest text-charcoal hover:text-burgundy flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" /> Mark as Shipped
            </button>
            <button 
              onClick={handleExportCSV}
              className="text-xs font-bold uppercase tracking-widest text-charcoal hover:text-burgundy flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Export Selected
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
                    checked={selectedOrders.size === currentOrders.length && currentOrders.length > 0} 
                    onChange={toggleSelectAll} 
                    className="accent-burgundy" 
                  />
                </th>
                <th className="px-4 py-4 font-bold max-w-[140px]">Order #</th>
                <th className="px-4 py-4 font-bold">Date</th>
                <th className="px-4 py-4 font-bold">Customer</th>
                <th className="px-4 py-4 font-bold">Items</th>
                <th className="px-4 py-4 font-bold">Amount</th>
                <th className="px-4 py-4 font-bold">Payment</th>
                <th className="px-4 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {currentOrders.map((order) => (
                <tr key={order.id} className={`border-b border-charcoal/5 transition-colors ${selectedOrders.has(order.id) ? 'bg-burgundy/5' : 'hover:bg-charcoal/5'}`}>
                  <td className="px-6 py-4 text-center">
                     <input 
                       type="checkbox" 
                       checked={selectedOrders.has(order.id)} 
                       onChange={() => toggleSelect(order.id)} 
                       className="accent-burgundy cursor-pointer w-4 h-4" 
                     />
                  </td>
                  <td className="px-4 py-4">
                    <Link to={`/admin/orders/${order.id}`} className="text-sm font-bold text-burgundy hover:underline">
                      {order.id}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-xs text-charcoal/80 font-medium">{order.date}</td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-bold text-charcoal">{order.customer.name}</p>
                    <p className="text-xs text-charcoal/50">{order.customer.phone}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-charcoal/80 text-center">{order.itemsCount}</td>
                  <td className="px-4 py-4 text-sm font-bold text-charcoal">₹{order.amount.toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col items-start">
                      <span className={`text-[10px] uppercase font-bold tracking-widest ${order.paymentStatus === 'Paid' ? 'text-green-700' : order.paymentStatus === 'Refunded' ? 'text-charcoal/50' : 'text-red-600'}`}>
                        {order.paymentStatus}
                      </span>
                      <span className="text-[10px] text-charcoal/50">{order.paymentMethod}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Link to={`/admin/orders/${order.id}`} className="text-charcoal/40 hover:text-burgundy transition-colors inline-block" title="View details">
                      <Eye className="w-5 h-5 mx-auto" />
                    </Link>
                  </td>
                </tr>
              ))}
              {currentOrders.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-charcoal/50">
                    No orders found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-charcoal/10 flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal/50">
              Showing {(currentPage - 1) * itemsPerPage + 1} to Math.min({currentPage * itemsPerPage}, {filtered.length}) of {filtered.length} entries
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-charcoal/20 text-charcoal hover:bg-charcoal/5 disabled:opacity-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border border-charcoal/20 text-charcoal hover:bg-charcoal/5 disabled:opacity-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
