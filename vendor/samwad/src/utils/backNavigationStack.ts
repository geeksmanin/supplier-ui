import { useEffect, useRef } from 'react';

export type BackHandlerCallback = () => boolean | void;

interface StackEntry {
  id: string;
  handler: BackHandlerCallback;
  pushedHistory: boolean;
}

class BackNavigationStackManager {
  private stack: StackEntry[] = [];
  private isHandlingPopstate = false;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', this.handlePopstate);
    }
  }

  /**
   * Register a back navigation handler for an active overlay, modal, sheet, or drilldown.
   * Returns an unregister cleanup function.
   */
  public register(id: string, handler: BackHandlerCallback, pushHistory = true): () => void {
    if (typeof window === 'undefined') return () => {};

    let pushed = false;
    if (pushHistory && !this.isHandlingPopstate) {
      try {
        window.history.pushState({ samwadLayer: id, timestamp: Date.now() }, '');
        pushed = true;
      } catch (e) {
        // Ignored in restricted environments
      }
    }

    const entry: StackEntry = { id, handler, pushedHistory: pushed };
    this.stack.push(entry);

    return () => {
      this.unregister(id);
    };
  }

  public unregister(id: string): void {
    const idx = this.stack.findIndex((e) => e.id === id);
    if (idx === -1) return;

    const [removed] = this.stack.splice(idx, 1);
    // If this entry pushed history and was closed manually (not via popstate), pop the synthetic history state
    if (removed && removed.pushedHistory && !this.isHandlingPopstate && typeof window !== 'undefined') {
      try {
        if (window.history.state?.samwadLayer === id) {
          window.history.back();
        }
      } catch (e) {
        // Ignore
      }
    }
  }

  /**
   * Triggers the top-most back handler (LIFO).
   * Returns true if handled, false if the stack was empty.
   */
  public triggerBack(): boolean {
    if (this.stack.length === 0) return false;

    const top = this.stack.pop();
    if (!top) return false;

    if (top.pushedHistory && typeof window !== 'undefined') {
      try {
        if (window.history.state?.samwadLayer === top.id) {
          this.isHandlingPopstate = true;
          window.history.back();
          setTimeout(() => {
            this.isHandlingPopstate = false;
          }, 50);
        }
      } catch (e) {
        // Ignore
      }
    }

    try {
      top.handler();
    } catch (e) {
      console.warn('Error in back handler:', e);
    }
    return true;
  }

  public get depth(): number {
    return this.stack.length;
  }

  private handlePopstate = (event: PopStateEvent) => {
    if (this.isHandlingPopstate) return;

    if (this.stack.length > 0) {
      const top = this.stack.pop();
      if (top) {
        try {
          top.handler();
        } catch (e) {
          console.warn('Error executing popstate handler:', e);
        }
      }
    }
  };
}

export const backStack = new BackNavigationStackManager();

/**
 * React hook to register a back handler while a condition (e.g. isOpen) is true.
 */
export function useBackHandler(id: string, isOpen: boolean, onBack: BackHandlerCallback) {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!isOpen) return;

    const unregister = backStack.register(id, () => {
      onBackRef.current();
    });

    return () => {
      unregister();
    };
  }, [id, isOpen]);
}
