import React, { useRef, useEffect, useCallback } from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { NativeHaptics } from '../services/nativeServices';

interface SwipeableRowProps {
  id: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
  children: React.ReactNode;
  editLabel?: string;
  deleteLabel?: string;
  confirmDeleteText?: string;
  className?: string;
  disabled?: boolean;
}

const ACTION_WIDTH = 86;
const SWIPE_THRESHOLD = 34;

// Single global active-row coordinator (replaces N window.addEventListener per row!)
let activeRowId: string | null = null;
let activeRowCloser: (() => void) | null = null;

function registerOpenRow(id: string, closer: () => void) {
  if (activeRowId && activeRowId !== id && activeRowCloser) {
    activeRowCloser();
  }
  activeRowId = id;
  activeRowCloser = closer;
}

function unregisterOpenRow(id: string) {
  if (activeRowId === id) {
    activeRowId = null;
    activeRowCloser = null;
  }
}

const SwipeableRowComponent: React.FC<SwipeableRowProps> = ({
  id,
  onEdit,
  onDelete,
  onClick,
  children,
  editLabel = 'تعديل',
  deleteLabel = 'حذف',
  className = '',
  disabled = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const editLayerRef = useRef<HTMLDivElement>(null);
  const deleteLayerRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef(0);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startOffsetRef = useRef(0);
  const startTimeRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const gestureLockRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const didSwipeRef = useRef(false);
  const lastDragEndRef = useRef(0);

  const applyTransform = useCallback((x: number, withTransition: boolean) => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transition = withTransition
      ? 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    card.style.transform = x === 0 ? 'translate3d(0px, 0px, 0px)' : `translate3d(${x}px, 0px, 0px)`;

    if (editLayerRef.current) {
      const ratio = x < 0 ? Math.min(1, Math.abs(x) / ACTION_WIDTH) : 0;
      editLayerRef.current.style.opacity = String(ratio);
      editLayerRef.current.style.pointerEvents = x <= -40 ? 'auto' : 'none';
    }
    if (deleteLayerRef.current) {
      const ratio = x > 0 ? Math.min(1, x / ACTION_WIDTH) : 0;
      deleteLayerRef.current.style.opacity = String(ratio);
      deleteLayerRef.current.style.pointerEvents = x >= 40 ? 'auto' : 'none';
    }
  }, []);

  const snapTo = useCallback((nextOffset: number) => {
    offsetRef.current = nextOffset;
    applyTransform(nextOffset, true);
    if (nextOffset !== 0) {
      registerOpenRow(id, () => {
        offsetRef.current = 0;
        applyTransform(0, true);
        unregisterOpenRow(id);
      });
    } else {
      unregisterOpenRow(id);
    }
  }, [id, applyTransform]);

  // Reset if row ID is recycled or unmounted
  useEffect(() => {
    offsetRef.current = 0;
    applyTransform(0, false);
    return () => {
      unregisterOpenRow(id);
    };
  }, [id, applyTransform]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Ignore non-primary mouse buttons
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // Close any other open row immediately on touch
    if (activeRowId && activeRowId !== id && activeRowCloser) {
      activeRowCloser();
    }

    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    startOffsetRef.current = offsetRef.current;
    startTimeRef.current = performance.now();
    gestureLockRef.current = 'none';
    didSwipeRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || pointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (gestureLockRef.current === 'vertical') return;

    if (gestureLockRef.current === 'none') {
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX < 7 && absY < 7) return;

      // Favor vertical scrolling unless horizontal intent is unmistakable
      if (absY > absX * 0.85) {
        gestureLockRef.current = 'vertical';
        return;
      }

      gestureLockRef.current = 'horizontal';
      didSwipeRef.current = true;
      try {
        cardRef.current?.setPointerCapture(e.pointerId);
      } catch {}
    }

    let nextX = startOffsetRef.current + dx;
    const minX = onEdit ? -ACTION_WIDTH - 14 : 0;
    const maxX = onDelete ? ACTION_WIDTH + 14 : 0;

    // Gentle elastic resistance at bounds
    if (nextX < -ACTION_WIDTH) {
      nextX = -ACTION_WIDTH + (nextX + ACTION_WIDTH) * 0.25;
    } else if (nextX > ACTION_WIDTH) {
      nextX = ACTION_WIDTH + (nextX - ACTION_WIDTH) * 0.25;
    }
    nextX = Math.max(minX, Math.min(maxX, nextX));

    offsetRef.current = nextX;
    applyTransform(nextX, false);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;

    if (gestureLockRef.current !== 'horizontal') {
      gestureLockRef.current = 'none';
      return;
    }

    try {
      cardRef.current?.releasePointerCapture(e.pointerId);
    } catch {}

    gestureLockRef.current = 'none';
    lastDragEndRef.current = performance.now();

    const currentX = offsetRef.current;
    const elapsed = Math.max(16, performance.now() - startTimeRef.current);
    const velocity = ((e.clientX - startXRef.current) / elapsed) * 1000;
    const prev = startOffsetRef.current;

    let target = 0;
    if (prev !== 0) {
      if (prev < 0 && (currentX > -35 || velocity > 220)) {
        target = 0;
      } else if (prev > 0 && (currentX < 35 || velocity < -220)) {
        target = 0;
      } else {
        target = prev;
      }
    } else {
      if (onEdit && (currentX < -SWIPE_THRESHOLD || velocity < -260)) {
        target = -ACTION_WIDTH;
      } else if (onDelete && (currentX > SWIPE_THRESHOLD || velocity > 260)) {
        target = ACTION_WIDTH;
      } else {
        target = 0;
      }
    }

    snapTo(target);
    if (target !== 0 && target !== prev) {
      NativeHaptics.impact('LIGHT').catch(() => {});
    }
  };

  const handleRowClick = () => {
    if (didSwipeRef.current || performance.now() - lastDragEndRef.current < 220) {
      didSwipeRef.current = false;
      return;
    }
    if (offsetRef.current !== 0) {
      snapTo(0);
    } else if (onClick) {
      onClick();
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    snapTo(0);
    NativeHaptics.selection().catch(() => {});
    onEdit?.();
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    snapTo(0);
    NativeHaptics.notification('WARNING').catch(() => {});
    onDelete?.();
  };

  return (
    <div
      ref={containerRef}
      id={`swipe-container-${id}`}
      className={`relative overflow-hidden select-none rounded-2xl sm:rounded-3xl bg-[#0A0D10] ${className}`}
      style={{ touchAction: 'pan-y', contain: 'layout paint' }}
    >
      {/* Right Action Layer (Edit) - Revealed when swiping left */}
      {onEdit && (
        <div
          ref={editLayerRef}
          className="absolute inset-y-0 right-0 w-[86px] flex items-center justify-center z-0 bg-gradient-to-l from-amber-500/25 via-[#1E1B15] to-[#0A0D10] border-s border-amber-500/35 rounded-e-2xl sm:rounded-e-3xl select-none"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <button
            type="button"
            onClick={handleEditClick}
            className="flex flex-col items-center justify-center gap-1.5 w-full h-full text-amber-300 active:scale-90 transition-transform cursor-pointer"
            title={editLabel}
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#F5DEAA] via-[#D9B978] to-[#997328] text-[#0A0D10] flex items-center justify-center shadow-md border border-amber-200/50">
              <Edit2 size={17} strokeWidth={2.5} />
            </div>
            <span className="text-[11px] font-black tracking-tight text-amber-300">
              {editLabel}
            </span>
          </button>
        </div>
      )}

      {/* Left Action Layer (Delete) - Revealed when swiping right */}
      {onDelete && (
        <div
          ref={deleteLayerRef}
          className="absolute inset-y-0 left-0 w-[86px] flex items-center justify-center z-0 bg-gradient-to-r from-rose-600/30 via-[#2A1217] to-[#0A0D10] border-e border-rose-500/35 rounded-s-2xl sm:rounded-s-3xl select-none"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <button
            type="button"
            onClick={handleDeleteClick}
            className="flex flex-col items-center justify-center gap-1.5 w-full h-full text-rose-400 active:scale-90 transition-transform cursor-pointer"
            title={deleteLabel}
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-rose-500 via-rose-600 to-red-700 text-white flex items-center justify-center shadow-md border border-rose-300/40">
              <Trash2 size={17} strokeWidth={2.5} />
            </div>
            <span className="text-[11px] font-black tracking-tight text-rose-300">
              {deleteLabel}
            </span>
          </button>
        </div>
      )}

      {/* Foreground Hardware-Accelerated Draggable Card */}
      <div
        ref={cardRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClick={handleRowClick}
        style={{ touchAction: 'pan-y', willChange: 'transform' }}
        className="relative z-10 w-full cursor-pointer bg-[#11161C] rounded-2xl sm:rounded-3xl"
      >
        {children}
      </div>
    </div>
  );
};

export const SwipeableRow = React.memo(SwipeableRowComponent);
