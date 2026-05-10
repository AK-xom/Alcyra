import React, { useState } from 'react';
import { 
  Search, Filter, Printer, ExternalLink, MessageCircle, 
  MoreHorizontal, CheckCircle2, XCircle, Truck, Package, 
  Clock, CreditCard, User, MapPin, Eye, X, Save, Edit3
} from 'lucide-react';
import { format } from 'date-fns';
import { db } from '../../lib/firebase';
import { doc, updateDoc, serverTimestamp, deleteDoc, writeBatch, increment } from 'firebase/firestore';
import { Order, OrderStatus } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

interface OrderManagementProps {
  orders: Order[];
}

export function OrderManagement({ orders }: OrderManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Edit fields
  const [editStatus, setEditStatus] = useState<OrderStatus>('pending');
  const [editPaymentStatus, setEditPaymentStatus] = useState('');
  const [editVerificationStatus, setEditVerificationStatus] = useState<'pending' | 'verified' | 'rejected'>('pending');
  const [editTrackingId, setEditTrackingId] = useState('');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [editExpectedDeliveryDate, setEditExpectedDeliveryDate] = useState('');
  const [editReturnPolicy, setEditReturnPolicy] = useState('');

  const handleOpenOrder = async (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.paymentStatus || '');
    setEditVerificationStatus(order.adminVerificationStatus || 'pending');
    setEditTrackingId(order.trackingId || '');
    setEditAdminNotes(order.adminNotes || '');
    setEditExpectedDeliveryDate(order.expectedDeliveryDate || '');
    setEditReturnPolicy(order.returnPolicy || '7 Days Easy Return');
    setIsEditing(false);

    if (!order.isSeenByAdmin) {
      try {
        await updateDoc(doc(db, 'orders', order.id), {
          isSeenByAdmin: true,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        console.error("Failed to mark order as seen", err);
      }
    }
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const isNewlyCancelled = 
        (editStatus === 'cancelled' && selectedOrder.status !== 'cancelled') || 
        (editVerificationStatus === 'rejected' && selectedOrder.adminVerificationStatus !== 'rejected');

      const batchOp = writeBatch(db);
      const orderRef = doc(db, 'orders', selectedOrder.id);
      
      batchOp.update(orderRef, {
        status: editStatus,
        paymentStatus: editPaymentStatus,
        adminVerificationStatus: editVerificationStatus,
        trackingId: editTrackingId,
        adminNotes: editAdminNotes,
        expectedDeliveryDate: editExpectedDeliveryDate,
        returnPolicy: editReturnPolicy,
        updatedAt: serverTimestamp()
      });

      // Restore stock when cancelled
      if (isNewlyCancelled && !(selectedOrder as any).restoredStock) {
        selectedOrder.items?.forEach((item: any) => {
          if (item.productId) {
            const productRef = doc(db, 'products', item.productId);
            batchOp.update(productRef, {
              stock: increment(item.quantity)
            });
          }
        });
        batchOp.update(orderRef, {
          restoredStock: true
        });
      }

      await batchOp.commit();
      
      setIsEditing(false);
      setSelectedOrder(prev => prev ? { 
        ...prev, 
        status: editStatus, 
        paymentStatus: editPaymentStatus, 
        adminVerificationStatus: editVerificationStatus,
        trackingId: editTrackingId, 
        adminNotes: editAdminNotes,
        expectedDeliveryDate: editExpectedDeliveryDate,
        returnPolicy: editReturnPolicy,
        restoredStock: isNewlyCancelled ? true : (prev as any).restoredStock
      } : null);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const statusColors: Record<OrderStatus, string> = {
    pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    awaiting_verification: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    confirmed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    packed: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    shipped: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    out_for_delivery: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
    delivered: 'bg-green-500/10 text-green-500 border-green-500/20',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
    refunded: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  };

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return;
    if (selectedOrder.adminVerificationStatus !== 'rejected' && selectedOrder.status !== 'cancelled') {
        alert("Wait, you can only delete orders that are explicitly rejected or cancelled.");
        return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete order #${selectedOrder.id}?`)) return;
    
    setUpdating(true);
    try {
        await deleteDoc(doc(db, 'orders', selectedOrder.id));
        setSelectedOrder(null);
    } catch(err: any) {
        alert(err.message);
    } finally {
        setUpdating(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    const search = searchTerm.toLowerCase();
    const matchesSearch = (o.id || '').toLowerCase().includes(search) || 
                          (o.customerName || '').toLowerCase().includes(search) ||
                          (o.customerEmail || '').toLowerCase().includes(search) ||
                          (o.customerPhone || '').toLowerCase().includes(search);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    // Unseen first
    if (!a.isSeenByAdmin && b.isSeenByAdmin) return -1;
    if (a.isSeenByAdmin && !b.isSeenByAdmin) return 1;
    // Then by date
    return (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0);
  });

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search Orders (ID, Client, WhatsApp)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-xs tracking-widest text-gray-900 outline-none focus:border-primary transition-colors"
          />
        </div>
        <select 
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl py-3 px-6 text-xs tracking-widest text-gray-900 outline-none focus:border-primary appearance-none min-w-[200px]"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending COD</option>
          <option value="awaiting_verification">Awaiting Proof</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-gray-500 font-black">Order Ref</th>
                <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-gray-500 font-black">Customer</th>
                <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-gray-500 font-black">Payment</th>
                <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-gray-500 font-black">Status</th>
                <th className="px-6 py-4 text-[9px] uppercase tracking-widest text-gray-500 font-black text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map(o => (
                <tr key={o.id} className={`hover:bg-gray-50 transition-colors group ${!o.isSeenByAdmin ? 'bg-primary/5' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-[11px] font-mono font-bold text-gray-900 uppercase tracking-tighter">#{o.id.slice(-8)}</p>
                        <p className="text-[9px] text-gray-500 uppercase mt-0.5">{format(o.createdAt?.toDate() || new Date(), 'MMM dd, HH:mm')}</p>
                      </div>
                      {!o.isSeenByAdmin && (
                        <span className="px-2 py-0.5 bg-primary text-white text-[8px] font-black uppercase tracking-widest rounded-sm animate-pulse">New</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-gray-900 uppercase tracking-tight">{o.customerName}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <MessageCircle className="w-3 h-3 text-primary" />
                      <span className="text-[10px] text-primary font-black tracking-widest">{o.customerPhone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <p className="text-xs font-black text-gray-900 uppercase">{o.paymentMethod}</p>
                     <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${o.paymentStatus?.includes('Paid') ? 'text-green-600' : 'text-gray-500'}`}>
                        {o.paymentStatus || 'Status Pending'}
                     </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusColors[o.status] || statusColors.pending}`}>
                      {o.status?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                     <button 
                      onClick={() => handleOpenOrder(o)}
                      className="p-2 bg-gray-100 border border-gray-200 rounded-lg hover:bg-primary hover:text-white transition-all"
                     >
                        <Eye className="w-4 h-4" />
                     </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredOrders.length === 0 && (
            <div className="p-20 text-center">
              <p className="text-gray-500 text-xs uppercase tracking-widest">No orders found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm" 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white border border-gray-200 rounded-[40px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
               {/* Modal Header */}
               <div className="p-8 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-black text-gray-900 uppercase tracking-widest">Order Details</h2>
                    <p className="text-[10px] font-mono text-primary font-bold uppercase mt-1">Ref: #{selectedOrder.id}</p>
                  </div>
                  <button onClick={() => setSelectedOrder(null)} className="p-3 hover:bg-gray-200 rounded-full transition-colors">
                    <X className="w-6 h-6 text-gray-500" />
                  </button>
               </div>

               {/* Modal Content */}
               <div className="p-8 overflow-y-auto flex-grow flex flex-col gap-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     
                     {/* Left Column: Customer & Items */}
                     <div className="space-y-8">
                        <section>
                           <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-6 flex items-center gap-2">
                              <User className="w-3.5 h-3.5" /> Customer Info
                           </h3>
                           <div className="bg-gray-50 p-6 rounded-3xl border border-gray-200 space-y-3">
                              <p className="text-sm font-bold text-gray-900 uppercase">{selectedOrder.customerName}</p>
                              <p className="text-xs text-gray-500">{selectedOrder.customerEmail}</p>
                              <div className="flex items-center gap-3 pt-2 text-primary">
                                 <MessageCircle className="w-4 h-4" />
                                 <p className="text-xs font-black tracking-widest">{selectedOrder.customerPhone}</p>
                                 <a 
                                  href={`https://wa.me/${selectedOrder.customerPhone.replace(/[^0-9]/g, '')}`} 
                                  target="_blank" 
                                  className="text-[10px] bg-primary/10 px-3 py-1 rounded-full uppercase font-black hover:bg-primary hover:text-white transition-all"
                                 >
                                   WhatsApp Chat
                                 </a>
                              </div>
                           </div>
                        </section>

                        <section>
                           <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-6 flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5" /> Delivery Address
                           </h3>
                           <div className="bg-gray-50 p-6 rounded-3xl border border-gray-200 text-xs text-gray-600 leading-relaxed uppercase">
                              <p>{selectedOrder.shippingAddress.address}</p>
                              <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.province}</p>
                              <p>{selectedOrder.shippingAddress.postalCode}</p>
                           </div>
                        </section>

                        <section>
                           <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-6 flex items-center gap-2">
                              <Package className="w-3.5 h-3.5" /> Order Items
                           </h3>
                           <div className="bg-gray-50 rounded-3xl border border-gray-200 overflow-hidden divide-y divide-gray-200">
                              {selectedOrder.items.map((item, idx) => (
                                <div key={idx} className="p-4 flex gap-4 items-center">
                                   <div className="w-12 h-12 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                                      <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                                   </div>
                                   <div className="flex-grow">
                                      <p className="text-[10px] font-bold text-gray-900 uppercase truncate">{item.name}</p>
                                      <p className="text-[9px] text-gray-500 mt-0.5">QTY: {item.quantity} × Rs. {item.price.toLocaleString()}</p>
                                   </div>
                                </div>
                              ))}
                           </div>
                        </section>
                     </div>

                     {/* Right Column: Status & Controls */}
                     <div className="space-y-8">
                        <section className="bg-gray-50 p-8 rounded-[40px] border border-gray-200 space-y-6">
                           <div className="flex justify-between items-center">
                              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Order Controls</h3>
                              <button 
                                onClick={() => setIsEditing(!isEditing)}
                                className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-primary transition-colors"
                              >
                                {isEditing ? 'Cancel Edit' : <><Edit3 className="w-3 h-3" /> Edit Fields</>}
                              </button>
                           </div>

                           <div className="space-y-5">
                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Process Status</label>
                                 <select 
                                  disabled={!isEditing}
                                  value={editStatus}
                                  onChange={e => setEditStatus(e.target.value as OrderStatus)}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-gray-900 outline-none focus:border-primary disabled:opacity-50"
                                 >
                                    <option value="pending">Pending COD</option>
                                    <option value="awaiting_verification">Awaiting Proof</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="packed">Packed</option>
                                    <option value="shipped">Shipped</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                 </select>
                              </div>

                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Payment Realization</label>
                                 <select 
                                  disabled={!isEditing}
                                  value={editPaymentStatus}
                                  onChange={e => setEditPaymentStatus(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-gray-900 outline-none focus:border-primary disabled:opacity-50"
                                 >
                                    <option value="Waiting for Screenshot">Waiting for Screenshot</option>
                                    <option value="Paid">Paid (Verified)</option>
                                    <option value="COD Pending">COD Pending</option>
                                    <option value="Unpaid">Unpaid / Rejected</option>
                                 </select>
                              </div>

                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Admin Verification Status</label>
                                 <select 
                                  disabled={!isEditing}
                                  value={editVerificationStatus}
                                  onChange={e => setEditVerificationStatus(e.target.value as 'pending' | 'verified' | 'rejected')}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-gray-900 outline-none focus:border-primary disabled:opacity-50"
                                 >
                                    <option value="pending">Verification Pending</option>
                                    <option value="verified">Verified (Screenshot Received)</option>
                                    <option value="rejected">Rejected / Invalid</option>
                                 </select>
                              </div>

                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Consignment Tracking</label>
                                 <input 
                                  disabled={!isEditing}
                                  value={editTrackingId}
                                  onChange={e => setEditTrackingId(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-gray-900 outline-none focus:border-primary disabled:opacity-50"
                                  placeholder="Tracking Number"
                                 />
                              </div>

                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Expected Delivery Date (Optional)</label>
                                 <input 
                                  type="date"
                                  disabled={!isEditing}
                                  value={editExpectedDeliveryDate}
                                  onChange={e => setEditExpectedDeliveryDate(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold tracking-widest text-gray-900 outline-none focus:border-primary disabled:opacity-50"
                                 />
                              </div>

                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Return Policy</label>
                                 <textarea 
                                  disabled={!isEditing}
                                  value={editReturnPolicy}
                                  onChange={e => setEditReturnPolicy(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold tracking-widest text-gray-900 outline-none focus:border-primary disabled:opacity-50 h-24 whitespace-pre-wrap"
                                  placeholder="7 Days Easy Return"
                                 />
                              </div>

                              <div>
                                 <label className="block text-[8px] text-gray-500 uppercase tracking-widest mb-2 font-black">Secret Registry Notes (Admin Only)</label>
                                 <textarea 
                                  disabled={!isEditing}
                                  value={editAdminNotes}
                                  onChange={e => setEditAdminNotes(e.target.value)}
                                  className="w-full bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-gray-900 outline-none focus:border-primary h-24 resize-none disabled:opacity-50"
                                  placeholder="Internal observations..."
                                 />
                              </div>
                           </div>

                           {isEditing && (
                             <button 
                              onClick={handleUpdateOrder}
                              disabled={updating}
                              className="w-full bg-primary text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gray-900 transition-all shadow-xl flex items-center justify-center gap-3 mb-3"
                             >
                                {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Order Protocol
                             </button>
                           )}
                           {(selectedOrder.adminVerificationStatus === 'rejected' || selectedOrder.status === 'cancelled') && (
                             <button
                              onClick={handleDeleteOrder}
                              disabled={updating}
                              className="w-full bg-red-50 text-red-600 border border-red-200 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-100 transition-all flex items-center justify-center gap-3"
                             >
                                {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete Order'}
                             </button>
                           )}
                        </section>

                        <div className="bg-primary p-8 rounded-[40px] text-white">
                           <div className="flex justify-between items-end">
                              <div>
                                 <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">Total Valuation</p>
                                 <p className="text-3xl font-bold tracking-tighter">Rs. {selectedOrder.totalAmount.toLocaleString()}</p>
                              </div>
                              <div className="text-right">
                                 <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-80">Method</p>
                                 <p className="text-xl font-bold uppercase">{selectedOrder.paymentMethod}</p>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Loader2 = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>
);
