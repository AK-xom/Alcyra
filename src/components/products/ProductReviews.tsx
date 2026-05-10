import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Star, Camera, Send, User as UserIcon } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAuthStore } from '../../store/useAuthStore';
import { OperationType, handleFirestoreError } from '../../lib/firestore-errors';
import { uploadImage, getOptimizedUrl } from '../../lib/cloudinary';

interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  imageUrl?: string;
  createdAt: any;
}

interface ProductReviewsProps {
  productId: string;
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const { user, role } = useAuthStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'products', productId, 'reviews'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      setReviews(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching reviews:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [productId]);

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      const { deleteDoc, doc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'products', productId, 'reviews', reviewId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete review");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert("Please login to write a review");
    if (!comment.trim()) return alert("Please write a comment");

    setSubmitting(true);
    try {
      let imageUrl = '';
      let imagePublicId = '';
      if (imageFile) {
        const result = await uploadImage(imageFile);
        imageUrl = result.secure_url;
        imagePublicId = result.public_id;
      }

      await addDoc(collection(db, 'products', productId, 'reviews'), {
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'Anonymous',
        rating,
        comment,
        imageUrl,
        imagePublicId,
        createdAt: serverTimestamp()
      });

      setComment('');
      setRating(5);
      setImageFile(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${productId}/reviews`);
    } finally {
      setSubmitting(false);
    }
  };

  // Logic: Start with 100% (5.0). Average in new reviews.
  const baseRating = 5.0;
  const baseWeight = 2; // Assume 2 virtual 5-star reviews to start at 100%
  const totalSum = reviews.reduce((acc, curr) => acc + curr.rating, 0) + (baseRating * baseWeight);
  const averageRating = totalSum / (reviews.length + baseWeight);
  const ratingPercentage = (averageRating / 5) * 100;

  // Seller Rating: Start at 98%. Adjust slightly with poor reviews if any.
  const lowRatings = reviews.filter(r => r.rating <= 2).length;
  const sellerRatingValue = Math.max(85, 98 - (lowRatings * 2));

  return (
    <div className="mt-20 border-t border-luxury-200 pt-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
        <div>
          <h2 className="text-3xl font-bold text-luxury-950 mb-2">Customer Reviews</h2>
          <div className="flex items-center gap-4">
            <div className="flex text-gold-500">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= Math.round(averageRating) ? 'fill-gold-500' : ''}`} />
              ))}
            </div>
            <span className="text-luxury-500 text-sm tracking-widest uppercase">
              {ratingPercentage.toFixed(0)}% Approval Rate ({reviews.length} Reviews)
            </span>
          </div>
        </div>
        
        <div className="bg-luxury-50 border border-luxury-100 p-4 rounded-sm">
          <p className="text-[10px] text-gold-600 uppercase tracking-[0.2em] font-bold mb-1">Seller Rating</p>
          <p className="text-luxury-900 text-sm font-medium">{sellerRatingValue}% Positive Seller Reviews</p>
        </div>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="bg-white border border-luxury-100 p-8 mb-12 shadow-sm rounded-2xl">
          <h3 className="text-sm uppercase tracking-widest text-luxury-900 font-bold mb-6">Write a Review</h3>
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="text-[10px] uppercase tracking-widest text-luxury-400 font-bold">Rating</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="text-gold-500 hover:scale-110 transition-transform"
                  >
                    <Star className={`w-6 h-6 ${s <= rating ? 'fill-gold-500' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-luxury-400 text-[10px] uppercase tracking-widest mb-2 font-bold">Your Experience</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full bg-white border border-luxury-200 text-luxury-950 p-4 outline-none focus:border-gold-500 h-32 text-sm resize-none rounded-xl"
                placeholder="Share your thoughts about this product..."
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="review-image"
                />
                <label
                  htmlFor="review-image"
                  className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-luxury-600 hover:text-gold-400 cursor-pointer transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  {imageFile ? imageFile.name : 'Add Photo'}
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="bg-black text-white px-10 py-3 uppercase tracking-widest text-[10px] font-bold hover:bg-gold-400 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {submitting ? 'Posting...' : <><Send className="w-3 h-3" /> Post Review</>}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-luxury-50 border border-luxury-100 p-8 mb-12 text-center rounded-2xl">
          <p className="text-sm text-luxury-500 uppercase tracking-widest font-bold">Please login to write a review</p>
          <Link to="/login" className="inline-block mt-4 text-xs font-black text-primary underline underline-offset-4 uppercase tracking-[0.2em] hover:text-black transition-colors">Login Now</Link>
        </div>
      )}

      <div className="space-y-8">
        {loading ? (
          <div className="animate-pulse space-y-8">
            {[1, 2].map(i => (
              <div key={i} className="h-32 bg-luxury-900 border border-luxury-800" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-luxury-800 text-luxury-600 text-sm uppercase tracking-widest">
            No reviews yet. Be the first to share your experience.
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="group border-b border-luxury-800 pb-8 last:border-0">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-luxury-900 rounded-full flex items-center justify-center border border-luxury-800">
                    <UserIcon className="w-5 h-5 text-luxury-600" />
                  </div>
                  <div>
                    <h4 className="text-luxury-100 text-xs font-bold uppercase tracking-widest">
                      {review.userName}
                    </h4>
                    <p className="text-[10px] text-luxury-600 mt-1">
                      {review.createdAt ? new Date(review.createdAt.toMillis()).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'long', day: 'numeric' 
                      }) : 'Just now'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-gold-400 text-gold-400' : 'text-luxury-800'}`} />
                    ))}
                  </div>
                  {role === 'admin' && (
                    <button 
                      onClick={() => handleDeleteReview(review.id)}
                      className="text-[8px] font-black uppercase text-red-500 hover:bg-red-500 hover:text-white px-2 py-1 rounded-sm border border-red-500/30 transition-all"
                    >
                      Delete Review
                    </button>
                  )}
                </div>
              </div>
              
              <div className="pl-13">
                <p className="text-luxury-800 text-sm leading-relaxed mb-4 italic">
                   "{review.comment}"
                </p>
                {review.imageUrl && (
                  <div className="w-32 h-32 bg-white border border-luxury-200 overflow-hidden group-hover:border-gold-500 transition-colors rounded-xl">
                    <img 
                      src={getOptimizedUrl(review.imageUrl, { width: 400, height: 400 })} 
                      alt="Review" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
