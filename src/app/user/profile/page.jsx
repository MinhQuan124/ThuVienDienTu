"use client";

import { useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  PersonOutline,
  BusinessOutlined,
  SecurityOutlined,
  AccountCircleOutlined,
  SaveOutlined,
  LockOutlined,
  KeyOutlined,
  CameraAltOutlined,
} from "@mui/icons-material";

const INITIAL_PROFILE_FORM = {
  fullName: "",
  gender: "unknown",
  organization: "",
  readerType: "",
  dateOfBirth: "",
};

const INITIAL_PASSWORD_FORM = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const INITIAL_RECOVERY_FORM = {
  recoveryCode: "",
  currentPassword: "",
};

const tabs = [
  { id: "personal", label: "Thông tin cá nhân", icon: PersonOutline },
  { id: "organization", label: "Cơ quan / Bạn đọc", icon: BusinessOutlined },
  { id: "security", label: "Bảo mật", icon: SecurityOutlined },
  { id: "account", label: "Tài khoản", icon: AccountCircleOutlined },
];

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  disabled = false,
  placeholder = "",
  hint = "",
  required = false,
  children,
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-slate-700">
        {label}{required && <span className="ml-1 text-rose-500">*</span>}
      </label>
      {children || <input
        id={name}
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition
          ${disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500"
            : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"}`}
      />}
      {hint && <p className="mt-1.5 text-xs leading-5 text-slate-500">{hint}</p>}
    </div>
  );
}

