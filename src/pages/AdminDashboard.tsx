import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { 
  TrendingUp, TrendingDown, ShoppingBag, Box, Users, 
  Package, AlertTriangle, CheckCircle2, XCircle, Eye
} from 'lucide-react';

const REVENUE_DATA = [
  { name: '1', value: 4000 }, { name: '5', value: 3000 }, { name: '10', value: 4500 },
  { name: '15', value: 5000 }, { name: '20', value: 4800 }, { name: '25', value: 6000 },
  { name: '30', value: 7500 },
];

const ORDER_STATUS_DATA = [
  { name: 'Pending', value: 12, color: '#eab308' },
  { name: 'Processing', value: 18, color: '#3b82f6' },
  { name: 'Shipped', value: 8, color: '#a855f7' },
  { name: 'Delivered', value: 45, color: '#22c55e' },
  { name: 'Cancelled', value: 3, color: '#ef4444' },
];

const TOP_PRODUCTS_DATA = [
  { name: 'Crimson Silk', sales: 120 },
  { name: 'Banarasi Brocade', sales: 98 },
  { name: 'Gold Kanjivaram', sales: 86 },
  { name: 'Emerald Chanderi', sales: 75 },
  { name: 'Ivory Georgette', sales: 60 },
];

const REVENUE_BY_CAT_DATA = [
  { name: 'Sarees', value: 65, color: '#6B1E2E' }, // burgundy
  { name: 'Jewellery', value: 20, color: '#C9A84C' }, // gold
  { name: 'Necklaces', value: 15, color: '#1a1a1a' }, // charcoal
];

const RECENT_ORDERS = [
  { id: 'NVF-26-041', customer: 'Priya Sharma', products: 2, amount: 14500, status: 'Pending', payment: 'Razorpay', date: 'Today, 2:30 PM' },
  { id: 'NVF-26-040', customer: 'Anjali Verma', products: 1, amount: 8900, status: 'Processing', payment: 'Stripe', date: 'Today, 11:15 AM' },
  { id: 'NVF-26-039', customer: 'Meera Patel', products: 3, amount: 24000, status: 'Shipped', payment: 'Razorpay', date: 'Yesterday, 4:45 PM' },
  { id: 'NVF-26-038', customer: 'Riya Gupta', products: 1, amount: 5500, status: 'Delivered', payment: 'Razorpay', date: 'Yesterday, 10:00 AM' },
  { id: 'NVF-26-037', customer: 'Ayesha Khan', products: 1, amount: 12000, status: 'Cancelled', payment: 'Refunded', date: 'Oct 15, 2026' },
];

const LOW_STOCK = [
  { name: 'Crimson Banarasi Silk', sku: 'NVF-SA-001', stock: 2 },
  { name: 'Emerald Kanjivaram', sku: 'NVF-SA-045', stock: 1 },
  { name: 'Gold Plated Polki Set', sku: 'NVF-JW-102', stock: 3 },
];

const PENDING_REVIEWS = [
  { id: 1, product: 'Crimson Banarasi Silk', customer: 'Meera V.', rating: 5, excerpt: 'Absolutely stunning work! The zari details are...' },
  { id: 2, product: 'Ivory Chanderi Saree', customer: 'Neha S.', rating: 4, excerpt: 'Beautiful saree, but delivery took a extra...' },
];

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

