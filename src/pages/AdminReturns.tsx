import React, { useState } from 'react';
import { RefreshCcw, Search, ExternalLink, Check, X } from 'lucide-react';

const MOCK_RETURNS = [
  { id: 'RTN-2026-9821', orderId: 'TEST-001', customer: 'Priya Mehta', date: '2026-06-08', items: 2, total: 23500, status: 'Requested', reason: 'Size issue', resolution: 'Refund' },
  { id: 'RTN-2026-7244', orderId: 'ORD-1044', customer: 'Ayesha Khan', date: '2026-06-05', items: 1, total: 8500, status: 'Pickup Scheduled', reason: 'Wrong item received', resolution: 'Exchange' },
  { id: 'RTN-2026-1198', orderId: 'ORD-0921', customer: 'Sarah Johnson', date: '2026-06-02', items: 1, total: 15400, status: 'Item Received', reason: 'Changed my mind', resolution: 'Store Credit' },
];

export default function AdminReturns() {
  const [returns, setReturns] = useState(MOCK_RETURNS);

  const handleApprove = (id: string) => {
    if (confirm(`Approve return ${id} and initiate refund?`)) {
      setReturns(returns.map(r => r.id === id ? { ...r, status: 'Refund Processed' } : r));
    }
  };

  const handleReject = (id: string) => {
    if (confirm(`Reject return ${id}?`)) {
      setReturns(returns.map(r => r.id === id ? { ...r, status: 'Rejected' } : r));
    }
  };

  const getStatusClass = (status: string) => {
    if (status === 'Requested') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (status === 'Refund Processed') return 'bg-green-100 text-green-800 border-green-200';
    if (status === 'Rejected') return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Returns Management</h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Manage RMAs, inspections, and refunds</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white p-4 border border-charcoal/10 rounded-sm shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal/40" />
          <input 
            type="text" 
            placeholder="Search return ID, order, or customer..." 
            className="w-full pl-10 pr-4 py-2 border border-charcoal/20 text-sm focus:outline-none focus:border-burgundy rounded-sm"
          />
        </div>
        <div className="flex gap-2 text-xs font-bold uppercase tracking-widest">
           <button className="px-4 py-2 bg-charcoal/5 text-charcoal hover:bg-charcoal/10 transition-colors border border-charcoal/10">All</button>
           <button className="px-4 py-2 bg-charcoal/5 text-charcoal hover:bg-charcoal/10 transition-colors border border-charcoal/10">Requested</button>
           <button className="px-4 py-2 bg-charcoal/5 text-charcoal hover:bg-charcoal/10 transition-colors border border-charcoal/10">Received</button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-charcoal/5 border-b border-charcoal/10 text-[10px] uppercase tracking-widest text-charcoal/60">
                <th className="p-4 font-bold">Return ID</th>
                <th className="p-4 font-bold">Date</th>
                <th className="p-4 font-bold">Customer & Order</th>
                <th className="p-4 font-bold">Items</th>
                <th className="p-4 font-bold">Reason</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {returns.map(req => (
                <tr key={req.id} className="border-b border-charcoal/5 hover:bg-charcoal/5 transition-colors">
                  <td className="p-4">
                    <span className="font-mono text-sm font-bold text-burgundy">{req.id}</span>
                  </td>
                  <td className="p-4 text-sm font-semibold text-charcoal/70">{req.date}</td>
                  <td className="p-4">
                    <p className="text-sm font-bold text-charcoal">{req.customer}</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mt-1 flex items-center gap-1">
                      {req.orderId} <ExternalLink className="w-3 h-3 hover:text-burgundy cursor-pointer" />
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="text-sm font-bold text-charcoal">{req.items} item(s)</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mt-1">₹{req.total.toLocaleString()} - {req.resolution}</p>
                  </td>
                  <td className="p-4 text-xs font-semibold text-charcoal/80 uppercase tracking-wide">
                    {req.reason}
                  </td>
                  <td className="p-4">
                    <span className={`inline-block px-2 py-1 text-[10px] uppercase font-bold tracking-widest border rounded-sm ${getStatusClass(req.status)}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {req.status === 'Requested' || req.status === 'Item Received' ? (
                      <>
                        <button onClick={() => handleApprove(req.id)} className="p-1.5 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded-sm transition-colors" title="Approve & Refund">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleReject(req.id)} className="p-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-sm transition-colors" title="Reject">
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                       <button className="text-[10px] uppercase font-bold tracking-widest text-charcoal/50 hover:text-burgundy border-b border-transparent hover:border-burgundy">
                         View Details
                       </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
