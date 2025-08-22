// src/components/BookCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../features/cart/cartSlice';
import { addWishlist, removeWishlist } from '../features/wishlist/wishlistSlice';
import { inr } from '../utils/format';

export default function BookCard({ book }) {
  const dispatch = useDispatch();
  const wished = useSelector(s => s.wishlist.ids.includes(book.id));

  const rating = Number(book?.averageRating || 0);
  const title = book?.title || '';
  const author = book?.author || '';

  const onWishlistToggle = (e) => {
    e.preventDefault(); // prevent navigating when clicking icon on the card
    wished ? dispatch(removeWishlist(book.id)) : dispatch(addWishlist(book.id));
  };

  const onAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart({ bookId: book.id, quantity: 1 }));
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 250, damping: 18 }}
      className="group rounded-2xl border bg-white shadow-[0_10px_30px_rgba(0,0,0,0.06)] overflow-hidden"
    >
      <Link to={`/books/${book.id}`} className="block">
        {/* Fixed aspect ratio using CSS aspect-ratio so every card is identical */}
        <div className="relative w-full bg-gray-100" style={{ aspectRatio: '2 / 3' }}>
          <img
            src={book.coverImageUrl}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover origin-center transition-transform duration-300
                       scale-[0.98] group-hover:scale-[1.02]" /* slight shrink by default */
            loading="lazy"
            onError={(e)=>{ e.currentTarget.src='https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&auto=format&fit=crop&w=800'; }}
          />

          {/* Top badges */}
          <div className="absolute top-2 left-2 flex items-center gap-2">
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-white/90 shadow">
              {inr(book.price)}
            </span>
            {rating > 0 && (
              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-black/70 text-white flex items-center gap-1">
                <StarRoundedIcon fontSize="inherit" className="!text-yellow-300" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            onClick={onWishlistToggle}
            title={wished ? 'Remove from Wishlist' : 'Add to Wishlist'}
            className="absolute top-2 right-2 rounded-full bg-white/90 hover:bg-white p-2 shadow transition"
          >
            {wished ? <FavoriteIcon className="text-red-500" /> : <FavoriteBorderIcon />}
          </button>

          {/* Hover dim overlay with quick action */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0
                          group-hover:opacity-100 transition-opacity" />
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={onAddToCart}
              className="rounded-full px-3 py-1.5 text-sm bg-white text-gray-900 shadow hover:shadow-md inline-flex items-center"
            >
              <ShoppingCartIcon fontSize="small" className="mr-1" /> Add
            </button>
          </div>
        </div>
      </Link>

      {/* Text block with fixed heights for consistency */}
      <div className="p-3">
        <Link to={`/books/${book.id}`}>
          <div
            className="font-semibold leading-snug text-gray-900"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '2.6em', // ~2 lines of body text height
            }}
            title={title}
          >
            {title}
          </div>
          <div className="text-xs text-gray-500 mt-1 truncate" title={author}>
            {author}
          </div>
        </Link>

        {/* Bottom row keeps layout tight and uniform */}
        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm font-semibold text-gray-800">{inr(book.price)}</div>
          <button
            className="btn !py-1 !px-3"
            onClick={onAddToCart}
          >
            <ShoppingCartIcon fontSize="small" className="mr-1" /> Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}
