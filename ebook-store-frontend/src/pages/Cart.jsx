// src/pages/Cart.jsx
import React, { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../features/cart/cartSlice';
import { inr } from '../utils/format';
import { api } from '../api/client';
import { useNavigate } from 'react-router-dom';

// MUI
import {
  Button,
  IconButton,
  Divider,
  Tooltip,
  Chip,
  Paper,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import LocalLibraryOutlinedIcon from '@mui/icons-material/LocalLibraryOutlined';
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined';
import ShoppingCartCheckoutOutlinedIcon from '@mui/icons-material/ShoppingCartCheckoutOutlined';

// Animation
import { motion, AnimatePresence } from 'framer-motion';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector((s) => s.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const itemsCount = useMemo(
    () => cart.items.reduce((n, it) => n + (it.quantity || 0), 0),
    [cart.items]
  );

  const changeQty = (bookId, next) => {
    const q = Math.max(0, Math.min(99, next | 0));
    dispatch(updateCartItem({ bookId, quantity: q }));
  };

  const payViaLink = async () => {
    if (cart.items.length === 0) return;
    const bookIds = cart.items.map((i) => i.bookId);
    const { data } = await api.post('/api/checkout/create-link', { bookIds });
    window.location.href = data.shortUrl; // Razorpay hosted page
  };

  /* ========== EMPTY STATE ========== */
  if (cart.items.length === 0) {
    return (
      <div className="max-w-[1100px] mx-auto p-4 md:p-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white mb-5">
          <div className="absolute -top-16 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="px-6 py-10 md:px-10">
            <div className="inline-flex items-center gap-3 bg-white/15 border border-white/30 rounded-2xl px-3 py-1.5 mb-3">
              <LocalLibraryOutlinedIcon fontSize="small" />
              <span className="text-sm">Instant access after purchase</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Your cart is empty
            </h1>
            <p className="text-white/90 mt-1">
              Discover your next favorite read from our collection.
            </p>
            <Button
              variant="contained"
              className="!mt-5 !rounded-2xl !bg-white !text-gray-900 hover:!bg-white"
              onClick={() => navigate('/')}
              startIcon={<ShoppingCartCheckoutOutlinedIcon />}
            >
              Browse books
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border bg-white/90 p-8 text-center shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
          <div className="text-gray-600">
            When you add a book to the cart, it will appear here.
          </div>
        </div>
      </div>
    );
  }

  /* ========== CART PAGE ========== */
  return (
    <div className="max-w-[1100px] mx-auto p-4 md:p-6">
      {/* Gradient header with live totals */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white mb-6">
        <div className="absolute -top-16 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="px-6 py-6 md:px-10 md:py-8 flex items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Your Cart
            </h1>
            <div className="mt-1 text-white/90 text-sm">
              {itemsCount} item{itemsCount === 1 ? '' : 's'} •{' '}
              <span className="font-semibold">Instant access after payment</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/80">Subtotal</div>
            <div className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {inr(cart.subtotal)}
            </div>
            <Tooltip title="Remove all items">
              <Button
                variant="text"
                color="inherit"
                className="!mt-2 !rounded-xl !text-white/90 hover:!bg-white/15"
                onClick={() => dispatch(clearCart())}
                startIcon={<CleaningServicesOutlinedIcon />}
              >
                Clear cart
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Items */}
        <div className="md:col-span-2 space-y-3">
          <AnimatePresence initial={false}>
            {cart.items.map((it) => (
              <motion.div
                key={it.bookId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <Paper
                  elevation={0}
                  className="border rounded-2xl p-3 md:p-4 flex gap-3 md:gap-4 items-center hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)] transition-shadow"
                >
                  {/* Cover (fixed size & ratio) */}
                  <div className="w-20 h-28 md:w-24 md:h-32 overflow-hidden rounded-xl ring-1 ring-black/5 bg-gray-100 shrink-0">
                    <img
                      src={it.coverImageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-semibold truncate cursor-pointer hover:underline"
                      title={it.title}
                      onClick={() => navigate(`/book/${it.bookId}`)}
                    >
                      {it.title}
                    </div>
                    {it.author && (
                      <div className="text-sm text-gray-600 truncate">
                        {it.author}
                      </div>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Chip
                        size="small"
                        color="default"
                        variant="outlined"
                        label="eBook"
                        icon={<LocalLibraryOutlinedIcon fontSize="small" />}
                      />
                      <div className="text-sm text-gray-500">
                        Unit: {inr(it.unitPrice)}
                      </div>
                    </div>
                  </div>

                  {/* Quantity stepper (compact pill) */}
                  <div className="flex items-center gap-1 bg-gray-100/80 rounded-xl px-1.5 py-1">
                    <IconButton
                      size="small"
                      onClick={() => changeQty(it.bookId, it.quantity - 1)}
                    >
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <div className="w-9 text-center font-medium tabular-nums">
                      {it.quantity}
                    </div>
                    <IconButton
                      size="small"
                      onClick={() => changeQty(it.bookId, it.quantity + 1)}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </div>

                  {/* Line total */}
                  <div className="w-24 text-right font-semibold tabular-nums">
                    {inr(it.lineTotal)}
                  </div>

                  {/* Remove */}
                  <Tooltip title="Remove from cart">
                    <IconButton
                      onClick={() => dispatch(removeFromCart(it.bookId))}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Tooltip>
                </Paper>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="md:col-span-1">
          <div className="sticky top-24">
            <div className="rounded-3xl border bg-white/90 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <div className="text-gray-600">Items</div>
                <div className="font-medium">{itemsCount}</div>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <div className="text-gray-600">Subtotal</div>
                <div className="font-semibold tabular-nums">
                  {inr(cart.subtotal)}
                </div>
              </div>

              <Divider className="!my-3" />

              <div className="flex items-center justify-between">
                <div className="text-gray-800 font-bold">Total</div>
                <div className="text-lg font-extrabold tabular-nums">
                  {inr(cart.subtotal)}
                </div>
              </div>

              <Button
                fullWidth
                variant="contained"
                size="large"
                className="!mt-4 !rounded-2xl !bg-gradient-to-r !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700"
                onClick={payViaLink}
                startIcon={<CreditCardOutlinedIcon />}
              >
                Pay securely
              </Button>

              {/* trust badges */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-gray-600">
                <div className="flex items-center gap-1">
                  <LockOutlinedIcon fontSize="small" />
                  Secure
                </div>
                <div className="flex items-center gap-1">
                  <CreditCardOutlinedIcon fontSize="small" />
                  Razorpay
                </div>
                <div className="flex items-center gap-1">
                  <LocalLibraryOutlinedIcon fontSize="small" />
                  Instant access
                </div>
              </div>
            </div>

            {/* Note / Info */}
            <div className="mt-3 text-xs text-gray-500 text-center">
              You’ll find purchased books in{' '}
              <button
                className="text-indigo-600 underline"
                onClick={() => navigate('/library')}
              >
                My Library
              </button>{' '}
              immediately after payment.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
