import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Edit, Search, MessageCircle, Ban, Eye, MapPin, Package, CreditCard, RotateCcw } from 'lucide-react';

const MOCK_CUSTOMER = {
  id: 'CUST-3829',
  name: 'Meena Kapoor',
  email: 'meena.k@example.com',
  phone: '+91 9876543210',
  avatar: 'https://i.pravatar.cc/150?u=meena',
  orders: 8,
  totalSpent: 125000,
  joined: '2023-08-12',
  status: 'Active',
  addresses: [
    { type: 'Home', line1: '101, Sea View Apartments', city: 'Mumbai', state: 'Maharashtra', pin: '400020' },
    { type: 'Work', line1: 'Technopark, Building 4', city: 'Mumbai', state: 'Maharashtra', pin: '400010' }
  ],
  reviews: 3,
  orderHistory: Array.from({ length: 8 }).map((_, i) => ({
    id: `NVF-26-00${i + 1}`,
    date: `2026-0${i % 6 + 1}-15`,
    amount: Math.floor(Math.random() * 20000) + 5000,
    status: i === 0 ? 'Processing' : 'Delivered'
  }))
};

export default function AdminCustomerDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/admin/customers" className="text-charcoal/50 hover:text-burgundy">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif text-2xl font-bold text-charcoal">Customer Profile</h1>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-[#25D366] text-white px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-[#128C7E] transition-colors shadow-sm">
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </button>
          <button className="flex items-center gap-2 bg-white border border-red-200 text-red-600 px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-red-50 transition-colors">
            <Ban className="w-4 h-4" /> Block User
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-charcoal/10 rounded-sm p-6 text-center shadow-sm">
             <img src={MOCK_CUSTOMER.avatar} alt={MOCK_CUSTOMER.name} className="w-24 h-24 rounded-full mx-auto mb-4 border-2 border-charcoal/10" />
             <h2 className="text-xl font-bold text-charcoal">{MOCK_CUSTOMER.name}</h2>
             <p className="text-sm text-charcoal/60 mt-1">{MOCK_CUSTOMER.email}</p>
             <p className="text-sm text-charcoal/60">{MOCK_CUSTOMER.phone}</p>
             <div className="inline-block mt-4 px-3 py-1 bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-widest border border-green-200 rounded-full">
               {MOCK_CUSTOMER.status} Account
             </div>

             <div className="flex justify-around items-center border-t border-charcoal/10 mt-6 pt-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mb-1">Total Orders</p>
                  <p className="text-xl font-bold text-charcoal">{MOCK_CUSTOMER.orders}</p>
                </div>
                <div className="w-px h-10 bg-charcoal/10"></div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mb-1">Total Spent</p>
                  <p className="text-lg font-bold text-burgundy">₹{MOCK_CUSTOMER.totalSpent.toLocaleString()}</p>
                </div>
             </div>
          </div>

          <div className="bg-white border border-charcoal/10 rounded-sm p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-widest text-charcoal border-b border-charcoal/10 pb-3 mb-4 flex justify-between items-center">
              Addresses
              <span className="text-[10px] bg-charcoal/5 px-2 py-0.5">{MOCK_CUSTOMER.addresses.length} Saved</span>
            </h3>
            <div className="space-y-4">
              {MOCK_CUSTOMER.addresses.map((addr, i) => (
                <div key={i} className="text-sm border-b border-charcoal/5 last:border-0 pb-4 last:pb-0">
                  <span className="inline-block mb-1 text-[10px] font-bold uppercase tracking-widest text-charcoal/50 bg-charcoal/5 px-2 py-0.5">{addr.type}</span>
                  <p className="font-semibold text-charcoal">{addr.line1}</p>
                  <p className="text-charcoal/70">{addr.city}, {addr.state} {addr.pin}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm h-full flex flex-col">
            <div className="flex border-b border-charcoal/10">
               <button 
                 onClick={() => setActiveTab('orders')}
                 className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'orders' ? 'border-b-2 border-burgundy text-burgundy' : 'text-charcoal/60 hover:text-charcoal bg-charcoal/5'}`}
               >
                 Order History
               </button>
               <button 
                 onClick={() => setActiveTab('reviews')}
                 className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'reviews' ? 'border-b-2 border-burgundy text-burgundy' : 'text-charcoal/60 hover:text-charcoal bg-charcoal/5'}`}
               >
                 Reviews & Feedback
               </button>
            </div>

            <div className="p-0 flex-1">
               {activeTab === 'orders' ? (
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-charcoal/5 border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                          <th className="px-6 py-4 font-bold">Order #</th>
                          <th className="px-4 py-4 font-bold">Date</th>
                          <th className="px-4 py-4 font-bold">Amount</th>
                          <th className="px-4 py-4 font-bold">Status</th>
                          <th className="px-6 py-4 font-bold text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {MOCK_CUSTOMER.orderHistory.map(order => (
                          <tr key={order.id} className="border-b border-charcoal/5 hover:bg-charcoal/5">
                            <td className="px-6 py-4">
                              <Link to={`/admin/orders/${order.id}`} className="text-sm font-bold text-burgundy hover:underline">
                                {order.id}
                              </Link>
                            </td>
                            <td className="px-4 py-4 text-xs font-mono text-charcoal/60">{order.date}</td>
                            <td className="px-4 py-4 text-sm font-bold text-charcoal">₹{order.amount.toLocaleString()}</td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-widest ${
                                order.status === 'Delivered' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-blue-100 text-blue-800 border-blue-200'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <Link to={`/admin/orders/${order.id}`} className="text-charcoal/40 hover:text-burgundy inline-block">
                                <Eye className="w-4 h-4" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
               ) : (
                 <div className="p-6 text-center text-charcoal/50 flex flex-col items-center justify-center h-full">
                    <MessageCircle className="w-12 h-12 text-charcoal/20 mb-4" />
                    <p>No reviews submitted by this customer yet.</p>
                 </div>
               )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
