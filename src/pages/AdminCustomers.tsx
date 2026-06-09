import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Eye, MoreHorizontal } from 'lucide-react';

const MOCK_CUSTOMERS = Array.from({ length: 25 }).map((_, i) => ({
  id: `CUST-${(Math.random() * 10000).toFixed(0).padStart(4, '0')}`,
  name: `Customer ${i + 1}`,
  email: `customer${i + 1}@example.com`,
  phone: `+91 9876543${i.toString().padStart(3, '0')}`,
  orders: Math.floor(Math.random() * 15),
  spent: Math.floor(Math.random() * 150000) + 1000,
  joined: `202${Math.floor(Math.random() * 5)}-0${Math.floor(Math.random() * 9) + 1}-15`,
  location: Math.random() > 0.8 ? 'International' : 'India',
  avatar: `https://i.pravatar.cc/150?u=${i}`
}));

export default function AdminCustomers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [orderFilter, setOrderFilter] = useState('');

  let filtered = MOCK_CUSTOMERS.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  if (locationFilter) {
    filtered = filtered.filter(c => c.location === locationFilter);
  }

  if (orderFilter === 'high') filtered = filtered.filter(c => c.orders >= 5);
  if (orderFilter === 'low') filtered = filtered.filter(c => c.orders < 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Customers</h1>
        <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Manage your customer base</p>
      </div>

      <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm flex flex-col">
        {/* Filters */}
        <div className="p-4 border-b border-charcoal/10 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
            <input 
              type="text" 
              placeholder="Search by Name, Email, or Phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-charcoal/20 focus:outline-none focus:border-burgundy bg-charcoal/5"
            />
          </div>
          <select 
            value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">All Locations</option>
            <option value="India">Domestic (India)</option>
            <option value="International">International</option>
          </select>
          <select 
            value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}
            className="border border-charcoal/20 px-4 py-2.5 text-sm focus:outline-none focus:border-burgundy bg-charcoal/5"
          >
            <option value="">All Customers</option>
            <option value="high">High Volume (5+ Orders)</option>
            <option value="low">Low Volume (&lt; 5 Orders)</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-white border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                <th className="px-6 py-4 font-bold">Profile</th>
                <th className="px-4 py-4 font-bold">Orders</th>
                <th className="px-4 py-4 font-bold">Total Spent</th>
                <th className="px-4 py-4 font-bold">Location</th>
                <th className="px-4 py-4 font-bold">Joined</th>
                <th className="px-6 py-4 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id} className="border-b border-charcoal/5 hover:bg-charcoal/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <img src={customer.avatar} alt={customer.name} className="w-10 h-10 rounded-full border border-charcoal/20" />
                      <div>
                        <Link to={`/admin/customers/${customer.id}`} className="font-bold text-sm text-charcoal hover:text-burgundy block">
                          {customer.name}
                        </Link>
                        <span className="text-xs text-charcoal/60">{customer.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-charcoal text-center">{customer.orders}</td>
                  <td className="px-4 py-4 text-sm font-bold text-charcoal">₹{customer.spent.toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-charcoal/70 bg-charcoal/5 px-2 py-1 rounded-sm">
                      <MapPin className="w-3.5 h-3.5" /> {customer.location}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs font-mono text-charcoal/60">{customer.joined}</td>
                  <td className="px-6 py-4 text-center">
                    <Link to={`/admin/customers/${customer.id}`} className="text-charcoal/40 hover:text-burgundy transition-colors inline-block" title="View Profile">
                      <Eye className="w-5 h-5 mx-auto" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-charcoal/50">
                    No customers found matching your filters.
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
