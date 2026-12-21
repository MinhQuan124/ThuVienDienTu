// "use client";

// import { useState } from "react";
// import { useMembership } from "@/hooks/useMembership";
// import ConfirmUpgradeModal from "./ConfirmUpgradeModal";

// /*
// icons chuẩn thư viện
// */

// import MenuBookIcon from "@mui/icons-material/MenuBook";
// import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
// import ScheduleIcon from "@mui/icons-material/Schedule";
// import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded";
// import PeopleIcon from "@mui/icons-material/People";
// import ForumIcon from "@mui/icons-material/Forum";
// import PaidIcon from "@mui/icons-material/Paid";

// import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
// import DiamondIcon from "@mui/icons-material/Diamond";
// import SchoolIcon from "@mui/icons-material/School";

// import { useContext } from "react";
// import { AuthContext } from "@/contexts/AuthContext";
// import { toast } from "react-hot-toast";
// import ConfirmModal from "@/components/ConfirmModal";
// /*
// =====================
// FILTER
// =====================
// */

// function isIndividual(p) {
//   return p.type === "Individual";
// }

// function isSpecial(p) {
//   return p.type !== "Individual";
// }

// /*
// =====================
// STYLE
// =====================
// */

// const STYLE = {
//   silver: {
//     border: "ring-1 ring-slate-300",
//     btn: "bg-slate-600 hover:bg-slate-700",
//   },

//   gold: {
//     border: "ring-2 ring-yellow-400",
//     btn: "bg-yellow-500 hover:bg-yellow-600",
//     badge: "Phổ biến",
//   },

//   gold_quy: {
//     border: "ring-2 ring-amber-500",
//     btn: "bg-amber-600 hover:bg-amber-700",
//     badge: "Tiết kiệm",
//   },

//   diamond: {
//     border: "ring-2 ring-indigo-500",
//     btn: "bg-indigo-600 hover:bg-indigo-700",
//     badge: "Cao cấp",
//   },

//   teacher: {
//     border: "ring-2 ring-purple-400",
//     btn: "bg-purple-600 hover:bg-purple-700",
//     badge: "Giáo viên",
//   },

//   organization: {
//     border: "ring-2 ring-red-400",
//     btn: "bg-red-600 hover:bg-red-700",
//     badge: "Tổ chức",
//   },
// };

// const ICON = {
//   silver: <WorkspacePremiumIcon />,

//   gold: <WorkspacePremiumIcon />,

//   gold_quy: <WorkspacePremiumIcon />,

//   diamond: <DiamondIcon />,

//   teacher: <SchoolIcon />,

//   organization: <SchoolIcon />,
// };

// /*
// =====================
// FORMAT
// =====================
// */

// function limit(v) {
//   if (v >= 9999) return "Không giới hạn";

//   if (!v || v <= 0) return "Không hỗ trợ";

//   return v;
// }

// function days(v) {
//   if (!v || v <= 0) return "Không hỗ trợ";

//   return v + " ngày";
// }

// /*
// =====================
// ROW
// =====================
// */

// function Row({ icon, label, value }) {
//   return (
//     <div className="flex justify-between items-center text-sm">
//       <div className="flex gap-2 items-center text-gray-600">
//         {icon}

//         {label}
//       </div>

//       <b>{value}</b>
//     </div>
//   );
// }

// /*
// =====================
// CARD
// =====================
// */

// function Card({ plan, currentPlan, coins, onSelect }) {
//   const style = STYLE[plan.planCode] || STYLE.silver;

//   const icon = ICON[plan.planCode] || <MenuBookIcon />;

//   const isCurrent = currentPlan?.planCode === plan.planCode;

//   const notEnoughCoin = Number(coins ?? 0) < Number(plan.price);

//   const hasScheduled = !!currentPlan?.nextPlanCode;

//   const disabled = notEnoughCoin || plan.planCode === "free";

//   const isScheduledTarget = currentPlan?.nextPlanCode === plan.planCode;

