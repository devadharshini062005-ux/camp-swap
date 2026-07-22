import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { getCartRequest, addToCartRequest, updateCartItemRequest, removeFromCartRequest } from "../api/cart";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]); // normalized: [{ id, title, price, image, qty }]
  const [loading, setLoading] = useState(false);

  const normalize = (cart) =>
    (cart?.items || [])
      .filter((i) => i.listing) // guard against a listing that was deleted
      .map((i) => ({
        id: i.listing._id,
        title: i.listing.title,
        price: i.listing.price,
        image: i.listing.image,
        qty: i.qty,
      }));

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const cart = await getCartRequest();
      setItems(normalize(cart));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  async function addToCart(listing) {
    const cart = await addToCartRequest(listing.id ?? listing._id);
    setItems(normalize(cart));
  }

  async function updateQty(id, qty) {
    if (qty < 1) return;
    const cart = await updateCartItemRequest(id, qty);
    setItems(normalize(cart));
  }

  async function removeFromCart(id) {
    const cart = await removeFromCartRequest(id);
    setItems(normalize(cart));
  }

  function clearCartLocal() {
    // Called right after a successful checkout -- backend already emptied the cart.
    setItems([]);
  }

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQty, removeFromCart, clearCartLocal, refreshCart, total, loading }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside a CartProvider");
  return ctx;
}
