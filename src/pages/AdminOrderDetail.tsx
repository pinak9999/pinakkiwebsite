import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, Printer, User, MapPin, Truck, RefreshCcw, 
  CreditCard, CheckCircle2, ChevronDown, Package
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Define the type for jspdf-autotable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

// MOCK DATA
const MOCK_ORDER = {
  id: 'NVF-2026-00147',
  date: '2026-06-09T14:30:00Z',
  customer: {
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '+91 9876543210',
    totalOrders: 3,
  },
  address: {
    line1: '101, Sea View Apartments',
    line2: 'Marine Drive',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400020',
    country: 'India'
  },
  items: [
    { id: 1, name: 'Crimson Banarasi Silk Saree', variant: 'Red / Silk', qty: 1, price: 14500, image: 'https://images.unsplash.com/photo-1605557202138-1647895521e1?w=100&h=100&fit=crop' },
    { id: 2, name: 'Gold Plated Kundan Necklace', variant: 'Gold / One Size', qty: 1, price: 4200, image: 'https://images.unsplash.com/photo-1599643478524-fb66f70d00f8?w=100&h=100&fit=crop' }
  ],
  status: 'Processing',
  timeline: [
    { status: 'Created', time: '2026-06-09T14:30:00Z', note: 'Order placed by customer' },
    { status: 'Confirmed', time: '2026-06-09T14:35:00Z', note: 'Payment verified via Razorpay' },
    { status: 'Processing', time: '2026-06-09T16:00:00Z', note: 'Order is being packed' }
  ],
  payment: {
    method: 'Razorpay',
    transactionId: 'pay_L2eS7P8R4F9X1Q',
    amount: 18700,
    currency: 'INR',
    status: 'Paid'
  },
  financials: {
    subtotal: 18700,
    discount: 0,
    shipping: 0,
    gst: 935,
    total: 19635
  },
  notes: 'Priority dispatch requested by customer via email.'
};

