import React, { createContext, useContext, useState, useCallback } from "react";
import { Category } from "@/data/store-data";
import type { ProblemAttachment } from "@/components/service/ProblemMediaAttachments";

export interface ServiceRequestItem {
  service: Category;
}

export interface RequestDraft {
  description: string;
  attachments: ProblemAttachment[];
}

const emptyDraft: RequestDraft = { description: "", attachments: [] };

interface ServiceRequestContextType {
  items: ServiceRequestItem[];
  addService: (service: Category) => void;
  removeService: (serviceId: string) => void;
  clearRequest: () => void;
  hasService: (serviceId: string) => boolean;
  totalServices: number;
  draft: RequestDraft;
  setDraft: (draft: RequestDraft) => void;
  clearDraft: () => void;
  quickServiceOpen: boolean;
  setQuickServiceOpen: (open: boolean) => void;
}

const ServiceRequestContext = createContext<ServiceRequestContextType | undefined>(undefined);

/** @deprecated use ServiceRequestProvider — kept as CartProvider alias for minimal churn */
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ServiceRequestProvider>{children}</ServiceRequestProvider>
);

export const ServiceRequestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ServiceRequestItem[]>([]);
  const [draft, setDraftState] = useState<RequestDraft>(emptyDraft);
  const [quickServiceOpen, setQuickServiceOpen] = useState(false);

  const addService = useCallback((service: Category) => {
    setItems((prev) => {
      if (prev.some((i) => i.service.id === service.id)) return prev;
      return [...prev, { service }];
    });
  }, []);

  const removeService = useCallback((serviceId: string) => {
    setItems((prev) => prev.filter((i) => i.service.id !== serviceId));
  }, []);

  const clearRequest = useCallback(() => setItems([]), []);

  const hasService = useCallback(
    (serviceId: string) => items.some((i) => i.service.id === serviceId),
    [items]
  );

  const setDraft = useCallback((next: RequestDraft) => setDraftState(next), []);
  const clearDraft = useCallback(() => setDraftState(emptyDraft), []);

  return (
    <ServiceRequestContext.Provider
      value={{
        items,
        addService,
        removeService,
        clearRequest,
        hasService,
        totalServices: items.length,
        draft,
        setDraft,
        clearDraft,
        quickServiceOpen,
        setQuickServiceOpen,
      }}
    >
      {children}
    </ServiceRequestContext.Provider>
  );
};

export function useServiceRequest() {
  const ctx = useContext(ServiceRequestContext);
  if (!ctx) throw new Error("useServiceRequest must be used within ServiceRequestProvider");
  return ctx;
}

/** Legacy hook — maps to service request context */
export function useCart() {
  const { items, addService, removeService, clearRequest, totalServices } = useServiceRequest();
  return {
    items: items.map((i) => ({ product: i.service as any, quantity: 1 })),
    addItem: (product: any, _qty?: number) => addService(product as Category),
    removeItem: (id: string) => removeService(id),
    updateQuantity: (id: string, qty: number) => {
      if (qty <= 0) removeService(id);
    },
    clearCart: clearRequest,
    markCheckoutReached: () => {},
    markConverted: () => {},
    totalItems: totalServices,
    uniqueItems: totalServices,
    totalPrice: 0,
  };
}
