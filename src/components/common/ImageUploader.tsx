import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { uploadImage, getOptimizedUrl } from '../../lib/cloudinary';

interface ImageData {
  url: string;
  publicId: string;
}

interface ImageUploaderProps {
  onImagesChange: (images: ImageData[]) => void;
  initialImages?: ImageData[];
  maxImages?: number;
  label?: string;
  multiple?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImagesChange,
  initialImages = [],
  maxImages = 10,
  label = "Upload Images",
  multiple = true
}) => {
  const [images, setImages] = useState<ImageData[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    // Filter for images only
    const validFiles = fileList.filter(file => file.type.startsWith('image/'));
    if (validFiles.length === 0) {
      alert("Please upload image files only.");
      return;
    }

    // Check max images
    if (images.length + validFiles.length > maxImages) {
      alert(`You can only upload up to ${maxImages} images.`);
      return;
    }

    setUploading(true);
    const newImages = [...images];

    try {
      for (const file of validFiles) {
        setProgress(0);
        const result = await uploadImage(file, (p) => setProgress(p));
        newImages.push({
          url: result.secure_url,
          publicId: result.public_id
        });
        
        // Update local state and parent after each success for responsiveness
        const updated = [...newImages];
        setImages(updated);
        onImagesChange(updated);
      }
    } catch (error: any) {
      alert(error.message || "Failed to upload one or more images.");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [images, maxImages, onImagesChange]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const removeImage = (publicId: string) => {
    const filtered = images.filter(img => img.publicId !== publicId);
    setImages(filtered);
    onImagesChange(filtered);
  };

  // Reorder functionality (simple move up/down for now)
  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= images.length) return;

    const newImages = [...images];
    const item = newImages[index];
    newImages.splice(index, 1);
    newImages.splice(newIndex, 0, item);
    
    setImages(newImages);
    onImagesChange(newImages);
  };

  return (
    <div className="space-y-4">
      {label && <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-luxury-400 mb-2">{label}</label>}
      
      <div 
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer
          ${isDragging ? 'border-gold-500 bg-gold-50/50' : 'border-luxury-100 hover:border-gold-300'}
          ${uploading ? 'pointer-events-none opacity-50' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          className="hidden" 
          ref={fileInputRef} 
          multiple={multiple}
          accept="image/*"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        
        <div className="w-12 h-12 rounded-full bg-luxury-50 flex items-center justify-center text-luxury-300">
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Upload className="w-6 h-6" />
          )}
        </div>
        
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-luxury-950">
            {uploading ? `Uploading Assets... ${progress}%` : "Deploy Media Assets"}
          </p>
          <p className="text-[10px] text-luxury-400 uppercase tracking-widest mt-1">
            Drag & Drop or Click to Seek
          </p>
        </div>

        {uploading && (
          <div className="absolute bottom-0 left-0 h-1 bg-gold-500 transition-all duration-300" style={{ width: `${progress}%` }} />
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <AnimatePresence>
          {images.map((img, index) => (
            <motion.div
              key={img.publicId}
              layout
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative aspect-square group rounded-lg overflow-hidden bg-luxury-50 border border-luxury-100"
            >
              <img 
                src={getOptimizedUrl(img.url, { width: 300, height: 300 })} 
                alt={`Uploaded ${index}`} 
                className="w-full h-full object-cover"
              />
              
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); removeImage(img.publicId); }}
                  className="bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-transform"
                >
                  <X className="w-4 h-4" />
                </button>
                
                {multiple && (
                  <>
                    <button 
                      disabled={index === 0}
                      onClick={(e) => { e.stopPropagation(); moveImage(index, 'up'); }}
                      className="bg-white/20 text-white p-2 rounded-full hover:bg-white/40 disabled:opacity-30"
                    >
                      <Loader2 className="w-4 h-4 -rotate-90" />
                    </button>
                    <button 
                      disabled={index === images.length - 1}
                      onClick={(e) => { e.stopPropagation(); moveImage(index, 'down'); }}
                      className="bg-white/20 text-white p-2 rounded-full hover:bg-white/40 disabled:opacity-30"
                    >
                      <Loader2 className="w-4 h-4 rotate-90" />
                    </button>
                  </>
                )}
              </div>

              {index === 0 && multiple && (
                <div className="absolute top-2 left-2 bg-gold-500 text-black text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">
                  Primary
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
