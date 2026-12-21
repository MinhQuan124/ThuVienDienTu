import { useEffect } from "react";

function NoteDetailModal({ note, onClose, onJump, onDelete }) {
  // Không có note thì không render gì
  if (!note) return null;

  // Đóng bằng phím ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose} // 👈 click nền để đóng
    >
      <div
        className="w-[600px] max-h-[85vh] bg-zinc-900 text-white rounded-xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()} // 👈 chặn click bên trong
      >
        {/* ================= HEADER ================= */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-700">
          <div className="text-sm text-yellow-400 font-semibold">
            Trang {note.pageNumber ?? "?"}
          </div>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* ================= CONTENT ================= */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Highlight */}
          <div className="bg-yellow-400/10 border-l-4 border-yellow-400 p-4 rounded-md text-sm leading-relaxed text-zinc-100">
            {note.selectedText}
          </div>

          {/* User note */}
          {note.content && (
            <div className="bg-zinc-800 p-4 rounded-md text-sm text-zinc-300 leading-relaxed">
              📝 {note.content}
            </div>
          )}
        </div>

        {/* ================= FOOTER ================= */}
      </div>
    </div>
  );
}

export default NoteDetailModal;
