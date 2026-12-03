import { Coffee, Flame, Utensils, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../types/pos';

interface ProductThumbnailProps {
  product: Pick<Product, 'name' | 'category' | 'image'>;
  className?: string;
}

export function ProductThumbnail({ product, className = '' }: ProductThumbnailProps) {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    return (
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  const lowerCat = product.category.toLowerCase();
  const lowerName = product.name.toLowerCase();

  let bgClass = 'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300';
  let Icon = UtensilsCrossed;

  if (lowerCat.includes('minum') || lowerName.includes('es ') || lowerName.includes('teh')) {
    bgClass = 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300';
    Icon = Coffee;
  } else if (lowerName.includes('sambal') || lowerName.includes('geprek') || lowerName.includes('pedas')) {
    bgClass = 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300';
    Icon = Flame;
  } else if (lowerCat.includes('tambahan') || lowerName.includes('nasi')) {
    bgClass = 'bg-stone-100 text-stone-700 dark:bg-slate-800 dark:text-slate-300';
    Icon = Utensils;
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-1.5 select-none ${bgClass} ${className}`}
      aria-label={product.name}
    >
      <Icon className="w-7 h-7 opacity-85" />
      <span className="text-[11px] font-medium px-2 text-center line-clamp-1 opacity-80">
        {product.category}
      </span>
    </div>
  );
}
