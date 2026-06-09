import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { Calendar, Download, TrendingUp, Users, ShoppingBag, IndianRupee } from 'lucide-react';

const REVENUE_DATA = [
  { name: 'Jan', current: 400000, previous: 240000 },
  { name: 'Feb', current: 300000, previous: 139800 },
  { name: 'Mar', current: 200000, previous: 980000 },
  { name: 'Apr', current: 278000, previous: 390800 },
  { name: 'May', current: 189000, previous: 480000 },
  { name: 'Jun', current: 239000, previous: 380000 },
  { name: 'Jul', current: 349000, previous: 430000 },
];

const CATEGORY_DATA = [
  { name: 'Sarees', value: 650000 },
  { name: 'Jewellery', value: 250000 },
  { name: 'Necklaces', value: 100000 },
];

const COLORS = ['#6B1E2E', '#D4AF37', '#2a2a2a', '#787878'];

export default function AdminAnalytics() {
  const [dateRange, setDateRange] = useState('30days');

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2">Analytics Overview</h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">Performance & Sales Reports</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
           <select 
             value={dateRange} onChange={(e) => setDateRange(e.target.value)}
             className="border border-charcoal/20 px-4 py-2.5 text-sm font-bold text-charcoal focus:outline-none focus:border-burgundy bg-white shadow-sm"
           >
             <option value="today">Today</option>
             <option value="7days">Last 7 Days</option>
             <option value="30days">Last 30 Days</option>
             <option value="3months">Last 3 Months</option>
             <option value="1year">Last 1 Year</option>
             <option value="all">All Time</option>
           </select>
           <button className="flex items-center justify-center gap-2 bg-charcoal/5 border border-charcoal/20 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-charcoal hover:bg-charcoal/10 transition-colors shadow-sm">
             <Download className="w-4 h-4" /> Export Report
           </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
         <div className="bg-white border border-charcoal/10 p-6 rounded-sm shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <IndianRupee className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mb-2">Total Revenue</p>
            <h3 className="text-2xl font-bold text-charcoal mb-1">₹24,58,400</h3>
            <p className="text-xs font-bold text-green-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +14.5% vs previous period
            </p>
         </div>
         <div className="bg-white border border-charcoal/10 p-6 rounded-sm shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShoppingBag className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mb-2">Total Orders</p>
            <h3 className="text-2xl font-bold text-charcoal mb-1">1,248</h3>
            <p className="text-xs font-bold text-green-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +8.2% vs previous period
            </p>
         </div>
         <div className="bg-white border border-charcoal/10 p-6 rounded-sm shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <span className="font-serif text-6xl">₹</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mb-2">Avg Order Value</p>
            <h3 className="text-2xl font-bold text-charcoal mb-1">₹14,250</h3>
            <p className="text-xs font-bold text-red-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 rotate-180" /> -2.1% vs previous period
            </p>
         </div>
         <div className="bg-white border border-charcoal/10 p-6 rounded-sm shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Users className="w-16 h-16" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mb-2">Repeat Rate</p>
            <h3 className="text-2xl font-bold text-charcoal mb-1">34.8%</h3>
            <p className="text-xs font-bold text-green-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +5.4% vs previous period
            </p>
         </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Revenue Chart */}
        <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6 xl:col-span-2">
          <div className="mb-6 flex justify-between items-center">
             <h2 className="text-sm font-bold uppercase tracking-widest text-charcoal">Revenue Over Time</h2>
             <div className="flex items-center gap-4 text-xs font-bold text-charcoal/60">
               <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-burgundy"></span> Current</span>
               <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-charcoal/20"></span> Previous</span>
             </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6B1E2E" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6B1E2E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} tickFormatter={val => `₹${val/1000}k`} />
                <Tooltip 
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, undefined]}
                  contentStyle={{ backgroundColor: '#fff', outline: 'none', border: '1px solid #e5e5e5', borderRadius: '4px' }}
                />
                <Area type="monotone" dataKey="previous" stroke="#d4d4d4" fill="transparent" strokeWidth={2} />
                <Area type="monotone" dataKey="current" stroke="#6B1E2E" fillOpacity={1} fill="url(#colorCurrent)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category */}
        <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6 border-b border-charcoal/10 pb-3">Sales by Category</h2>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_DATA}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {CATEGORY_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-3">
             {CATEGORY_DATA.map((entry, index) => (
               <div key={entry.name} className="flex justify-between items-center text-sm">
                 <div className="flex items-center gap-2">
                   <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length]}}></span>
                   <span className="text-charcoal/80 font-medium">{entry.name}</span>
                 </div>
                 <span className="font-bold text-charcoal">₹{entry.value.toLocaleString()}</span>
               </div>
             ))}
          </div>
        </div>
      </div>

    </div>
  );
}