//   function period(days) {
//     switch (days) {
//       case 1:
//         return "ngày";
//       case 7:
//         return "tuần";
//       case 30:
//         return "tháng";
//       case 90:
//         return "quý";
//       case 365:
//         return "năm";
//       case 0:
//         return "không giới hạn";
//       default:
//         return days + " ngày";
//     }
//   }

//   return (
//     <div className={`border rounded-xl p-5 bg-white ${style.border}`}>
//       <div className="flex justify-between mb-2">
//         <span className="text-xs bg-black text-white px-2 py-[2px] rounded">
//           {plan.name}
//         </span>

//         {style.badge && (
//           <span className="text-xs bg-indigo-600 text-white px-2 py-[2px] rounded">
//             {style.badge}
//           </span>
//         )}
//       </div>

//       <div className="flex gap-2 items-center mb-1">
//         {icon}

//         <b>{plan.name}</b>

//         {isCurrent && (
//           <span className="text-xs bg-green-500 text-white px-2 rounded">
//             đang dùng
//           </span>
//         )}
//       </div>

//       <div className="text-lg font-semibold mb-1">{plan.price} xu</div>
//       {isCurrent && (
//         <div className="text-xs text-green-600 mb-2">
//           Gia hạn sẽ cộng thêm thời gian. Quyền lợi được làm mới theo chu kỳ
//           (không reset ngay lập tức)
//         </div>
//       )}
//       <div className="text-sm text-gray-500 mb-3">
//         / {period(plan.durationDays)}
//       </div>

//       <div className="space-y-2 text-sm mb-4">
//         <Row
//           icon={<MenuBookIcon fontSize="small" />}
//           label="Sách điện tử đọc cùng lúc"
//           value={limit(plan.maxConcurrentReading)}
//         />
//         <Row
//           icon={<ScheduleIcon fontSize="small" />}
//           label="Thời hạn gói"
//           value={period(plan.durationDays)}
//         />
//         <Row
//           icon={<MenuBookIcon fontSize="small" />}
//           label="Lượt mượn sách điện tử / tháng"
//           value={limit(plan.maxBooksPerMonth)}
//         />

//         <Row
//           icon={<LibraryBooksIcon fontSize="small" />}
//           label="Sách giấy mượn cùng lúc"
//           value={limit(plan.maxPhysicalBooks)}
//         />

//         <Row
//           icon={<ScheduleIcon fontSize="small" />}
//           label="Thời hạn mượn"
//           value={days(plan.maxBorrowDays)}
//         />

//         <Row
//           icon={<BookmarkAddedIcon fontSize="small" />}
//           label="Lượt đặt trước sách"
//           value={limit(plan.maxReservations)}
//         />

//         <Row
//           icon={<PeopleIcon fontSize="small" />}
//           label="Số bạn bè tối đa"
//           value={limit(plan.maxFriends)}
//         />

//         <Row
//           icon={<ForumIcon fontSize="small" />}
//           label="Số bài viết mỗi tuần"
//           value={limit(plan.maxTopicsPerWeek)}
//         />

//         <Row
//           icon={<PaidIcon fontSize="small" />}
//           label="Xu tặng mỗi tháng"
//           value={limit(plan.monthlyCoins)}
//         />
//       </div>

//       {isScheduledTarget && (
//         <div className="text-xs text-orange-600 mb-2">
//           Gói này sẽ được kích hoạt từ{" "}
//           {new Date(currentPlan.nextPlanStart).toLocaleDateString("vi-VN")}
//         </div>
//       )}

//       <button
//         disabled={disabled}
//         onClick={() => onSelect(plan)}
//         className={`w-full py-2 rounded-lg text-white
// ${
//   disabled
//     ? "bg-gray-300"
//     : isCurrent
//       ? "bg-green-600 hover:bg-green-700"
//       : style.btn
// }`}
//       >
//         {isCurrent ? "Gia hạn" : notEnoughCoin ? "Không đủ xu" : "Chọn gói"}
//       </button>
//     </div>
//   );
// }

// /*
// =====================
// PAGE
// =====================
// */

