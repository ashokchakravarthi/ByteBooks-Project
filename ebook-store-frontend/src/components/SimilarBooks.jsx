import React, { useRef } from 'react';
import BookCard from './BookCard';
import { motion } from 'framer-motion';

export default function SimilarBooks({ title, books=[] }){
  const wrapRef = useRef(null);
  if(!books.length) return null;

  return (
    <section className="mt-10">
      <div className="flex items-end justify-between mb-3">
        <h3 className="text-lg font-bold">{title}</h3>
        <div className="text-xs text-gray-500">Swipe to explore</div>
      </div>

      <div className="relative">
        {/* edge fade */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent" />

        <motion.div
          ref={wrapRef}
          initial={{opacity:0, y:8}}
          animate={{opacity:1, y:0}}
          transition={{duration:0.25}}
          className="flex gap-4 overflow-x-auto pb-2 scroll-smooth hide-scrollbar"
        >
          {books.map(b=>(
            <div key={b.id} className="snap-start w-[160px] sm:w-[190px] md:w-[220px] shrink-0">
              <BookCard book={b}/>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