const STATUS_OPTIONS = ['Pending', 'Processing', 'Ready to Ship', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
const COURIER_OPTIONS = ['Shiprocket', 'BlueDart', 'DTDC', 'India Post', 'Other'];

export default function AdminOrderDetail() {
  const { orderId } = useParams();
  const [currentStatus, setCurrentStatus] = useState(MOCK_ORDER.status);
  const [newNote, setNewNote] = useState('');
  
  // Shipping details state
  const [courier, setCourier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Processing':
      case 'Ready to Ship': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Shipped':
      case 'Out for Delivery': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleStatusUpdate = () => {
    if (currentStatus === 'Shipped' && (!courier || !trackingNumber)) {
      alert('Please fill in courier and tracking number for Shipped status.');
      return;
    }
    // Mock API call to update status
    alert(`Status updated to ${currentStatus}. Notifications sent!`);
  };

  const generateInvoice = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(107, 30, 46); // Burgundy
    doc.text('NEELU VORA FASHION', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('GSTIN: 27AABCU9603R1ZM (Placeholder)', 105, 28, { align: 'center' });
    
    doc.setDrawColor(200);
    doc.line(14, 35, 196, 35);
    
    // Order Info
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(`Invoice No: INV-${MOCK_ORDER.id}`, 14, 45);
    doc.text(`Date: ${new Date(MOCK_ORDER.date).toLocaleDateString()}`, 14, 50);
    
    // Billing / Shipping
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text('Billed To:', 14, 65);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(MOCK_ORDER.customer.name, 14, 72);
    doc.text(`${MOCK_ORDER.address.line1}, ${MOCK_ORDER.address.line2 || ''}`, 14, 77);
    doc.text(`${MOCK_ORDER.address.city}, ${MOCK_ORDER.address.state} ${MOCK_ORDER.address.pincode}`, 14, 82);
    doc.text(MOCK_ORDER.address.country, 14, 87);
    doc.text(`Phone: ${MOCK_ORDER.customer.phone}`, 14, 92);
    
    // Items Table
    const tableColumn = ["Item", "Variant", "Qty", "Price", "Amount"];
    const tableRows = MOCK_ORDER.items.map(item => [
      item.name,
      item.variant,
      item.qty.toString(),
      `${MOCK_ORDER.payment.currency} ${item.price}`,
      `${MOCK_ORDER.payment.currency} ${(item.qty * item.price)}`
    ]);

    doc.autoTable({
      startY: 105,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [107, 30, 46] }
    });

    // Totals
    const finalY = (doc as any).lastAutoTable.finalY || 150;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Subtotal: ${MOCK_ORDER.payment.currency} ${MOCK_ORDER.financials.subtotal}`, 140, finalY + 10);
    doc.text(`GST (5%): ${MOCK_ORDER.payment.currency} ${MOCK_ORDER.financials.gst}`, 140, finalY + 16);
    doc.text(`Shipping: ${MOCK_ORDER.payment.currency} ${MOCK_ORDER.financials.shipping}`, 140, finalY + 22);
    doc.setFontSize(12);
    doc.text(`Total: ${MOCK_ORDER.payment.currency} ${MOCK_ORDER.financials.total}`, 140, finalY + 30);
    
    // Footer Terms
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150);
    doc.text('Terms & Conditions:', 14, finalY + 50);
    doc.text('- Handloom products are non-returnable after 48 hours of delivery.', 14, finalY + 55);
    doc.text('- This is a computer-generated invoice and does not require a signature.', 14, finalY + 60);

    doc.save(`Invoice_${MOCK_ORDER.id}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Link to="/admin/orders" className="text-charcoal/50 hover:text-burgundy">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-serif text-2xl font-bold text-charcoal">Order {orderId || MOCK_ORDER.id}</h1>
        <span className={`ml-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${getStatusColor(MOCK_ORDER.status)}`}>
          {MOCK_ORDER.status}
        </span>
      </div>

      <div className="flex justify-between items-center bg-white border border-charcoal/10 p-4 rounded-sm shadow-sm">
        <div className="text-sm">
          <span className="text-charcoal/60 font-semibold mr-4">
            Date: {new Date(MOCK_ORDER.date).toLocaleDateString()}
          </span>
          <span className="text-charcoal/60 font-semibold">
            Time: {new Date(MOCK_ORDER.date).toLocaleTimeString()}
          </span>
        </div>
        <button 
          onClick={generateInvoice}
          className="flex items-center gap-2 bg-charcoal text-white px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-burgundy transition-colors"
        >
          <Printer className="w-4 h-4" /> Print Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-2 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Info */}
            <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal mb-4 border-b border-charcoal/10 pb-3">
                <User className="w-4 h-4 text-burgundy" /> Customer
              </h3>
              <div className="space-y-2 text-sm text-charcoal/80">
                <p className="font-bold text-charcoal">{MOCK_ORDER.customer.name}</p>
                <p>{MOCK_ORDER.customer.email}</p>
                <p>{MOCK_ORDER.customer.phone}</p>
                <p className="text-xs text-charcoal/50 mt-2">{MOCK_ORDER.customer.totalOrders} orders previously placed</p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal mb-4 border-b border-charcoal/10 pb-3">
                <MapPin className="w-4 h-4 text-burgundy" /> Shipping Address
              </h3>
              <div className="space-y-1 text-sm text-charcoal/80">
                <p className="font-bold text-charcoal">{MOCK_ORDER.customer.name}</p>
                <p>{MOCK_ORDER.address.line1}</p>
                {MOCK_ORDER.address.line2 && <p>{MOCK_ORDER.address.line2}</p>}
                <p>{MOCK_ORDER.address.city}, {MOCK_ORDER.address.state} {MOCK_ORDER.address.pincode}</p>
                <p>{MOCK_ORDER.address.country}</p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
             <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal mb-6">
                <Package className="w-5 h-5 text-burgundy" /> Order Items
             </h3>
             <div className="space-y-6">
               <div className="hidden sm:grid grid-cols-12 gap-4 text-[10px] font-bold uppercase tracking-widest text-charcoal/50 pb-2 border-b border-charcoal/10">
                 <div className="col-span-6">Product</div>
                 <div className="col-span-2 text-center">Unit Price</div>
                 <div className="col-span-2 text-center">Quantity</div>
                 <div className="col-span-2 text-right">Total</div>
               </div>
               
               {MOCK_ORDER.items.map(item => (
                 <div key={item.id} className="flex flex-col sm:grid sm:grid-cols-12 gap-4 sm:items-center py-4 border-b border-charcoal/5 last:border-0 last:pb-0">
                    <div className="col-span-6 flex gap-4">
                      <img src={item.image} alt={item.name} className="w-16 h-16 object-cover border border-charcoal/10" />
                      <div>
                        <p className="font-bold text-sm text-charcoal line-clamp-1">{item.name}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/50 mt-1">{item.variant}</p>
                      </div>
                    </div>
                    <div className="col-span-2 text-center text-sm font-medium text-charcoal hidden sm:block">
                      ₹{item.price.toLocaleString()}
                    </div>
                    <div className="col-span-2 text-center text-sm font-medium text-charcoal hidden sm:block">
                      x{item.qty}
                    </div>
                    <div className="col-span-2 sm:text-right text-sm font-bold text-charcoal flex justify-between sm:block">
                      <span className="sm:hidden font-medium text-charcoal/60">Total: </span>
                      ₹{(item.price * item.qty).toLocaleString()}
                    </div>
                 </div>
               ))}
             </div>
          </div>

          {/* Timeline */}
          <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
             <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-6">Order Timeline</h3>
             <div className="relative border-l border-charcoal/10 ml-3 space-y-8">
                {MOCK_ORDER.timeline.map((event, i) => (
                  <div key={i} className="pl-6 relative">
                    <div className="absolute w-3 h-3 bg-burgundy rounded-full -left-[6.5px] top-1"></div>
                    <p className="text-sm font-bold text-charcoal">{event.status}</p>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-charcoal/50 mt-1">
                      {new Date(event.time).toLocaleString()}
                    </p>
                    <p className="text-sm text-charcoal/70 mt-2">{event.note}</p>
                  </div>
                ))}
             </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
           
           {/* Status Update */}
           <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal mb-4">
                <RefreshCcw className="w-4 h-4 text-burgundy" /> Update Status
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/60 mb-2">Order Status</label>
                  <select 
                    value={currentStatus}
                    onChange={(e) => setCurrentStatus(e.target.value)}
                    className="w-full border border-charcoal/20 bg-charcoal/5 px-3 py-2 text-sm focus:outline-none focus:border-burgundy"
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {currentStatus === 'Shipped' && (
                  <div className="p-4 border border-charcoal/20 bg-charcoal/5 space-y-4 rounded-sm">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/60 mb-2">Courier Name <span className="text-red-500">*</span></label>
                      <select 
                        value={courier} onChange={(e) => setCourier(e.target.value)}
                        className="w-full border border-charcoal/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-burgundy"
                      >
                        <option value="">Select Courier</option>
                        {COURIER_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/60 mb-2">Tracking Number <span className="text-red-500">*</span></label>
                      <input 
                        type="text" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)}
                        className="w-full border border-charcoal/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-burgundy uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-charcoal/60 mb-2">Est. Delivery Date</label>
                      <input 
                        type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)}
                        className="w-full border border-charcoal/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-burgundy"
                      />
                    </div>
                  </div>
                )}

                <button 
                  onClick={handleStatusUpdate}
                  className="w-full bg-burgundy text-white py-3 text-xs font-bold uppercase tracking-widest hover:bg-charcoal transition-colors shadow-md shadow-burgundy/20"
                >
                  Update & Notify
                </button>
                <p className="text-[10px] text-center text-charcoal/50 italic">
                  This will auto-send an email and WhatsApp update to the customer.
                </p>
              </div>
           </div>

           {/* Payment Info */}
           <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-charcoal mb-4 border-b border-charcoal/10 pb-3">
                <CreditCard className="w-4 h-4 text-burgundy" /> Payment Information
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-charcoal/70">Status</span>
                  <span className="inline-flex items-center gap-1 font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-sm text-xs uppercase tracking-widest">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-charcoal/70">Method</span>
                  <span className="text-sm font-bold text-charcoal">{MOCK_ORDER.payment.method}</span>
                </div>
                <div className="flex justify-between">
                   <span className="text-sm text-charcoal/70">Transaction</span>
                   <span className="text-xs font-mono text-charcoal break-all text-right">{MOCK_ORDER.payment.transactionId}</span>
                </div>
              </div>
           </div>

           {/* Financials */}
           <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-4 border-b border-charcoal/10 pb-3">
                Order Summary
              </h3>
              <div className="space-y-3 text-sm pb-4 border-b border-charcoal/10">
                <div className="flex justify-between text-charcoal/70">
                  <span>Subtotal ({MOCK_ORDER.items.length} items)</span>
                  <span className="font-semibold text-charcoal">₹{MOCK_ORDER.financials.subtotal.toLocaleString()}</span>
                </div>
                {MOCK_ORDER.financials.discount > 0 && (
                  <div className="flex justify-between text-green-700 font-semibold">
                    <span>Discount</span>
                    <span>-₹{MOCK_ORDER.financials.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal/70">
                  <span>Shipping</span>
                  <span className="font-semibold text-charcoal">
                    {MOCK_ORDER.financials.shipping === 0 ? 'Free' : `₹${MOCK_ORDER.financials.shipping.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between text-charcoal/70">
                  <span>Tax (GST 5%)</span>
                  <span className="font-semibold text-charcoal">₹{MOCK_ORDER.financials.gst.toLocaleString()}</span>
                </div>
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className="font-bold uppercase tracking-widest text-charcoal text-xs">Final Total</span>
                <span className="font-bold text-xl text-charcoal">₹{MOCK_ORDER.financials.total.toLocaleString()}</span>
              </div>
           </div>

           {/* Notes */}
           <div className="bg-white border border-charcoal/10 rounded-sm shadow-sm p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-charcoal mb-4 border-b border-charcoal/10 pb-3">
                Notes
              </h3>
              {MOCK_ORDER.notes && (
                <div className="bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-800 mb-4 rounded-sm">
                  <p className="font-bold text-[10px] uppercase tracking-widest mb-1 opacity-70">Customer Note</p>
                  <p>{MOCK_ORDER.notes}</p>
                </div>
              )}
              <div className="space-y-3">
                <textarea 
                  value={newNote} onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add an internal note..."
                  className="w-full border border-charcoal/20 bg-charcoal/5 p-3 text-sm focus:outline-none focus:border-burgundy h-24 resize-none"
                ></textarea>
                <button className="bg-charcoal text-white px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-burgundy transition-colors self-end">
                  Add Note
                </button>
              </div>
           </div>

        </div>
      </div>
    </div>
  );
}
