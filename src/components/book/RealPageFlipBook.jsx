"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef, useMemo } from "react";
import styles from "@/styles/bookReader.module.css";
import { createPortal } from "react-dom";

import { useBookNotesQuery } from "@/hooks/useBookNotesQuery";
import { useBookNotesActions } from "@/hooks/useBookNotesActions";

import NoteModal from "@/components/book/NoteModel";
import FloatingNoteMenu from "@/components/book/FloatingNoteMenu";
import { ConfirmDeleteModal } from "@/components/book/ConfirmDeleteModal";
import HighlightTooltip from "@/components/book/HighlightTooltip";

/* =======================
   TEXT OFFSET
======================= */
function getTextOffsets(container, range) {
  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    null,
  );

  let offset = 0;
  let startOffset = null;
  let endOffset = null;

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const len = node.textContent.length;

    if (node === range.startContainer && startOffset === null) {
      startOffset = offset + range.startOffset;
    }

    if (node === range.endContainer) {
      endOffset = offset + range.endOffset;
      break;
    }

    offset += len;
  }

  return { startOffset, endOffset };
}

/* =======================
   APPLY HIGHLIGHT
======================= */
function applyHighlights(
  html,
  notes = [],
  activeNoteId = null,
  highlightMode = false,
  searchKeyword = "",
) {
  if (!html) return "";

  const container = document.createElement("div");
  container.innerHTML = html;

  const getTextNodes = (root) => {
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (
            parent?.closest(
              "script, style, noscript, mark.search-highlight",
            )
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      },
    );

    const result = [];
    let current;
    let offset = 0;

    while ((current = walker.nextNode())) {
      const length = current.nodeValue.length;
      result.push({
        node: current,
        start: offset,
        end: offset + length,
      });
      offset += length;
    }

    return { nodes: result, textLength: offset };
  };

  const { nodes: textNodes, textLength } = getTextNodes(container);

  // Tạo danh sách các đoạn highlight theo offset gốc.
  // Không thay thế node trong lúc duyệt danh sách node gốc.
  const validNotes = [...notes]
    .filter(
      (note) =>
        Number.isInteger(note?.startOffset) &&
        Number.isInteger(note?.endOffset) &&
        note.startOffset >= 0 &&
        note.endOffset > note.startOffset &&
        note.endOffset <= textLength,
    )
    .sort((a, b) => a.startOffset - b.startOffset);

  textNodes.forEach(({ node, start, end }) => {
    const text = node.nodeValue;
    const boundaries = new Set([0, text.length]);

    validNotes.forEach((note) => {
      const from = Math.max(note.startOffset - start, 0);
      const to = Math.min(note.endOffset - start, text.length);

      if (from < to) {
        boundaries.add(from);
        boundaries.add(to);
      }
    });

    const points = [...boundaries].sort((a, b) => a - b);
    if (points.length <= 2 && !validNotes.some(
      (note) => note.startOffset < end && note.endOffset > start,
    )) {
      return;
    }

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < points.length - 1; i += 1) {
      const from = points[i];
      const to = points[i + 1];
      if (from >= to) continue;

      const segmentText = text.slice(from, to);
      const absoluteStart = start + from;

      // Nếu các ghi chú chồng lấn, ưu tiên ghi chú bắt đầu gần nhất.
      const note = validNotes.find(
        (item) =>
          item.startOffset <= absoluteStart &&
          item.endOffset >= start + to,
      );

      if (!note) {
        fragment.appendChild(document.createTextNode(segmentText));
        continue;
      }

      const mark = document.createElement("mark");
      mark.dataset.noteId = String(note.id ?? "");
      mark.dataset.pageNumber = String(note.pageNumber ?? "");
      mark.className = `book-highlight ${
        note.id === activeNoteId ? "active" : ""
      }`.trim();

      const color =
        typeof note.color === "string" &&
        /^#[0-9a-f]{3,8}$/i.test(note.color)
          ? note.color
          : "#fde047";

      mark.style.backgroundColor = color;
      mark.textContent = segmentText;
      fragment.appendChild(mark);
    }

    node.parentNode?.replaceChild(fragment, node);
  });

  // Fallback an toàn: chỉ thay thế khi toàn bộ selectedText nằm trong
  // một text node. Không ghép HTML từ dữ liệu ghi chú.
  validNotes.forEach((note) => {
    if (!note.selectedText) return;

    const hasOffsetHighlight = container.querySelector(
      `mark.book-highlight[data-note-id="${CSS.escape(String(note.id ?? ""))}"]`,
    );
    if (hasOffsetHighlight) return;

    const candidates = getTextNodes(container).nodes;
    const candidate = candidates.find(({ node }) =>
      node.nodeValue.includes(note.selectedText),
    );
    if (!candidate) return;

    const { node } = candidate;
    const text = node.nodeValue;
    const index = text.indexOf(note.selectedText);
    if (index < 0) return;

    const fragment = document.createDocumentFragment();
    if (index > 0) {
      fragment.appendChild(document.createTextNode(text.slice(0, index)));
    }

    const mark = document.createElement("mark");
    mark.dataset.noteId = String(note.id ?? "");
    mark.dataset.pageNumber = String(note.pageNumber ?? "");
    mark.className = `book-highlight ${
      note.id === activeNoteId ? "active" : ""
    }`.trim();

    const color =
      typeof note.color === "string" && /^#[0-9a-f]{3,8}$/i.test(note.color)
        ? note.color
        : "#fde047";

    mark.style.backgroundColor = color;
    mark.textContent = note.selectedText;
    fragment.appendChild(mark);

    const after = text.slice(index + note.selectedText.length);
    if (after) fragment.appendChild(document.createTextNode(after));

    node.parentNode?.replaceChild(fragment, node);
  });

  // Tìm kiếm chỉ bọc text node, không replace trực tiếp innerHTML.
  const keyword = typeof searchKeyword === "string" ? searchKeyword.trim() : "";
  if (keyword) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
    const searchNodes = getTextNodes(container).nodes;

    searchNodes.forEach(({ node }) => {
      const text = node.nodeValue;
      regex.lastIndex = 0;
      if (!regex.test(text)) return;
      regex.lastIndex = 0;

      const fragment = document.createDocumentFragment();
      let lastIndex = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          fragment.appendChild(
            document.createTextNode(text.slice(lastIndex, match.index)),
          );
        }

        const mark = document.createElement("mark");
        mark.className = "search-highlight";
        mark.textContent = match[0];
        fragment.appendChild(mark);

        lastIndex = match.index + match[0].length;
        if (match[0].length === 0) regex.lastIndex += 1;
      }

      if (lastIndex < text.length) {
        fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
      }

      node.parentNode?.replaceChild(fragment, node);
    });
  }

  return container.innerHTML;
}

