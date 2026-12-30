import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export function Stepper({ count, name, onAdd, onRemove }: { count: number; name: string; onAdd: () => void; onRemove: () => void }) {
  const btn = "grid h-8 w-8 shrink-0 place-items-center";
  return (
    <div className="inline-flex items-center rounded-full border border-[color:var(--gold)]/60 text-[color:var(--chocolate-dark)]">
      {count > 0 && (
        <>
          <button type="button" className={btn} onClick={onRemove} aria-label={`Remove one ${name}`}>
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-5 text-center text-sm font-semibold" aria-live="polite">{count}</span>
        </>
      )}
      <button type="button" className={count > 0 ? btn : `${btn} w-14`} onClick={onAdd} aria-label={`Add ${name}`}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Compact menu tile: tap the photo or name to open the item, + to add. */
export function MenuCard({ id, image, name, price, onOpen, children }: {
  id: string; image: string; name: string; price: ReactNode; onOpen: () => void; children: ReactNode;
}) {
  return (
    <article id={id} className="flex flex-col rounded-2xl border border-border bg-card p-2">
      <button type="button" onClick={onOpen} className="flex flex-1 flex-col text-left">
        <img src={image} alt={name} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
        <span className="mt-2 block font-display text-base leading-tight md:text-2xl">{name}</span>
      </button>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
        <span className="text-sm font-semibold text-[color:var(--chocolate)]">{price}</span>
        {children}
      </div>
    </article>
  );
}

/** Floating "View Cart" bar, shown once something is in the cart. */
export function CartBar() {
  const { itemCount } = useCart();
  if (!itemCount) return null;
  return (
    <Link to="/cart" className="btn-primary fixed inset-x-4 bottom-20 z-40 mx-auto max-w-sm justify-center">
      View Cart · {itemCount} {itemCount === 1 ? "item" : "items"}
    </Link>
  );
}
