import React, { createContext, useContext, useState, useEffect } from "react";
import { User, CartItem, Beer } from "../types";
import { api } from "../api/client";

interface StoreContextType {
  user: User | null;
  token: string | null;
  loginUser: (token: string, user: User) => void;
  logoutUser: () => void;
  refreshUser: () => Promise<void>;
  cart: CartItem[];
  addToCart: (beer: Beer, volume_l: number) => void;
  removeFromCart: (beerId: number, volume_l: number) => void;
  updateQuantity: (beerId: number, volume_l: number, delta: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("khmel_token"),
  );
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("khmel_cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("khmel_cart", JSON.stringify(cart));
  }, [cart]);

  const refreshUser = async () => {
    if (!localStorage.getItem("khmel_token")) return;
    try {
      const res = await api.get<User>("/auth/me");
      setUser(res.data);
    } catch {
      logoutUser();
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const loginUser = (newToken: string, newUser: User) => {
    localStorage.setItem("khmel_token", newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logoutUser = () => {
    localStorage.removeItem("khmel_token");
    setToken(null);
    setUser(null);
  };

  const addToCart = (beer: Beer, volume_l: number) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.beer.id === beer.id && i.volume_l === volume_l,
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity += 1;
        return updated;
      }
      return [...prev, { beer, volume_l, quantity: 1 }];
    });
  };

  const removeFromCart = (beerId: number, volume_l: number) => {
    setCart((prev) =>
      prev.filter((i) => !(i.beer.id === beerId && i.volume_l === volume_l)),
    );
  };

  const updateQuantity = (beerId: number, volume_l: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.beer.id === beerId && item.volume_l === volume_l) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const clearCart = () => setCart([]);

  return (
    <StoreContext.Provider
      value={{
        user,
        token,
        loginUser,
        logoutUser,
        refreshUser,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isAuthOpen,
        setIsAuthOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx)
    throw new Error("useStore должен использоваться внутри StoreProvider");
  return ctx;
};
