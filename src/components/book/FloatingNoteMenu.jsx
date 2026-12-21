"use client";

import { motion, AnimatePresence } from "framer-motion";

export default function FloatingNoteMenu({
  target,
  onAddNote,
  onView,
  onEdit,
  onDelete,
}) {
  if (!target?.rect) return null;

  const top = Math.max(12, target.rect.top - 64);
  const left = target.rect.left + target.rect.width / 2;

  const handleAction = (callback) => (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (typeof callback === "function") {
      callback();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key={`${target.pageNumber}-${target.startOffset}-${target.endOffset}-${target.noteId || target.id || ""}`}
        initial={{ opacity: 0, scale: 0.9, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 6 }}
        transition={{
          type: "spring",
          stiffness: 420,
          damping: 26,
        }}
        className="floating-note-menu fixed z-[9999] bg-black/90 backdrop-blur text-white text-sm px-4 py-2 rounded-xl flex items-center gap-2 shadow-xl"
        style={{
          top,
          left,
          x: "-50%",
        }}
        onMouseDown={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        role="toolbar"
        aria-label="Thao tác ghi chú và highlight"
      >
        {!target.hasNote && (
          <>
            <MenuButton onClick={handleAction(onAddNote)}>
              ＋ Ghi chú
            </MenuButton>

            <MenuButton danger onClick={handleAction(onDelete)}>
              Xóa
            </MenuButton>
          </>
        )}

        {target.hasNote && (
          <>
            <MenuButton onClick={handleAction(onView)}>Xem</MenuButton>

            <MenuButton onClick={handleAction(onEdit)}>Sửa</MenuButton>

            <MenuButton danger onClick={handleAction(onDelete)}>
              Xóa
            </MenuButton>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function MenuButton({ children, onClick, danger = false }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      className={`relative z-[1] cursor-pointer select-none px-2 py-1 rounded-md transition-colors ${
        danger
          ? "text-red-400 hover:bg-red-500/20"
          : "text-white hover:bg-white/10"
      }`}
    >
      {children}
    </motion.button>
  );
}