// export default function Page() {
//   const { plans, currentPlan, coins, subscribe, cancelScheduled } =
//     useMembership();
//   const { user, isAuthenticated } = useContext(AuthContext);
//   const [selected, setSelected] = useState(null);
//   const [showCancelConfirm, setShowCancelConfirm] = useState(false);

//   function requireLogin() {
//     if (!isAuthenticated) {
//       toast.error("Vui lòng đăng nhập để chọn gói!");
//       return false;
//     }
//     return true;
//   }

//   function select(plan) {
//     if (!requireLogin()) return;

//     if (currentPlan?.nextPlanCode) {
//       setSelected({
//         ...plan,
//         replaceScheduled: true,
//       });
//       return;
//     }

//     setSelected(plan);
//   }

//   async function confirm() {
//     if (!requireLogin()) return;

//     await subscribe(selected.id);
//     setSelected(null);
//   }

//   return (
//     <div className="max-w-6xl mx-auto py-20 space-y-12">
//       {currentPlan?.nextPlanCode && (
//         <div className="bg-orange-100 border border-orange-200 text-orange-800 p-4 rounded-lg flex flex-col gap-2">
//           <div className="bg-orange-100 border border-orange-200 text-orange-800 p-4 rounded-lg flex flex-col gap-2">
//             <div className="flex justify-between items-center">
//               <div className="text-sm font-medium">
//                 Bạn đã lên lịch chuyển sang gói{" "}
//                 <b>{currentPlan.nextPlanName}</b>
//               </div>

//               <button
//                 onClick={() => setShowCancelConfirm(true)}
//                 className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
//               >
//                 Hủy thay đổi
//               </button>
//             </div>

//             <div className="text-xs text-gray-700">
//               Gói mới sẽ được áp dụng từ{" "}
//               <b>
//                 {new Date(currentPlan.nextPlanStart).toLocaleDateString(
//                   "vi-VN",
//                 )}
//               </b>
//             </div>

//             <div className="text-xs text-gray-600">
//               Bạn vẫn sử dụng gói hiện tại cho đến thời điểm trên. Nếu muốn chọn
//               gói khác hoặc gia hạn, hãy hủy thay đổi này trước.
//             </div>
//           </div>
//         </div>
//       )}

//       <h1 className="text-2xl font-semibold">Gói thành viên</h1>

//       <section>
//         <h2 className="mb-4 font-medium">Gói cá nhân</h2>

//         <div className="grid lg:grid-cols-4 gap-5">
//           {plans.filter(isIndividual).map((p) => (
//             <Card
//               key={p.id}
//               plan={p}
//               currentPlan={currentPlan}
//               coins={coins}
//               onSelect={select}
//             />
//           ))}
//         </div>
//       </section>

//       <section>
//         <h2 className="mb-4 font-medium">Gói đặc biệt</h2>

//         <div className="grid lg:grid-cols-3 gap-5">
//           {plans.filter(isSpecial).map((p) => (
//             <Card
//               key={p.id}
//               plan={p}
//               currentPlan={currentPlan}
//               coins={coins}
//               onSelect={select}
//             />
//           ))}
//         </div>
//       </section>

//       <ConfirmUpgradeModal
//         open={!!selected}
//         currentPlan={currentPlan}
//         nextPlan={selected}
//         onConfirm={confirm}
//         onCancel={() => setSelected(null)}
//       />

//       <ConfirmModal
//         show={showCancelConfirm}
//         title="Hủy thay đổi gói?"
//         message="Bạn sẽ hủy gói đang chờ xử lý. Sau đó bạn có thể chọn gói khác hoặc gia hạn ngay."
//         confirmText="Hủy thay đổi"
//         cancelText="Đóng"
//         confirmColor="bg-red-500 hover:bg-red-600"
//         onCancel={() => setShowCancelConfirm(false)}
//         onConfirm={() => {
//           cancelScheduled();
//           setShowCancelConfirm(false);
//         }}
//       />
//     </div>
//   );
// }

import { notFound } from "next/navigation";

export const metadata = {
  title: "Không tìm thấy trang",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MembershipPage() {
  notFound();
}
