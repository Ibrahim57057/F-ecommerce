/* Icon set backed by lucide-react. Each icon accepts { size = 20, className }.
   Feature + social glyphs remain custom (brand fills / bespoke gold artwork). */

import {
  Search, User, Heart, ShoppingCart, Star, X, Plus, Minus, Trash2,
  ArrowRight, ChevronRight, Share2, Columns2, Check, SquareMinus,
  SlidersHorizontal, LayoutGrid, List, ArrowUpDown, Home, Tag, Calendar,
  ArrowDown,
} from 'lucide-react';

const wrap = (LucideIcon, { filled } = {}) =>
  function Icon({ size = 20, className = '' }) {
    return (
      <LucideIcon
        size={size}
        className={className}
        strokeWidth={1.6}
        fill={filled ? 'currentColor' : 'none'}
      />
    );
  };

export const IconSearch = wrap(Search);
export const IconUser = wrap(User);
export const IconHeart = ({ size = 20, className = '', filled = false }) => (
  <Heart size={size} className={className} strokeWidth={1.6} fill={filled ? 'currentColor' : 'none'} />
);
export const IconCart = wrap(ShoppingCart);
export const IconStar = ({ size = 20, className = '', filled = true }) => (
  <Star size={size} className={className} strokeWidth={1.4} fill={filled ? 'currentColor' : 'none'} />
);
export const IconClose = wrap(X);
export const IconPlus = wrap(Plus);
export const IconMinus = wrap(Minus);
export const IconTrash = wrap(Trash2);
export const IconArrowRight = wrap(ArrowRight);
export const IconChevronRight = wrap(ChevronRight);
export const IconShare = wrap(Share2);
export const IconCompare = wrap(Columns2);
export const IconCheck = wrap(Check);
export const IconMinusSquare = wrap(SquareMinus);
export const IconFilter = wrap(SlidersHorizontal);
export const IconGrid = wrap(LayoutGrid);
export const IconList = wrap(List);
export const IconSort = wrap(ArrowUpDown);
export const IconHome = wrap(Home);
export const IconTag = wrap(Tag);
export const IconCalendar = wrap(Calendar);
export const IconArrowDown = wrap(ArrowDown);

/* ------------------------- Feature icons ------------------------- */

export const IconTrophy = ({ size = 60, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" className={className} fill="none">
    <path d="M22 10h16v6a8 8 0 0 1-16 0v-6Z" fill="#B88E2F" />
    <path d="M22 12H10a12 12 0 0 0 12 12M38 12h12a12 12 0 0 1-12 12" stroke="#B88E2F" strokeWidth="3" fill="none" />
    <path d="M30 24v8m-8 12h16l-2-10h-12l-2 10Z" fill="#B88E2F" />
    <path d="M30 24v8" stroke="#B88E2F" strokeWidth="3" />
  </svg>
);

export const IconGuarantee = ({ size = 60, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" className={className} fill="none">
    <path d="M30 4 8 14v16c0 14 9 24 22 26 13-2 22-12 22-26V14L30 4Z" fill="#B88E2F" />
    <path d="m20 30 7 7 13-14" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconShipping = ({ size = 60, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" className={className} fill="none">
    <path d="M6 22h28v20H6z" fill="#B88E2F" />
    <path d="M34 30h12l8 8v4H34V30Z" fill="#B88E2F" opacity=".75" />
    <circle cx="16" cy="44" r="5" fill="#B88E2F" />
    <circle cx="44" cy="44" r="5" fill="#B88E2F" />
  </svg>
);

export const IconSupport = ({ size = 60, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" className={className} fill="none">
    <path d="M14 22a16 16 0 0 1 32 0v14a16 16 0 0 1-32 0V22Z" fill="#B88E2F" />
    <path d="M14 28H8v10h6M46 28h6v10h-6" stroke="#B88E2F" strokeWidth="4" fill="none" />
    <path d="M30 18v14" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

/* --------------------------- Socials ----------------------------- */

const social = (size, children) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    {children}
  </svg>
);

export const IconFacebook = ({ size = 24 }) =>
  social(size, <path d="M14 9h3l-.5 3H14v10h-3.5V12H8V9h2.5V7.2C10.5 4.8 12 3.5 14.3 3.5c1 0 2 .1 2.2.1v2.6h-1.5c-1.1 0-1.3.5-1.3 1.3V9Z" />);

export const IconTwitter = ({ size = 24 }) =>
  social(size, <path d="M17.7 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.4 21H2.3l7.3-8.3L2 3h6.4l4.4 5.9L17.7 3Zm-1.1 16.1h1.7L7.7 4.8H5.9l10.7 14.3Z" />);

export const IconInstagram = ({ size = 24 }) =>
  social(size, <path d="M12 4.2c2.5 0 2.8 0 3.8.1 2.5.1 3.7 1.3 3.8 3.8.1 1 .1 1.3.1 3.9s0 2.9-.1 3.9c-.1 2.5-1.3 3.7-3.8 3.8-1 .1-1.3.1-3.8.1s-2.9 0-3.9-.1c-2.5-.1-3.7-1.3-3.8-3.8-.1-1-.1-1.3-.1-3.9s0-2.9.1-3.9C4.3 5.6 5.5 4.4 8.1 4.3c1-.1 1.3-.1 3.9-.1ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4Zm5.2-9.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />);

export const IconLinkedIn = ({ size = 24 }) =>
  social(size, <path d="M6.9 8.6H3.6V21h3.3V8.6ZM5.2 3a1.9 1.9 0 1 0 0 3.9 1.9 1.9 0 0 0 0-3.9ZM21 13.9c0-3.4-1.8-5-4.2-5-1.9 0-2.8 1.1-3.3 1.8V8.6h-3.3V21h3.3v-6.1c0-1.6.6-2.6 2-2.6 1.3 0 1.8.9 1.8 2.6V21H21v-7.1Z" />);

export const IconYouTube = ({ size = 24 }) =>
  social(size, <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8l5.2 3.2-5.2 3.2Z" />);
