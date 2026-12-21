import Link from "next/link";

export const metadata = {
  title: "Chính sách bảo mật | Thư viện điện tử tỉnh Phú Thọ",
  description:
    "Chính sách bảo mật và quyền riêng tư khi sử dụng Thư viện điện tử tỉnh Phú Thọ.",
};

const sections = [
  {
    title: "1. Phạm vi và nguyên tắc",
    body: (
      <p>
        Chính sách này giải thích các nhóm thông tin cá nhân có thể được thu
        thập, mục đích sử dụng và cách Thư viện điện tử tỉnh Phú Thọ quản lý
        thông tin khi bạn truy cập hoặc sử dụng dịch vụ. Thư viện hướng tới
        việc thu thập đúng mục đích, giới hạn trong phạm vi cần thiết và bảo
        vệ thông tin theo quy định pháp luật hiện hành.
      </p>
    ),
  },
  {
    title: "2. Thông tin có thể được thu thập",
    body: (
      <>
        <p>Tùy theo chức năng bạn sử dụng, hệ thống có thể xử lý:</p>
        <ul>
          <li>
            <strong>Thông tin tài khoản:</strong> họ và tên, số điện thoại,
            mật khẩu đã được mã hóa/băm trước khi lưu trữ, trạng thái tài khoản
            và thông tin quản lý tài khoản.
          </li>
          <li>
            <strong>Thông tin bạn tự nguyện cung cấp:</strong> email, đơn vị
            công tác/học tập, nhóm bạn đọc, ảnh đại diện hoặc thông tin khác
            khi bạn chủ động gửi qua biểu mẫu.
          </li>
          <li>
            <strong>Thông tin hoạt động:</strong> lịch sử đăng nhập, thao tác
            và tương tác với các chức năng cần ghi nhận để vận hành, hỗ trợ và
            bảo vệ hệ thống.
          </li>
          <li>
            <strong>Thông tin kỹ thuật:</strong> một số dữ liệu kỹ thuật cần
            thiết để ghi nhật ký, phát hiện lỗi và bảo đảm an toàn hệ thống.
          </li>
        </ul>
        <p>
          Đăng ký tài khoản bạn đọc thông thường không yêu cầu số CCCD hoặc
          ảnh CCCD. Nếu một nghiệp vụ riêng cần thông tin bổ sung, Thư viện
          cần thông báo rõ mục đích và phạm vi trước khi thu thập.
        </p>
      </>
    ),
  },
  {
    title: "3. Mục đích sử dụng thông tin",
    body: (
      <ul>
        <li>Tạo lập, xác thực, quản lý và hỗ trợ tài khoản bạn đọc.</li>
        <li>
          Xét duyệt tài khoản và cung cấp các chức năng phù hợp với trạng thái
          tài khoản.
        </li>
        <li>
          Quản lý việc khai thác tài liệu, ghi nhận tiến trình và hoạt động
          liên quan đến dịch vụ thư viện.
        </li>
        <li>
          Tiếp nhận yêu cầu hỗ trợ, xử lý phản ánh và liên hệ khi cần thiết
          liên quan đến tài khoản hoặc dịch vụ.
        </li>
        <li>
          Phát hiện, ngăn chặn hành vi gian lận, truy cập trái phép hoặc nguy
          cơ ảnh hưởng đến an toàn hệ thống.
        </li>
        <li>
          Thực hiện nghĩa vụ theo quy định pháp luật hoặc yêu cầu hợp pháp
          của cơ quan có thẩm quyền.
        </li>
      </ul>
    ),
  },
  {
    title: "4. Lưu trữ và bảo vệ thông tin",
    body: (
      <p>
        Thư viện áp dụng các biện pháp quản lý và kỹ thuật phù hợp với điều
        kiện vận hành nhằm hạn chế truy cập, sử dụng, thay đổi hoặc tiết lộ
        thông tin trái phép. Mật khẩu tài khoản không được lưu dưới dạng văn
        bản thuần. Tuy nhiên, không có phương thức truyền tải hoặc lưu trữ
        điện tử nào có thể bảo đảm an toàn tuyệt đối trong mọi tình huống.
      </p>
    ),
  },
  {
    title: "5. Chia sẻ và cung cấp thông tin",
    body: (
      <p>
        Thông tin cá nhân chỉ được xem xét cung cấp trong phạm vi cần thiết
        cho việc vận hành dịch vụ, xử lý yêu cầu của bạn, thực hiện nghĩa vụ
        pháp lý hoặc theo yêu cầu hợp pháp của cơ quan có thẩm quyền. Việc
        cung cấp thông tin (nếu có) cần tuân thủ quy định pháp luật và quy
        trình được đơn vị có thẩm quyền phê duyệt. Chính sách này không được
        hiểu là cho phép tùy ý mua bán hoặc sử dụng thông tin cá nhân cho mục
        đích không liên quan.
      </p>
    ),
  },
  {
    title: "6. Thời gian lưu trữ",
    body: (
      <p>
        Thông tin được lưu trữ trong thời gian cần thiết để thực hiện các
        mục đích đã nêu, phục vụ quản lý tài khoản, giải quyết yêu cầu và
        đáp ứng nghĩa vụ lưu trữ theo quy định pháp luật. Thời hạn cụ thể
        đối với từng nhóm dữ liệu cần được Thư viện xác định theo quy định
        chuyên ngành, quy chế quản lý hồ sơ và quy trình lưu trữ được phê
        duyệt.
      </p>
    ),
  },
  {
    title: "7. Quyền và trách nhiệm của bạn",
    body: (
      <>
        <p>
          Bạn có trách nhiệm cung cấp thông tin chính xác và bảo vệ thông tin
          đăng nhập của mình. Bạn có thể liên hệ Thư viện để:
        </p>
        <ul>
          <li>Đề nghị kiểm tra hoặc cập nhật thông tin tài khoản.</li>
          <li>
            Phản ánh khi phát hiện thông tin bị sử dụng sai mục đích hoặc có
            dấu hiệu truy cập trái phép.
          </li>
          <li>
            Yêu cầu giải đáp về việc xử lý thông tin cá nhân theo quy định
            pháp luật hiện hành.
          </li>
        </ul>
        <p>
          Việc tiếp nhận và giải quyết yêu cầu được thực hiện sau khi Thư viện
          xác minh phù hợp để bảo vệ tài khoản và quyền lợi của bạn.
        </p>
      </>
    ),
  },
  {
    title: "8. Cookie và dữ liệu kỹ thuật",
    body: (
      <p>
        Website có thể sử dụng cookie hoặc công nghệ tương tự nếu cần cho
        hoạt động kỹ thuật, duy trì phiên làm việc, bảo mật hoặc cải thiện
        trải nghiệm. Các loại cookie thực tế được sử dụng cần được đơn vị
        quản trị hệ thống rà soát và công bố phù hợp với cấu hình triển khai.
      </p>
    ),
  },
  {
    title: "9. Cập nhật chính sách",
    body: (
      <p>
        Chính sách có thể được điều chỉnh khi chức năng hệ thống, quy trình
        xử lý dữ liệu hoặc quy định pháp luật thay đổi. Phiên bản chính thức
        là phiên bản được đơn vị có thẩm quyền phê duyệt và công bố trên
        website. Những thay đổi quan trọng sẽ được thông báo theo hình thức
        phù hợp.
      </p>
    ),
  },
  {
    title: "10. Liên hệ về quyền riêng tư",
    body: (
      <p>
        Nếu có câu hỏi hoặc yêu cầu liên quan đến thông tin cá nhân, vui lòng
        sử dụng thông tin liên hệ chính thức được công bố trên website của
        Thư viện điện tử tỉnh Phú Thọ.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
        >
          <span aria-hidden="true">←</span> Về trang chủ
        </Link>

        <header className="mt-6 rounded-3xl bg-gradient-to-br from-slate-900 to-blue-800 px-6 py-9 text-white shadow-lg sm:px-10 sm:py-12">
          <div className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-50">
            THƯ VIỆN ĐIỆN TỬ TỈNH PHÚ THỌ
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Chính sách bảo mật
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-50 sm:text-base">
            Thông tin về việc thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá
            nhân khi bạn sử dụng dịch vụ thư viện.
          </p>
         
        </header>

        <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm leading-7 text-emerald-950">
          Thư viện hướng tới việc chỉ xử lý thông tin phù hợp với mục đích
          cung cấp dịch vụ và bảo vệ quyền, lợi ích hợp pháp của bạn đọc.
          Bạn có thể xem thêm{" "}
          <Link
            href="/dieu-khoan-su-dung"
            className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-950"
          >
            Điều khoản sử dụng
          </Link>
          .
        </div>

        <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8 border-b border-slate-100 pb-5">
            <p className="text-sm leading-7 text-slate-600">
              Chính sách này áp dụng cho hoạt động xử lý dữ liệu cá nhân phát
              sinh trong quá trình bạn truy cập, đăng ký và sử dụng các chức
              năng của Thư viện điện tử tỉnh Phú Thọ.
            </p>
          </div>

          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-1 [&_li]:before:top-[.8em] [&_li]:before:h-1.5 [&_li]:before:w-1.5 [&_li]:before:rounded-full [&_li]:before:bg-blue-500 [&_ul]:space-y-2 [&_strong]:font-semibold [&_strong]:text-slate-800">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </article>

     
      </div>
    </main>
  );
}
