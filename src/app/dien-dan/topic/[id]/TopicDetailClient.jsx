"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";

import { useTopicDetail } from "@/hooks/forum/useTopicDetail";
import { useForumPosts } from "@/hooks/forum/useForumPosts";
import { useForumPostActions } from "@/hooks/forum/useForumPostActions";
import { useForumTopicActions } from "@/hooks/forum/useForumTopicActions";
import useContentModeration from "@/hooks/content-moderation/useContentModeration";

import VisibilityIcon from "@mui/icons-material/Visibility";
import SendIcon from "@mui/icons-material/Send";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import LockIcon from "@mui/icons-material/Lock";

import ConfirmModal from "@/components/ConfirmModal";
import ReportModal from "@/components/report/ReportModal";
import toast from "react-hot-toast";

import { useAuth } from "@/hooks/useAuth";

dayjs.extend(utc);
dayjs.extend(relativeTime);
dayjs.locale("vi");

export default function TopicDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();

  const { checkContent, isChecking: checkingContent } = useContentModeration();

  const { topic, loading: topicLoading } = useTopicDetail(id);
  const { posts } = useForumPosts(id);

  const postActions = useForumPostActions();
  const topicActions = useForumTopicActions();

  const {
    createPost,
    updatePost,
    deletePost,
    likePost,
    reportPost,
    loading: sending,
  } = postActions;

  const { updateTopic, deleteTopic } = topicActions;

  const [content, setContent] = useState("");
  const [localPosts, setLocalPosts] = useState([]);

  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");

  const [showDeletePostModal, setShowDeletePostModal] = useState(false);
  const [deletePostId, setDeletePostId] = useState(null);

  const [showDeleteTopicModal, setShowDeleteTopicModal] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");

  const [editingTopic, setEditingTopic] = useState(false);
  const [topicTitle, setTopicTitle] = useState("");
  const [localTopic, setLocalTopic] = useState(null);

  const [reportTargetId, setReportTargetId] = useState(null);
  const [reportTargetType, setReportTargetType] = useState(null);

  const textareaRef = useRef(null);

  // ===== BUILD TREE =====
  const buildTree = (posts) => {
    const map = {};
    const roots = [];

    posts.forEach((p) => {
      map[p.id] = { ...p, children: [] };
    });

    posts.forEach((p) => {
      if (p.parentId && map[p.parentId]) {
        map[p.parentId].children.push(map[p.id]);
      } else {
        roots.push(map[p.id]);
      }
    });

    return roots;
  };

  // ===== SYNC DATA =====
  useEffect(() => {
    setLocalPosts(posts || []);
  }, [posts]);

  useEffect(() => {
    if (topic) {
      setLocalTopic(topic);
      setTopicTitle(topic.title);
    }
  }, [topic]);

  // ===== CREATE ROOT COMMENT =====
  const handleReply = async () => {
    const text = content.trim();

    if (!text) return;

    try {
      // Kiểm tra từ ngữ trước khi gửi bình luận
      const moderation = await checkContent(text);

      if (!moderation?.isValid) {
        toast.error(
          moderation?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa.",
        );
        return;
      }

      const newPost = await createPost({
        topicId: id,
        content: text,
      });

      if (!newPost) return;

      setLocalPosts((prev) => [...prev, newPost]);
      setContent("");

      // Giữ focus
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);

      toast.success("Đã gửi phản hồi");
    } catch {
      toast.error(
        "Không thể kiểm tra nội dung hoặc gửi bình luận. Vui lòng thử lại.",
      );
    }
  };

  // ===== CREATE CHILD REPLY =====
  const handleChildReply = async (parentId) => {
    const text = replyContent.trim();

    if (!text) return;

    try {
      // Kiểm tra từ ngữ trước khi gửi phản hồi
      const moderation = await checkContent(text);

      if (!moderation?.isValid) {
        toast.error(
          moderation?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa.",
        );
        return;
      }

      const newPost = await createPost({
        topicId: id,
        content: text,
        parentId,
      });

      if (!newPost) return;

      setLocalPosts((prev) => [...prev, newPost]);

      setReplyTo(null);
      setReplyContent("");

      toast.success("Đã trả lời");
    } catch {
      toast.error(
        "Không thể kiểm tra nội dung hoặc gửi phản hồi. Vui lòng thử lại.",
      );
    }
  };

  // ===== LIKE =====
  const handleLike = async (postId) => {
    const res = await likePost(postId);

    if (!res) return;

    setLocalPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likeCount: res.likeCount, isLiked: res.isLiked }
          : p,
      ),
    );
  };

  // ===== DELETE COMMENT =====
  const confirmDeletePost = async () => {
    await deletePost(deletePostId);

    setLocalPosts((prev) => prev.filter((p) => p.id !== deletePostId));
    setShowDeletePostModal(false);

    toast.success("Đã xóa bình luận");
  };

  // ===== EDIT COMMENT =====
  const startEdit = (post) => {
    setEditingId(post.id);
    setEditContent(post.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const saveEdit = async (postId) => {
    const text = editContent.trim();

    if (!text) return;

    try {
      // Kiểm tra từ ngữ trước khi cập nhật bình luận/phản hồi
      const moderation = await checkContent(text);

      if (!moderation?.isValid) {
        toast.error(
          moderation?.message ||
            "Nội dung có từ ngữ không phù hợp. Vui lòng chỉnh sửa.",
        );
        return;
      }

      await updatePost(postId, text);
    } catch {
      toast.error(
        "Không thể kiểm tra nội dung hoặc cập nhật bình luận. Vui lòng thử lại.",
      );
      return;
    }

    setLocalPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, content: text } : p)),
    );

    setEditingId(null);
    setEditContent("");

    toast.success("Đã cập nhật");
  };

  // ===== DELETE TOPIC =====
  const confirmDeleteTopic = async () => {
    const res = await deleteTopic(id);

    if (!res) return;

    router.replace("/dien-dan");
    router.refresh();
  };

  const openReport = (type, id) => {
    setReportTargetType(type);
    setReportTargetId(id);
  };

  const closeReport = () => {
    setReportTargetId(null);
    setReportTargetType(null);
  };

  if (topicLoading)
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>

        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <div className="h-6 bg-gray-200 rounded w-2/3 mb-3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow p-5">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-200"></div>

                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/6 mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  if (!localTopic) {
    return <p className="p-6">Không tìm thấy chủ đề</p>;
  }

  const tree = buildTree(localPosts);

  // ===== RENDER NODE =====
  const renderNode = (p, level = 0) => {
    const isRoot = level === 0;

    return (
      <div key={p.id} className="relative">
        {/* Thread line */}
        {level > 0 && (
          <div
            className="absolute left-4 top-0 bottom-0 w-px bg-gray-200"
            style={{ marginLeft: (level - 1) * 28 }}
          />
        )}

        <div className="mb-4" style={{ marginLeft: level * 28 }}>
          {/* ROOT = card | CHILD = flat */}
          <div className={isRoot ? "bg-white rounded-xl shadow-sm p-5" : "p-3"}>
            <div className="flex gap-3">
              <img
                src={p.user?.avatar || "/default-avatar.png"}
                className="w-9 h-9 rounded-full object-cover shrink-0"
                alt=""
              />

              <div className="flex-1">
                {/* HEADER */}
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold leading-none">
                      {p.user?.fullName || "Ẩn danh"}
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      {dayjs.utc(p.createdAt).local().fromNow()}
                    </p>
                  </div>
                </div>

                {/* CONTENT */}
                {editingId === p.id ? (
                  <div className="mt-2">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full border rounded p-2"
                    />

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => saveEdit(p.id)}
                        disabled={!editContent.trim() || checkingContent}
                        className="bg-blue-600 text-white px-3 py-1 rounded cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {checkingContent ? "Đang kiểm tra..." : "Lưu"}
                      </button>

                      <button
                        onClick={cancelEdit}
                        className="bg-gray-300 px-3 py-1 rounded cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-gray-800 whitespace-pre-line">
                    {p.content}
                  </p>
                )}

                {/* ACTIONS */}
                {!localTopic.isLocked && (
                  <div className="flex gap-4 mt-2 text-sm text-gray-500">
                    <button
                      onClick={() => handleLike(p.id)}
                      className={`flex items-center gap-1 cursor-pointer ${
                        p.isLiked
                          ? "text-blue-600 font-semibold"
                          : "text-gray-500 hover:text-blue-600"
                      }`}
                    >
                      <ThumbUpIcon fontSize="small" /> Thích {p.likeCount || 0}
                    </button>

                    <button
                      onClick={() => {
                        setReplyTo(p.id);
                        setReplyContent("");
                      }}
                      className="hover:text-blue-600 cursor-pointer"
                    >
                      Trả lời
                    </button>

                    {currentUser?.id === p.user?.id && (
                      <>
                        <button
                          className="cursor-pointer hover:text-blue-600"
                          onClick={() => startEdit(p)}
                        >
                          Sửa
                        </button>

                        <button
                          onClick={() => {
                            setDeletePostId(p.id);
                            setShowDeletePostModal(true);
                          }}
                          className="text-red-600 cursor-pointer"
                        >
                          Xóa
                        </button>
                      </>
                    )}

                    {currentUser?.id !== p.user?.id && (
                      <button
                        onClick={() => openReport("forum_post", p.id)}
                        className="hover:text-red-600 cursor-pointer"
                      >
                        Báo cáo
                      </button>
                    )}
                  </div>
                )}

                {/* INLINE REPLY */}
                {replyTo === p.id && (
                  <div className="mt-3 bg-gray-50 rounded-lg p-3">
                    <textarea
                      rows={3}
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Nhập phản hồi..."
                      className="w-full border rounded-lg p-2 bg-white"
                    />

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleChildReply(p.id)}
                        disabled={!replyContent.trim() || checkingContent}
                        className="bg-blue-600 text-white px-4 py-1 rounded cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {checkingContent ? "Đang kiểm tra..." : "Gửi"}
                      </button>

                      <button
                        onClick={() => setReplyTo(null)}
                        className="bg-gray-300 px-4 py-1 rounded cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CHILDREN */}
          {p.children?.map((c) => renderNode(c, level + 1))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* BACK */}
      <Link
        href="/dien-dan"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-4"
      >
        <ArrowBackIcon fontSize="small" />
        Quay lại diễn đàn
      </Link>

      {/* HEADER — GIỮ NGUYÊN */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        {editingTopic ? (
          <>
            <input
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              className="border rounded-lg p-2 w-full mb-3"
            />

            <div className="flex gap-2">
              <button
                onClick={async () => {
                  await updateTopic(id, {
                    title: topicTitle,
                  });

                  setLocalTopic((prev) => ({
                    ...prev,
                    title: topicTitle,
                  }));

                  setEditingTopic(false);
                  toast.success("Đã cập nhật chủ đề");
                }}
                className="bg-blue-600 cursor-pointer text-white px-4 py-1 rounded"
              >
                Lưu
              </button>

              <button
                onClick={() => setEditingTopic(false)}
                className="bg-gray-300 cursor-pointer px-4 py-1 rounded"
              >
                Hủy
              </button>
            </div>
          </>
        ) : (
          <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
            {localTopic.title}

            {localTopic.isLocked && (
              <span className="flex items-center gap-1 text-sm text-red-500">
                <LockIcon fontSize="small" />
              </span>
            )}
          </h1>
        )}

        {localTopic.isLocked && (
          <div className="mt-3 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <LockIcon fontSize="small" />
            Chủ đề này đã bị khóa. Không thể thêm bình luận mới.
          </div>
        )}

        {topic.book && (
          <Link href={`/books/${topic.book.type}/${topic.book.slug}`}>
            <span className="inline-flex items-center gap-2 mt-3 text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200">
              <MenuBookIcon fontSize="small" />
              {topic.book.title}
            </span>
          </Link>
        )}

        {currentUser?.id === localTopic.user?.id && (
          <div className="flex gap-4 mt-2 text-sm">
            <button
              onClick={() => setEditingTopic(true)}
              className="text-blue-600 cursor-pointer hover:underline"
            >
              Sửa chủ đề
            </button>

            <button
              onClick={() => setShowDeleteTopicModal(true)}
              className="text-red-600 cursor-pointer hover:underline"
            >
              Xóa chủ đề
            </button>
          </div>
        )}

        <p className="text-sm text-gray-500 mt-2">
          bởi {localTopic.user?.fullName} •{" "}
          {dayjs.utc(localTopic.createdAt).local().fromNow()}
        </p>

        <div className="text-sm text-gray-500 flex items-center gap-1 mt-2">
          <VisibilityIcon fontSize="small" />
          {localTopic.views}
        </div>
      </div>

      {/* POSTS TREE */}
      <div className="space-y-4">{tree.map((p) => renderNode(p))}</div>

      {/* ROOT COMMENT BOX */}
      {!localTopic.isLocked && (
        <div className="bg-white rounded-xl shadow p-5 mt-6">
          <h3 className="font-semibold mb-2">Viết phản hồi</h3>

          <textarea
            ref={textareaRef}
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              // Enter = gửi, Shift + Enter = xuống dòng
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();

                if (content.trim() && !sending && !checkingContent) {
                  handleReply();
                }
              }
            }}
            placeholder="Nhập nội dung... "
            className="w-full border rounded-lg p-3"
          />

          <div className="flex justify-end mt-3">
            <button
              onClick={handleReply}
              disabled={!content.trim() || sending || checkingContent}
              className={`flex items-center gap-2 px-5 py-2 rounded-full transition
                ${
                  !content.trim() || sending || checkingContent
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                }`}
            >
              {sending || checkingContent ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <SendIcon fontSize="small" />
              )}

              {checkingContent
                ? "Đang kiểm tra..."
                : sending
                  ? "Đang gửi..."
                  : "Gửi phản hồi"}
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        show={showDeletePostModal}
        title="Xóa bình luận"
        message="Bạn có chắc muốn xóa?"
        onConfirm={confirmDeletePost}
        onCancel={() => setShowDeletePostModal(false)}
      />

      <ConfirmModal
        show={showDeleteTopicModal}
        title="Xóa chủ đề"
        message="Xóa chủ đề sẽ xóa toàn bộ bình luận."
        onConfirm={confirmDeleteTopic}
        onCancel={() => setShowDeleteTopicModal(false)}
      />

      <ReportModal
        open={!!reportTargetId}
        targetType={reportTargetType}
        targetId={reportTargetId}
        onClose={closeReport}
      />
    </div>
  );
}
