export const TOAST_VARIANTS = ['success', 'error', 'warning', 'info'] as const
export type ToastVariant = (typeof TOAST_VARIANTS)[number]

export interface ToastOptions {
    /** Additional description text below the message */
    description?: string
    /** Auto-dismiss duration in ms (default: 4000). Set 0 to disable */
    duration?: number
    /** Show close button (default: true) */
    dismissible?: boolean
}

export interface ToastData {
    id: string
    variant: ToastVariant
    message: string
    description?: string
    duration: number
    dismissible: boolean
    createdAt: number
    /** Set to true when exit animation starts; removed from DOM after animation */
    exiting?: boolean
}

// ---------------------------------------------------------------------------
// Module-level singleton store
// ---------------------------------------------------------------------------

let toasts: ToastData[] = []
const listeners = new Set<() => void>()

let idCounter = 0
function nextId(): string {
    return `toast-${++idCounter}-${Date.now()}`
}

let pendingEmit = false
function emitChange() {
    // Batch: multiple synchronous mutations (e.g. 10 addToast calls) produce
    // a single notification → single React re-render.
    if (!pendingEmit) {
        pendingEmit = true
        queueMicrotask(() => {
            pendingEmit = false
            listeners.forEach((l) => l())
        })
    }
}

// ---------------------------------------------------------------------------
// Public store API (consumed by <Toaster /> via useSyncExternalStore)
// ---------------------------------------------------------------------------

export function subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export function getSnapshot(): ToastData[] {
    return toasts
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const MAX_VISIBLE_TOASTS = 5

function addToast(
    variant: ToastVariant,
    message: string,
    options?: ToastOptions
): string {
    const id = nextId()
    const data: ToastData = {
        id,
        variant,
        message,
        description: options?.description,
        duration: options?.duration ?? 4000,
        dismissible: options?.dismissible ?? true,
        createdAt: Date.now(),
    }
    toasts = [...toasts, data]

    // Auto-dismiss oldest when over the visible limit
    const active = toasts.filter((t) => !t.exiting)
    if (active.length > MAX_VISIBLE_TOASTS) {
        const oldest = active[0]
        toasts = toasts.map((t) =>
            t.id === oldest.id ? { ...t, exiting: true } : t
        )
        setTimeout(() => removeToast(oldest.id), EXIT_ANIMATION_MS)
    }

    emitChange()
    return id
}

const EXIT_ANIMATION_MS = 350

/** Immediately remove toast from the store (no animation) */
function removeToast(id: string): void {
    toasts = toasts.filter((t) => t.id !== id)
    emitChange()
}

/** Start exit animation, then remove after animation completes */
function dismissToast(id: string): void {
    const target = toasts.find((t) => t.id === id)
    if (!target || target.exiting) return

    toasts = toasts.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    emitChange()

    setTimeout(() => removeToast(id), EXIT_ANIMATION_MS)
}

function dismissAll(): void {
    // Mark all as exiting first
    toasts = toasts.map((t) => ({ ...t, exiting: true }))
    emitChange()

    setTimeout(() => {
        toasts = []
        emitChange()
    }, EXIT_ANIMATION_MS)
}

// ---------------------------------------------------------------------------
// Imperative API — callable from anywhere (no React context needed)
// ---------------------------------------------------------------------------

export const toast = {
    success: (message: string, options?: ToastOptions) =>
        addToast('success', message, options),
    error: (message: string, options?: ToastOptions) =>
        addToast('error', message, options),
    warning: (message: string, options?: ToastOptions) =>
        addToast('warning', message, options),
    info: (message: string, options?: ToastOptions) =>
        addToast('info', message, options),
    dismiss: dismissToast,
    dismissAll,
}
