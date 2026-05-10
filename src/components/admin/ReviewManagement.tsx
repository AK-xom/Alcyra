import React, { useState, useEffect } from 'react';
import { collectionGroup, query, orderBy, onSnapshot, deleteDoc, doc, collection } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Star, Trash2, ExternalLink, User, Package, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  imageUrl?: string;
  createdAt: any;
}

export function ReviewManagement() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // collectionGroup('reviews') will fetch all reviews from all product subcollections
    const q = query(collectionGroup(db, 'reviews'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({
        id: d.id,
        productId: d.ref.parent.parent?.id || '',
        ...d.data()
      })) as Review[];
      setReviews(data);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (productId: string, reviewId: string) => {
    if (!window.confirm("Permanently delete this review?")) return;
    try {
      await deleteDoc(doc(db, 'products', productId, 'reviews', reviewId));
    } catch (err) {
      console.error(err);
      alert("Error deleting review");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-white p-8 rounded-sm border border-gray">
        <div>
          <h2 className="text-2xl font-black text-[#15161D] uppercase tracking-tighter">Review Moderation</h2>
          <p className="text-[#8D99AE] text-[10px] font-bold uppercase tracking-[0.4em] mt-1">Total across platform: {reviews.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="text-center py-20 text-luxury-200 uppercase font-black tracking-widest text-[10px] animate-pulse">Scanning social feedback...</div>
        ) : reviews.length === 0 ? (
          <div className="bg-white p-20 text-center border border-dashed border-gray rounded-sm">
             <p className="text-luxury-400 uppercase font-black tracking-widest text-[10px]">No reviews archived yet.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="bg-white border border-gray rounded-sm p-8 shadow-sm hover:shadow-md transition-shadow group">
               <div className="flex flex-col md:flex-row justify-between gap-8">
                  <div className="flex-grow space-y-6">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#FBFBFC] rounded-full border border-gray flex items-center justify-center">
                           <User className="w-6 h-6 text-[#15161D]" />
                        </div>
                        <div>
                           <h3 className="text-sm font-bold text-[#15161D] uppercase">{review.userName}</h3>
                           <div className="flex items-center gap-3">
                              <div className="flex text-gold-500">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-gold-500' : ''}`} />
                                ))}
                              </div>
                              <span className="text-[10px] text-[#8D99AE] font-black uppercase tracking-widest">
                                {review.createdAt ? new Date(review.createdAt.toMillis()).toLocaleDateString() : 'Awaiting sync'}
                              </span>
                           </div>
                        </div>
                     </div>

                     <div className="bg-[#FBFBFC] p-6 rounded-sm border border-gray relative">
                        <MessageSquare className="absolute top-4 right-4 w-4 h-4 text-gray opacity-20" />
                        <p className="text-sm text-[#15161D] leading-relaxed italic">"{review.comment}"</p>
                        {review.imageUrl && (
                          <div className="mt-4 w-32 h-32 rounded-sm overflow-hidden border border-gray">
                             <img src={review.imageUrl} className="w-full h-full object-cover" alt="Verification" />
                          </div>
                        )}
                     </div>

                     <div className="flex flex-wrap gap-6 pt-4 border-t border-gray">
                        <div className="flex items-center gap-2 text-[#8D99AE]">
                           <Package className="w-4 h-4" />
                           <span className="text-[10px] uppercase font-black tracking-widest">Target:</span>
                           <Link to={`/products/${review.productId}`} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline flex items-center gap-1">
                              Product ID: {review.productId.slice(-8)} <ExternalLink className="w-3 h-3" />
                           </Link>
                        </div>
                     </div>
                  </div>

                  <div className="flex md:flex-col justify-end gap-3">
                     <button 
                      onClick={() => handleDelete(review.productId, review.id)}
                      className="flex items-center gap-2 bg-red-50 text-red-600 px-6 py-3 rounded-sm text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all border border-red-100"
                     >
                        <Trash2 className="w-4 h-4" />
                        Purge Review
                     </button>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