function selectionTouchesHighlight(range) {
  if (!range) return false;

  const getEl = (node) =>
    node.nodeType === Node.TEXT_NODE ? node.parentElement : node;

  const startEl = getEl(range.startContainer);
  const endEl = getEl(range.endContainer);

  return (
    startEl?.closest("mark.book-highlight") ||
    endEl?.closest("mark.book-highlight")
  );
}

/* =======================
   PAGE
======================= */
function Page({
  page,
  pageNumber,
  totalPages,
  highlightMode,
  onSelectText,
  notes = [],
  isFlipping = false,
  searchKeyword,
}) {

  const scrollRef = useRef(null);
  const [canScroll, setCanScroll] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [hoveredHighlight, setHoveredHighlight] = useState(null);

  const highlightedHtml = useMemo(() => {
    return applyHighlights(
      page?.content,
      notes,
      activeNoteId,
      highlightMode,
      searchKeyword,
    );
  }, [page?.content, notes, activeNoteId, highlightMode, searchKeyword]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const check = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setCanScroll(scrollHeight > clientHeight + 4);
      setAtTop(scrollTop <= 4);
      setAtBottom(scrollTop + clientHeight >= scrollHeight - 4);
    };

    check();
    el.addEventListener("scroll", check);
    window.addEventListener("resize", check);

    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [page?.content]);

 const handleMouseUp = () => {
  if (!highlightMode || !pageNumber) {
    window.getSelection()?.removeAllRanges();
    return;
  }

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);

    // (để mousedown/click xử lý mở note)
    if (selectionTouchesHighlight(range)) {
      return;
    }

    const text = selection.toString().trim();
    if (!text) return;

    const rect = range.getBoundingClientRect();
    const offsets = getTextOffsets(scrollRef.current, range);
    if (
      !Number.isInteger(offsets.startOffset) ||
      !Number.isInteger(offsets.endOffset) ||
      offsets.startOffset >= offsets.endOffset
    ) {
      window.getSelection()?.removeAllRanges();
      return;
    }

    const fullText = scrollRef.current.textContent || "";

    const prefix = fullText.slice(
      Math.max(0, offsets.startOffset - 30),
      offsets.startOffset,
    );

    const suffix = fullText.slice(offsets.endOffset, offsets.endOffset + 30);

    onSelectText?.({
      text,
      pageNumber,
      rect,
      ...offsets,
      prefix,
      suffix,
      autoSave: true,
    });

    requestAnimationFrame(() => {
      const sel = window.getSelection();
      if (sel) sel.removeAllRanges();
    });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleClick = (e) => {
      const mark = e.target.closest("mark.book-highlight");
      if (!mark) return;

      const noteId = mark.dataset.noteId;

      setActiveNoteId(noteId);

      onSelectText?.({
        fromHighlight: true,
        noteId,
        pageNumber: Number(mark.dataset.pageNumber),
        rect: mark.getBoundingClientRect(),
      });
    };

    el.addEventListener("mousedown", handleClick);

    return () => el.removeEventListener("mousedown", handleClick);
  }, [onSelectText]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleMouseOver = (e) => {
      const mark = e.target.closest("mark.book-highlight");
      if (!mark) return;

      const noteId = mark.dataset.noteId;

      const note = notes.find((n) => n.id === noteId);

      requestAnimationFrame(() => {
        setHoveredHighlight({
          rect: mark.getBoundingClientRect(),
          isHighlighted: true,
          hasNote: !!note?.content,
          highlightMode,
        });
      });
    };

    const handleMouseOut = (e) => {
      if (!e.relatedTarget?.closest("mark.book-highlight")) {
        setHoveredHighlight(null);
      }
    };

    el.addEventListener("mouseover", handleMouseOver);
    el.addEventListener("mouseout", handleMouseOut);

    return () => {
      el.removeEventListener("mouseover", handleMouseOver);
      el.removeEventListener("mouseout", handleMouseOut);
    };
  }, [notes, highlightMode]);

  if (!page) return <div className="bg-[#f3ecd9]" />;

  return (
    <div className="relative flex flex-col h-full min-h-0 bg-[#f6f1e5]">
    <div
  ref={scrollRef}
  onMouseUp={handleMouseUp}
  onCopy={(e) => e.preventDefault()}
  onContextMenu={(e) => e.preventDefault()}
  onSelectStart={(e) => {
    if (!highlightMode) e.preventDefault();
  }}
  className={`
    relative flex-1 min-h-0 px-12 py-10 bookScroll
    ${highlightMode ? "highlight-mode" : "reading-mode"}
    ${isFlipping ? "overflow-hidden" : "overflow-y-auto"}
  `}
  style={{
    userSelect: highlightMode ? "text" : "none",
    WebkitUserSelect: highlightMode ? "text" : "none",
  }}
      
      >
        <div
          className={`${styles.bookContent} book-content`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </div>

      {canScroll && !atTop && <div className={styles.pageFadeTop} />}
      {canScroll && !atBottom && (
        <>
          <div className={styles.pageFadeBottom} />
          <div className={styles.scrollHint}>↓</div>
        </>
      )}

      <div className={styles.pageBadge}>
        Trang {pageNumber} / {totalPages}
      </div>

      {hoveredHighlight && <HighlightTooltip target={hoveredHighlight} />}
    </div>
  );
}

