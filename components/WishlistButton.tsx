"use client";
// WishlistButton — saves or removes one game, in this browser only.
//
// 'use client' because it needs two things the server does not have: a click
// handler, and localStorage. The wishlist is per browser by design — there are no
// user accounts in this application, so there is nowhere else to keep it.
//
// While slugs is null the button is disabled. That is the first render, before
// the browser has read localStorage; see lib/useWishlist.ts for why it starts null.

import { useWishlist } from "../lib/useWishlist";

type WishlistButtonProps = {
  slug: string;
};

export default function WishlistButton({ slug }: WishlistButtonProps) {
  const { slugs, toggle } = useWishlist();
  const saved = slugs !== null && slugs.includes(slug);

  return (
    <button
      type="button"
      className="wishlist-button"
      disabled={slugs === null}
      onClick={() => toggle(slug)}
    >
      {saved ? "Remove from wishlist" : "Save to wishlist"}
    </button>
  );
}