function PasswordField({ label, value, onChange, visible, onToggle, hint = "" }) {
  return (
    <Field label={label} hint={hint}>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete="off"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          {visible ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
        </button>
      </div>
    </Field>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-blue-700">{eyebrow}</p>
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>}
    </div>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
      <div className="min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 break-all">
        {value || "Chưa cập nhật"}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { refreshProfile } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [savingRecoveryCode, setSavingRecoveryCode] = useState(false);

  const [activeTab, setActiveTab] = useState("personal");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showRecoveryForm, setShowRecoveryForm] = useState(false);

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [showRecoveryCurrentPassword, setShowRecoveryCurrentPassword] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [form, setForm] = useState(INITIAL_PROFILE_FORM);
  const [passwordForm, setPasswordForm] = useState(INITIAL_PASSWORD_FORM);
  const [recoveryForm, setRecoveryForm] = useState(INITIAL_RECOVERY_FORM);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const applyProfile = (data) => {
    setProfile(data);
    setForm({
      fullName: data?.fullName || "",
      gender: data?.gender || "unknown",
      organization: data?.organization || "",
      readerType: data?.readerType || "",
      dateOfBirth: data?.dateOfBirth ? String(data.dateOfBirth).slice(0, 10) : "",
    });
  };

  const fetchProfile = async (showError = true) => {
    try {
      const res = await axiosClient.get("/api/user/me");
      applyProfile(res.data);
      setAvatarPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return null;
      });
    } catch (error) {
      if (showError) {
        toast.error(error?.response?.data?.message || "Không thể tải thông tin người dùng");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value }));
  };

  const handleCancel = async () => {
    await fetchProfile();
    toast("Đã hủy các thay đổi chưa lưu");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fullName = form.fullName.trim();
    if (!fullName) return toast.error("Vui lòng nhập họ và tên");
    if (fullName.length > 55) return toast.error("Họ và tên không được vượt quá 55 ký tự");

    if (form.dateOfBirth) {
      const dob = new Date(`${form.dateOfBirth}T00:00:00`);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return toast.error("Ngày sinh không hợp lệ");
      }
    }

    setSaving(true);
    try {
      await axiosClient.put("/api/user/update", { ...form, fullName });
      await fetchProfile(false);
      await refreshProfile();
      toast.success("Cập nhật thông tin thành công");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Không thể cập nhật thông tin");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn tệp hình ảnh hợp lệ");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ảnh đại diện phải nhỏ hơn 2MB");
      return;
    }

    const preview = URL.createObjectURL(file);
    setAvatarPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return preview;
    });

    const data = new FormData();
    data.append("file", file);

    setUploadingAvatar(true);
    try {
      const res = await axiosClient.post("/api/user/avatar", data);
      setProfile((old) => ({ ...old, avatar: res.data?.avatar || old?.avatar }));
      await refreshProfile();
      toast.success("Cập nhật ảnh đại diện thành công");
    } catch (error) {
      setAvatarPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return null;
      });
      toast.error(error?.response?.data?.message || "Tải ảnh đại diện thất bại");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    const { oldPassword, newPassword, confirmPassword } = passwordForm;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return toast.error("Vui lòng nhập đầy đủ thông tin mật khẩu");
    }
    if (newPassword.length < 6) return toast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
    if (new TextEncoder().encode(newPassword).length > 72) {
      return toast.error("Mật khẩu mới vượt quá giới hạn cho phép");
    }
    if (newPassword !== confirmPassword) return toast.error("Mật khẩu xác nhận không khớp");
    if (oldPassword === newPassword) return toast.error("Mật khẩu mới phải khác mật khẩu hiện tại");

    setChangingPassword(true);
    try {
      await axiosClient.post("/api/user/change-password", { oldPassword, newPassword });
      toast.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      window.location.assign("/");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Không thể đổi mật khẩu");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleRecoveryCodeSubmit = async (e) => {
    e.preventDefault();
    const recoveryCode = recoveryForm.recoveryCode.trim();

    if (!recoveryCode) return toast.error("Vui lòng nhập mã khôi phục");
    if (recoveryCode.length < 10) {
      return toast.error("Mã khôi phục phải có ít nhất 10 ký tự");
    }
    if (new TextEncoder().encode(recoveryCode).length > 72) {
      return toast.error("Mã khôi phục quá dài. Vui lòng rút ngắn mã.");
    }

    setSavingRecoveryCode(true);
    try {
      const payload = { recoveryCode };
      if (recoveryForm.currentPassword) {
        payload.currentPassword = recoveryForm.currentPassword;
      }

      const res = await axiosClient.post("/api/auth/recovery-code/setup", payload);
      toast.success(res?.data?.message || "Thiết lập mã khôi phục thành công");
      setRecoveryForm(INITIAL_RECOVERY_FORM);
      setShowRecoveryForm(false);
      setShowRecoveryCode(false);
      setShowRecoveryCurrentPassword(false);
      // Không thể đọc lại mã gốc từ máy chủ; chỉ lưu mã đã băm.
    } catch (error) {
      toast.error(error?.response?.data?.message || "Không thể thiết lập mã khôi phục");
    } finally {
      setSavingRecoveryCode(false);
    }
  };

  const resetPasswordForm = () => {
    setPasswordForm(INITIAL_PASSWORD_FORM);
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
    setShowPasswordForm(false);
  };

  const resetRecoveryForm = () => {
    setRecoveryForm(INITIAL_RECOVERY_FORM);
    setShowRecoveryCode(false);
    setShowRecoveryCurrentPassword(false);
    setShowRecoveryForm(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-slate-500">
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center">
        <p className="font-semibold text-slate-800">Không thể tải hồ sơ tài khoản.</p>
        <button
          type="button"
          onClick={() => { setLoading(true); fetchProfile(); }}
          className="mt-4 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  const renderPersonalTab = () => (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SectionTitle
        eyebrow="Hồ sơ bạn đọc"
        title="Thông tin cá nhân"
        description="Cập nhật thông tin cá nhân và ảnh đại diện của bạn."
      />

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
        <img
          src={avatarPreview || profile.avatar || "/default-avatar.png"}
          alt="Ảnh đại diện"
          onError={(e) => { e.currentTarget.src = "/default-avatar.png"; }}
          className="h-20 w-20 rounded-2xl border border-slate-200 bg-white object-cover"
        />
        <div>
          <p className="font-semibold text-slate-800">Ảnh đại diện</p>
          <p className="mt-1 text-xs text-slate-500">JPG/PNG, dung lượng tối đa 2MB.</p>
          <label className={`mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 ${uploadingAvatar ? "pointer-events-none opacity-60" : ""}`}>
            <CameraAltOutlined fontSize="small" />
            {uploadingAvatar ? "Đang tải ảnh..." : "Chọn ảnh"}
            <input type="file" accept="image/*" onChange={handleAvatarChange} disabled={uploadingAvatar} className="sr-only" />
          </label>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Họ và tên" name="fullName" value={form.fullName} onChange={handleChange} required placeholder="Nhập họ và tên" hint="Tối đa 55 ký tự." />
        <Field label="Ngày sinh" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
        <div className="sm:col-span-2">
          <label className="mb-3 block text-sm font-semibold text-slate-700">Giới tính</label>
          <div className="flex flex-wrap gap-3">
            {[
              { value: "male", label: "Nam" },
              { value: "female", label: "Nữ" },
              { value: "unknown", label: "Khác" },
            ].map((g) => (
              <label key={g.value} className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm ${form.gender === g.value ? "border-blue-300 bg-blue-50 font-semibold text-blue-800" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}>
                <input type="radio" name="gender" value={g.value} checked={form.gender === g.value} onChange={handleChange} className="accent-blue-700" />
                {g.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      <FormActions saving={saving} onCancel={handleCancel} />
    </form>
  );

  const renderOrganizationTab = () => (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SectionTitle
        eyebrow="Thông tin bạn đọc"
        title="Cơ quan / Bạn đọc"
        description="Cập nhật cơ quan công tác, trường học và loại bạn đọc."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Cơ quan / Trường" name="organization" value={form.organization} onChange={handleChange} placeholder="Nhập cơ quan hoặc trường học" />
        <Field label="Loại bạn đọc" name="readerType" value={form.readerType} onChange={handleChange} placeholder="Nhập loại bạn đọc" />
      </div>
      <FormActions saving={saving} onCancel={handleCancel} />
    </form>
  );

  const renderSecurityTab = () => (
    <div className="space-y-7">
      <div>
        <SectionTitle
          eyebrow="An toàn tài khoản"
          title="Bảo mật"
          description="Quản lý mật khẩu đăng nhập và mã khôi phục mật khẩu."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <ReadOnlyField label="Số điện thoại" value={profile.phoneNumber} />
          <ReadOnlyField label="Email" value={profile.email} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <LockOutlined className="text-blue-700" />
              Mật khẩu đăng nhập
            </div>
            <p className="mt-1 text-sm text-slate-500">Thay đổi mật khẩu đang sử dụng để đăng nhập.</p>
          </div>
          {!showPasswordForm && (
            <button type="button" onClick={() => setShowPasswordForm(true)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50">
              Đổi mật khẩu
            </button>
          )}
        </div>

        {showPasswordForm && (
          <form onSubmit={handleChangePasswordSubmit} className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            <PasswordField label="Mật khẩu hiện tại" value={passwordForm.oldPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, oldPassword: e.target.value }))} visible={showOld} onToggle={() => setShowOld((v) => !v)} />
            <PasswordField label="Mật khẩu mới" value={passwordForm.newPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))} visible={showNew} onToggle={() => setShowNew((v) => !v)} hint="Ít nhất 6 ký tự." />
            <PasswordField label="Nhập lại mật khẩu mới" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))} visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={resetPasswordForm} disabled={changingPassword} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
              <button type="submit" disabled={changingPassword} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                {changingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <KeyOutlined className="text-emerald-700" />
              Mã khôi phục mật khẩu
            </div>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Tạo mã riêng để sử dụng khi quên mật khẩu. Mã được lưu dưới dạng băm; hệ thống không thể hiển thị lại mã sau khi thiết lập.
            </p>
          </div>
          {!showRecoveryForm && (
            <button type="button" onClick={() => setShowRecoveryForm(true)} className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100">
              Thiết lập / thay đổi mã
            </button>
          )}
        </div>

        {showRecoveryForm && (
          <form onSubmit={handleRecoveryCodeSubmit} className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
              Mã khôi phục phải có ít nhất 10 ký tự, không được trùng mật khẩu đăng nhập. Hãy lưu mã ở nơi an toàn.
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Mã khôi phục mới</label>
              <div className="relative">
                <input
                  type={showRecoveryCode ? "text" : "password"}
                  value={recoveryForm.recoveryCode}
                  onChange={(e) => setRecoveryForm((p) => ({ ...p, recoveryCode: e.target.value }))}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  placeholder="Nhập mã khôi phục riêng"
                />
                <button type="button" onClick={() => setShowRecoveryCode((v) => !v)} aria-label={showRecoveryCode ? "Ẩn mã" : "Hiện mã"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400">
                  {showRecoveryCode ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </button>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Mật khẩu hiện tại <span className="font-normal text-slate-400">(bắt buộc khi thay đổi mã đã thiết lập)</span></label>
              <div className="relative">
                <input
                  type={showRecoveryCurrentPassword ? "text" : "password"}
                  value={recoveryForm.currentPassword}
                  onChange={(e) => setRecoveryForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  placeholder="Nhập mật khẩu hiện tại nếu đang thay đổi mã"
                />
                <button type="button" onClick={() => setShowRecoveryCurrentPassword((v) => !v)} aria-label={showRecoveryCurrentPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400">
                  {showRecoveryCurrentPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </button>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={resetRecoveryForm} disabled={savingRecoveryCode} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
              <button type="submit" disabled={savingRecoveryCode} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
                {savingRecoveryCode ? "Đang lưu..." : "Lưu mã khôi phục"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  const renderAccountTab = () => (
    <div>
      <SectionTitle
        eyebrow="Thông tin định danh"
        title="Tài khoản"
        description="Thông tin nhận diện tài khoản của bạn trong hệ thống thư viện."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <ReadOnlyField label="Mã người dùng" value={profile.id} />
        <ReadOnlyField label="Số điện thoại đăng nhập" value={profile.phoneNumber} />
        <ReadOnlyField label="Email" value={profile.email} />
        <ReadOnlyField label="Tên đăng nhập / Vai trò" value={profile.role === "User" ? "Bạn đọc" : profile.role} />
      </div>
    </div>
  );

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:py-9">
      <header>
        <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
          <span>Thư viện điện tử</span><span>/</span><span className="font-medium text-blue-700">Tài khoản</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Tài khoản</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Quản lý thông tin cá nhân và thiết lập bảo mật tài khoản.</p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 bg-gradient-to-r from-slate-950 via-blue-950 to-blue-800 p-5 text-white sm:flex-row sm:items-center sm:p-6">
          <img
            src={profile.avatar || "/default-avatar.png"}
            alt="Ảnh đại diện"
            onError={(e) => { e.currentTarget.src = "/default-avatar.png"; }}
            className="h-16 w-16 rounded-2xl border-2 border-white/30 bg-white/10 object-cover"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-blue-200">Hồ sơ bạn đọc</p>
            <h2 className="mt-1 truncate text-xl font-bold">{profile.fullName || "Bạn đọc"}</h2>
            <p className="mt-1 text-sm text-blue-100">{profile.phoneNumber || "Chưa cập nhật số điện thoại"}</p>
          </div>
        </div>
      </section>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3 pt-3 sm:px-5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                  selected ? "border-blue-700 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon fontSize="small" />
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="p-5 sm:p-7">
          {activeTab === "personal" && renderPersonalTab()}
          {activeTab === "organization" && renderOrganizationTab()}
          {activeTab === "security" && renderSecurityTab()}
          {activeTab === "account" && renderAccountTab()}
        </div>
      </div>
    </main>
  );
}

function FormActions({ saving, onCancel }) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
      >
        Hủy thay đổi
      </button>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <SaveOutlined fontSize="small" />
        {saving ? "Đang lưu..." : "Lưu thay đổi"}
      </button>
    </div>
  );
}