/* =======================
   FAKE FLIP PAGE
======================= */
function FakeFlipPage({ front, back, direction, notesByPage }) {
  const isNext = direction === "next";
  const frontHtml = useMemo(() => {
    if (!front) return "";
    return applyHighlights(
      front.content,
      notesByPage?.[front.pageNumber] || [],
      null,
      false,
    );
  }, [front, notesByPage]);

  const backHtml = useMemo(() => {
    if (!back) return "";
    return applyHighlights(back.content, notesByPage?.[back.pageNumber] || []);
  }, [back, notesByPage]);

  return (
    <motion.div
      className={`absolute inset-y-0 w-1/2 z-40 pointer-events-none ${
        isNext ? "right-0" : "left-0"
      }`}
      style={{
        transformStyle: "preserve-3d",
        transformOrigin: isNext ? "left center" : "right center",
      }}
      initial={{ rotateY: 0 }}
      animate={{ rotateY: isNext ? -180 : 180 }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
    >
      <div
        className="absolute inset-0 bg-[#f6f1e5] px-12 py-10"
        style={{ backfaceVisibility: "hidden" }}
      >
        {front && (
          <div
            className={styles.bookContent}
            dangerouslySetInnerHTML={{ __html: frontHtml }}
          />
        )}
      </div>

      <div
        className="absolute inset-0 bg-[#f6f1e5] px-12 py-10"
        style={{
          transform: "rotateY(180deg)",
          backfaceVisibility: "hidden",
        }}
      >
        {back && (
          <div
            className={styles.bookContent}
            dangerouslySetInnerHTML={{ __html: backHtml }}
          />
        )}
      </div>
    </motion.div>
  );
}

/* =======================
   MAIN BOOK
======================= */
export default function RealPageFlipBook({
  pages = [],
  bookId,
  currentPage,
  direction,
  highlightMode,
  onExitHighlight,
  onNotesChange,
  searchKeyword,
  totalContentPages,
}) {
  const coverPage = pages.find((p) => p.type === "cover");
  const contentPages = pages.filter((p) => p.type !== "cover");

  // pages chỉ chứa các trang đã tải; totalContentPages là tổng số trang
  // thực tế của sách do ReaderPage/BookReader truyền xuống.
  const parsedTotalPages = Number(totalContentPages);
  const totalPages =
    Number.isFinite(parsedTotalPages) && parsedTotalPages > 0
      ? parsedTotalPages
      : contentPages.length;

  const isCover = currentPage === 0;
  ///fix
  const [displayPage, setDisplayPage] = useState(0);

  useEffect(() => {
    if (!direction && currentPage > 0) {
      setDisplayPage(currentPage - 1);
    }
  }, [currentPage, direction]);


  useEffect(() => {
  const handleKeyDown = (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      ["c", "x"].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
    }
  };

  document.addEventListener("keydown", handleKeyDown);

  return () => {
    document.removeEventListener("keydown", handleKeyDown);
  };
}, []);


  const [isFlipping, setIsFlipping] = useState(false);
  const [selection, setSelection] = useState(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [pendingNote, setPendingNote] = useState(null);
  const [activeNote, setActiveNote] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [noteModalMode, setNoteModalMode] = useState("add");

  const [toast, setToast] = useState(null);

  const floatingTarget = selection || activeNote;

  const leftPage = displayPage > 0 ? contentPages[displayPage - 1] : null;
  const rightPage = contentPages[displayPage] || null;

  const pageNumbersToFetch = useMemo(() => {
    const nums = new Set();

    [leftPage, rightPage].forEach((p) => {
      if (p?.pageNumber) nums.add(p.pageNumber);
    });

    if (direction === "next") {
      contentPages[displayPage + 1]?.pageNumber &&
        nums.add(contentPages[displayPage + 1].pageNumber);
      contentPages[displayPage + 2]?.pageNumber &&
        nums.add(contentPages[displayPage + 2].pageNumber);
    }

    if (direction === "prev") {
      contentPages[displayPage - 1]?.pageNumber &&
        nums.add(contentPages[displayPage - 1].pageNumber);
    }

    return Array.from(nums);
  }, [leftPage, rightPage, displayPage, direction]);

  const { notesByPage, setNotesByPage } = useBookNotesQuery(
    bookId,
    pageNumbersToFetch ?? [],
  );

  useEffect(() => {
    onNotesChange?.(notesByPage);
  }, [notesByPage]);

  const { addNote, updateNote, deleteNote, loadAllNotes } = useBookNotesActions(
    bookId,
    setNotesByPage,
  );

  useEffect(() => {
    if (bookId) loadAllNotes();
  }, [bookId]);

  const leftNotes = leftPage ? notesByPage[leftPage.pageNumber] || [] : [];

  const rightNotes = rightPage ? notesByPage[rightPage.pageNumber] || [] : [];

  // useEffect(() => {
  //   console.log("📕 RENDER BOOK");
  //   console.log("📘 notesByPage keys =", Object.keys(notesByPage));
  //   console.log("📄 leftPage.pageNumber =", leftPage?.pageNumber);
  //   console.log("📄 rightPage.pageNumber =", rightPage?.pageNumber);
  //   console.log("📘 leftNotes =", leftNotes);
  //   console.log("📘 rightNotes =", rightNotes);
  // }, [notesByPage, leftPage, rightPage]);



  useEffect(() => {
    if (!direction || currentPage === 0) return;

    setIsFlipping(true);
    setSelection(null);

    const t = setTimeout(() => {
      setDisplayPage(currentPage - 1);
      setIsFlipping(false);
    }, 700);

    return () => clearTimeout(t);
  }, [currentPage, direction]);

  useEffect(() => {
    if (!selection && !activeNote) return;

    const closeMenu = (e) => {
      if (
        e.target.closest(".book-highlight") ||
        e.target.closest(".floating-note-menu")
      )
        return;
      setSelection(null);
      setActiveNote(null);
    };

    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, [selection, activeNote]);

  // useEffect(() => {
  //   console.log("📘 notesByPage keys", Object.keys(notesByPage));
  //   console.log("📄 leftPage", leftPage);
  //   console.log("📄 rightPage", rightPage);
  // }, [notesByPage]);

  function findNoteAtSelection(selection, notesByPage) {
    if (!selection) return null;

    const notes = notesByPage?.[selection.pageNumber] || [];

    return notes.find(
      (n) =>
        n.startOffset === selection.startOffset &&
        n.endOffset === selection.endOffset,
    );
  }
  useEffect(() => {
    if (!selection) return;

    const note = findNoteAtSelection(selection, notesByPage);

    if (note) {
      setSelection((prev) => ({
        ...prev,
        noteId: note.id,
        hasNote: !!note.content,
        noteContent: note.content,
      }));
    }
  }, [notesByPage]);

  const handleSelectText = async (sel) => {
    if (sel.fromHighlight) {
      const note =
        notesByPage?.[sel.pageNumber]?.find((n) => n.id === sel.noteId) ||
        Object.values(notesByPage)
          .flat()
          .find((n) => n.id === sel.noteId);

      if (!note) return;

      setActiveNote({
        ...note,
        text: note.selectedText,
        rect: sel.rect,

        // QUAN TRỌNG
        hasNote: !!note.content,
        hasHighlight: true,
      });

      setSelection(null);
      return;
    }

    // tạo selection tạm để UI hiện ngay
    setSelection({
      ...sel,
      status: "saving", // optional cho UX sau
    });

    if (!sel.autoSave) return;

    try {
      const savedNote = await addNote({
        pageNumber: sel.pageNumber,
        startOffset: sel.startOffset,
        endOffset: sel.endOffset,
        selectedText: sel.text,
        prefix: sel.prefix,
        suffix: sel.suffix,
        content: null,
        color: "#fde047",
      });

      if (!savedNote?.id) {
        throw new Error("Không nhận được dữ liệu ghi chú sau khi lưu.");
      }

      setSelection({
        ...sel,
        noteId: savedNote.id,
        hasNote: false,
        status: "saved",
      });
    } catch (error) {
      console.error("[RealPageFlipBook] Không thể lưu highlight:", error);
      setSelection(null);
      setToast("Không thể lưu đánh dấu. Vui lòng thử lại.");
    }
  };

  const handleAddNote = () => {
    if (!floatingTarget) return;

    setPendingNote({
      ...floatingTarget,
      text: floatingTarget.text || floatingTarget.selectedText || "",
      noteId: floatingTarget.noteId || floatingTarget.id,
      noteContent: "",
      hasNote: false,
    });

    setNoteModalMode("add");
    setShowNoteModal(true);
  };

  const handleViewNote = () => {
    if (!activeNote) return;

    setPendingNote({
      ...activeNote,
      noteContent: activeNote.content,
    });

    setNoteModalMode("view");
    setShowNoteModal(true);
  };

  const handleEditNote = () => {
    if (!activeNote) return;

    setPendingNote({
      ...activeNote,
      noteContent: activeNote.content,
    });

    setNoteModalMode("edit");
    setShowNoteModal(true);
  };

  const handleDelete = () => {
    const noteId = activeNote?.id || selection?.noteId;
    if (!noteId) return;

    setNoteToDelete(noteId);
    setShowDeleteConfirm(true);
  };

  useEffect(() => {
    if (!toast) return;

    const t = setTimeout(() => {
      setToast(null);
    }, 2500);

    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div
      className="relative w-[1100px] max-w-[96vw] h-[84vh]"
      style={{ perspective: "2600px" }}
    >
      {/* COVER */}
      {isCover && coverPage ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={coverPage.imageUrl}
            alt="cover"
            className="h-full rounded-2xl shadow-xl"
          />
        </div>
      ) : (
        <>
          <div className="absolute inset-0 grid grid-cols-2 rounded-2xl bg-[#e9dfc7] z-10">
            <Page
              page={leftPage}
              pageNumber={leftPage?.pageNumber}
              totalPages={totalPages}
              highlightMode={highlightMode}
              onSelectText={handleSelectText}
              notes={leftNotes}
              isFlipping={isFlipping}
              searchKeyword={searchKeyword}
            />

            <Page
              page={rightPage}
              pageNumber={rightPage?.pageNumber}
              totalPages={totalPages}
              highlightMode={highlightMode}
              onSelectText={handleSelectText}
              notes={rightNotes}
              isFlipping={isFlipping}
              searchKeyword={searchKeyword}
            />

            <div className="bookSpine absolute inset-y-0 left-1/2 w-[14px] -translate-x-1/2 pointer-events-none" />
          </div>

          <AnimatePresence>
            {isFlipping && (
              <FakeFlipPage
                front={direction === "next" ? rightPage : leftPage}
                back={
                  direction === "next"
                    ? contentPages[displayPage + 2] || null
                    : contentPages[displayPage - 1] || null
                }
                direction={direction}
                notesByPage={notesByPage}
              />
            )}
          </AnimatePresence>
        </>
      )}

      {/* NOTE UI */}
      {floatingTarget &&
        !showNoteModal &&
        createPortal(
          <FloatingNoteMenu
            target={{
              ...floatingTarget,
              hasNote: floatingTarget?.hasNote === true,
            }}
            onAddNote={handleAddNote}
            onView={handleViewNote}
            onEdit={handleEditNote}
            onDelete={handleDelete}
          />,
          document.body,
        )}

      <NoteModal
        open={showNoteModal}
        mode={noteModalMode}
        selectedText={pendingNote?.text}
        initialContent={pendingNote?.noteContent || ""}
        onClose={() => {
          setShowNoteModal(false);
          setPendingNote(null);
          setSelection(null);
          setActiveNote(null);
        }}
        onSave={async (content) => {
          if (!pendingNote) return;

          try {
            if (noteModalMode === "edit") {
              await updateNote(pendingNote.id, { content });
              setToast("Đã cập nhật ghi chú");
            } else if (noteModalMode === "add") {
              await updateNote(pendingNote.noteId, { content });
              setToast("Đã lưu ghi chú");
            }

            setShowNoteModal(false);
            setPendingNote(null);
            setSelection(null);
            setActiveNote(null);
          } catch (error) {
            console.error("[RealPageFlipBook] Không thể lưu nội dung ghi chú:", error);
            setToast("Không thể lưu ghi chú. Vui lòng thử lại.");
          }
        }}
      />

      <ConfirmDeleteModal
        open={showDeleteConfirm}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setNoteToDelete(null);
        }}
        onConfirm={async () => {
          try {
            await deleteNote(noteToDelete);
            setShowDeleteConfirm(false);
            setNoteToDelete(null);
            setSelection(null);
            setActiveNote(null);
            setToast("Đã xóa ghi chú");
          } catch (error) {
            console.error("[RealPageFlipBook] Không thể xóa ghi chú:", error);
            setToast("Không thể xóa ghi chú. Vui lòng thử lại.");
          }
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="
        fixed bottom-6 right-6 z-[20000]
        flex items-center gap-3
        px-5 py-3 rounded-2xl
        text-white text-sm font-medium
        bg-gradient-to-br from-black/90 to-neutral-800/90
        backdrop-blur-md
        shadow-[0_20px_40px_rgba(0,0,0,0.35)]
      "
          >
            <div
              className="
          w-8 h-8 rounded-full
          bg-emerald-500/20
          flex items-center justify-center
          text-emerald-400
        "
            >
              ✓
            </div>

            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