export default function AdminDashboard() {
  return (
    <div className="space-y-6 max-w-full">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue */}
        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-charcoal/50 mb-1">Today's Revenue</p>
              <h3 className="text-2xl font-bold text-charcoal">₹1,24,500</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-sm">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <p className="text-xs text-charcoal/60 font-semibold flex items-center gap-1">
            <span className="text-green-600">+14%</span> from yesterday
          </p>
        </div>

        {/* Orders */}
        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-charcoal/50 mb-1">New Orders</p>
              <h3 className="text-2xl font-bold text-charcoal">24</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-sm">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-charcoal/60 font-semibold flex items-center gap-2">
            <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-bold">12 Pending</span>
          </p>
        </div>

        {/* Products */}
        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-charcoal/50 mb-1">Total Products</p>
              <h3 className="text-2xl font-bold text-charcoal">342</h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-sm">
              <Box className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-charcoal/60 font-semibold flex items-center gap-1">
            <span className="text-red-500">8 out of stock</span>
          </p>
        </div>

        {/* Customers */}
        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-charcoal/50 mb-1">New Customers</p>
              <h3 className="text-2xl font-bold text-charcoal">45</h3>
            </div>
            <div className="p-2 bg-gold/10 rounded-sm">
              <Users className="w-5 h-5 text-gold" />
            </div>
          </div>
          <p className="text-xs text-charcoal/60 font-semibold flex items-center gap-1">
            This week
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6">Revenue (Last 30 Days)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={REVENUE_DATA} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#666' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#666' }} tickFormatter={(val) => `₹${val/1000}k`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', color: '#fff', borderRadius: '4px', fontSize: '12px' }}
                  itemStyle={{ color: '#C9A84C' }}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="value" stroke="#6B1E2E" strokeWidth={3} dot={{ r: 4, fill: '#6B1E2E', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6">Orders by Status</h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ORDER_STATUS_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {ORDER_STATUS_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e5e5', borderRadius: '4px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
               <span className="text-2xl font-bold text-charcoal">86</span>
               <span className="text-[10px] uppercase tracking-widest font-bold text-charcoal/50">Total Orders</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
             {ORDER_STATUS_DATA.map(d => (
               <div key={d.name} className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-charcoal/70">
                 <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }}></div>
                 {d.name}
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6">Top Selling Products</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TOP_PRODUCTS_DATA} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e5e5" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#666' }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#333', fontWeight: 600 }} width={120} />
                <RechartsTooltip cursor={{ fill: '#f5f5f5' }} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e5e5', borderRadius: '4px', fontSize: '12px' }} />
                <Bar dataKey="sales" fill="#C9A84C" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 border border-charcoal/10 rounded-sm shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6">Revenue by Category</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={REVENUE_BY_CAT_DATA}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  labelLine={false}
                  label={({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
                    const RADIAN = Math.PI / 180;
                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                    const y = cy + radius * Math.sin(-midAngle * RADIAN);
                    return (
                      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12} fontWeight="bold">
                        {`${value}%`}
                      </text>
                    );
                  }}
                >
                  {REVENUE_BY_CAT_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '4px', border: '1px solid #e5e5e5', fontSize: '12px' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, color: '#333' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section: Orders, Stock, Reviews */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Recent Orders Table */}
        <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm xl:col-span-2 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-charcoal/10 flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal">Recent Orders</h3>
            <button className="text-xs font-bold uppercase tracking-widest text-burgundy hover:text-gold transition-colors">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-charcoal/5 border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                  <th className="px-6 py-4 font-bold">Order #</th>
                  <th className="px-6 py-4 font-bold">Customer</th>
                  <th className="px-6 py-4 font-bold">Amount</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Date</th>
                  <th className="px-6 py-4 font-bold text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_ORDERS.map((order) => (
                  <tr key={order.id} className="border-b border-charcoal/10 hover:bg-charcoal/5 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-charcoal">{order.id}</td>
                    <td className="px-6 py-4 text-sm text-charcoal/80 font-medium">
                      {order.customer}
                      <span className="block text-xs text-charcoal/50">{order.products} items</span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-charcoal">₹{order.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-charcoal/60 font-medium">{order.date}</td>
                    <td className="px-6 py-4 text-center">
                      <button className="text-charcoal/40 hover:text-burgundy transition-colors" title="View details">
                        <Eye className="w-5 h-5 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerts & Reviews Container */}
        <div className="space-y-6 flex flex-col">
          
          {/* Low Stock Alerts */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
             <div className="flex items-center gap-2 mb-6">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal">Low Stock Alerts</h3>
             </div>
             <div className="space-y-4">
               {LOW_STOCK.map(item => (
                 <div key={item.sku} className="flex justify-between flex-wrap gap-2 items-center p-3 border border-red-100 bg-red-50/50 rounded-sm">
                   <div>
                     <h4 className="text-sm font-bold text-charcoal">{item.name}</h4>
                     <p className="text-[10px] font-mono text-charcoal/60 mt-0.5">{item.sku}</p>
                   </div>
                   <div className="text-right flex flex-col items-end">
                     <span className="text-xs font-bold text-red-600 mb-1">{item.stock} left</span>
                     <button className="text-[10px] bg-white border border-charcoal/20 px-2.5 py-1 font-bold uppercase tracking-widest text-charcoal hover:border-burgundy hover:text-burgundy transition-colors">
                       Update
                     </button>
                   </div>
                 </div>
               ))}
             </div>
          </div>

          {/* Pending Reviews */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 flex-1">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal">Pending Reviews</h3>
                <span className="bg-burgundy text-white text-[10px] font-bold px-2 py-0.5 rounded-full">2 New</span>
             </div>
             <div className="space-y-4">
               {PENDING_REVIEWS.map(review => (
                 <div key={review.id} className="p-4 border border-charcoal/10 bg-ivory/50 rounded-sm">
                   <div className="flex justify-between items-start mb-2">
                     <div>
                       <h4 className="text-xs font-bold text-charcoal mb-0.5 max-w-[200px] truncate" title={review.product}>{review.product}</h4>
                       <p className="text-[10px] uppercase font-bold text-charcoal/50">{review.customer}</p>
                     </div>
                     <div className="flex items-center gap-0.5">
                       <span className="text-xs font-bold text-gold">{review.rating}</span>
                       <span className="text-xs text-gold">★</span>
                     </div>
                   </div>
                   <p className="text-xs text-charcoal/70 italic mb-3">"{review.excerpt}"</p>
                   <div className="flex gap-2">
                     <button className="flex-1 flex items-center justify-center gap-1 bg-green-50 text-green-700 border border-green-200 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:bg-green-100 transition-colors">
                       <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                     </button>
                     <button className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-700 border border-red-200 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:bg-red-100 transition-colors">
                       <XCircle className="w-3.5 h-3.5" /> Reject
                     </button>
                   </div>
                 </div>
               ))}
             </div>
          </div>

        </div>

      </div>
    </div>
  );
}
