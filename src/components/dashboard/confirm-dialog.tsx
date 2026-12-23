"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

interface ConfirmOptions {
  confirmLabel?: string;
  danger?: boolean;
}

type ConfirmFn = (message: string, options?: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn>(() => Promise.resolve(false));

/** Returns an async confirm() that shows a branded modal instead of window.confirm. */
export function useConfirm(): ConfirmFn {
  return useContext(ConfirmContext);
}

interface ConfirmState {
  message: string;
  confirmLabel: string;
  danger: boolean;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmState | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((message, options) => {
    setState({
      message,
      confirmLabel: options?.confirmLabel ?? "Confirm",
      danger: options?.danger ?? false,
    });
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  function settle(value: boolean) {
    resolverRef.current?.(value);
    resolverRef.current = null;
    setState(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state ? (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/50 p-4 sm:items-center"
          role="alertdialog"
          aria-modal="true"
          aria-label="Please confirm"
        >
          <div className="w-full max-w-md rounded-3xl bg-paper p-6 text-ink shadow-2xl">
            <p className="text-sm leading-relaxed">{state.message}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => settle(false)}
                className="rounded-full border border-ink/25 px-5 py-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors hover:border-bronze"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => settle(true)}
                className={`rounded-full px-5 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-paper uppercase transition-colors ${
                  state.danger ? "bg-red-700 hover:bg-red-800" : "bg-ink hover:bg-pine"
                }`}
              >
                {state.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}
