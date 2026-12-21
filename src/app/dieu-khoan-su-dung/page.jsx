import Link from "next/link";

export const metadata = {
  title: "Điều khoản sử dụng | Thư viện điện tử tỉnh Phú Thọ",
  description:
    "Điều khoản sử dụng dịch vụ của Thư viện điện tử tỉnh Phú Thọ.",
};

const sections = [
  {
    title: "1. Phạm vi áp dụng",
    body: (
      <p>
        Điều khoản này áp dụng đối với cá nhân truy cập, đăng ký tài khoản và
        sử dụng các chức năng, tài nguyên được cung cấp trên Thư viện điện tử
        tỉnh Phú Thọ (sau đây gọi là “Thư viện”). Khi tạo tài khoản hoặc tiếp
        tục sử dụng dịch vụ, bạn xác nhận đã đọc và hiểu các nội dung áp dụng
        cho mình.
      </p>
    ),
  },
  {
    title: "2. Đăng ký và quản lý tài khoản",
    body: (
      <>
        <ul>
          <li>
            Bạn cần cung cấp thông tin đăng ký chính xác, đầy đủ và cập nhật
            khi có thay đổi.
          </li>
          <li>
            Số điện thoại được sử dụng làm thông tin tài khoản theo quy trình
            đăng ký hiện hành của Thư viện.
          </li>
          <li>
            Bạn có trách nhiệm bảo mật mật khẩu và thông báo cho Thư viện khi
            nghi ngờ tài khoản bị truy cập hoặc sử dụng trái phép.
          </li>
          <li>
            Tài khoản mới có thể ở trạng thái chờ xét duyệt. Việc sử dụng các
            chức năng dành cho bạn đọc phụ thuộc vào trạng thái tài khoản và
            quy định của Thư viện.
          </li>
          <li>
            Thư viện không yêu cầu cung cấp số CCCD trong quy trình đăng ký
            tài khoản bạn đọc thông thường. Trường hợp phát sinh nghiệp vụ xác
            minh riêng, Thư viện sẽ thông báo mục đích và cách thức thực hiện.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Quyền và trách nhiệm của bạn đọc",
    body: (
      <>
        <p>Bạn đọc cam kết:</p>
        <ul>
          <li>Sử dụng dịch vụ đúng mục đích học tập, nghiên cứu và tra cứu.</li>
          <li>
            Không sử dụng hệ thống để thực hiện hành vi vi phạm pháp luật,
            xâm phạm quyền và lợi ích hợp pháp của tổ chức, cá nhân khác.
          </li>
          <li>
            Không cố ý gây gián đoạn, làm quá tải, dò quét, truy cập trái phép
            hoặc can thiệp vào hoạt động và dữ liệu của hệ thống.
          </li>
          <li>
            Không đăng tải nội dung trái pháp luật, độc hại, xúc phạm, lừa đảo
            hoặc xâm phạm quyền sở hữu trí tuệ.
          </li>
          <li>
            Tôn trọng quy định bản quyền và điều kiện khai thác của từng tài
            liệu; không sao chép, phân phối hoặc sử dụng tài liệu vượt quá
            phạm vi được phép.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Quyền và trách nhiệm của Thư viện",
    body: (
      <ul>
        <li>
          Tổ chức cung cấp, quản lý và cải thiện các chức năng của Thư viện
          theo điều kiện vận hành thực tế.
        </li>
        <li>
          Tiếp nhận, xem xét yêu cầu hỗ trợ và phản ánh liên quan đến tài khoản
          hoặc nội dung trên hệ thống.
        </li>
        <li>
          Có thể tạm ngừng hoặc giới hạn quyền sử dụng tài khoản khi phát hiện
          dấu hiệu vi phạm điều khoản, rủi ro an toàn hệ thống hoặc theo yêu
          cầu của cơ quan có thẩm quyền.
        </li>
        <li>
          Có thể bảo trì, cập nhật hoặc điều chỉnh chức năng. Thư viện sẽ cố
          gắng thông báo trước khi việc thay đổi ảnh hưởng đáng kể đến việc
          sử dụng dịch vụ.
        </li>
      </ul>
    ),
  },
  {
    title: "5. Tài liệu và quyền sở hữu trí tuệ",
    body: (
      <p>
        Tài liệu được cung cấp trên hệ thống có thể thuộc quyền sở hữu hoặc
        quyền khai thác của Thư viện và/hoặc các tổ chức, cá nhân khác. Việc
        xem, đọc, tải hoặc sử dụng tài liệu phải tuân thủ thông tin bản quyền,
        giấy phép và điều kiện khai thác đi kèm từng tài liệu. Việc hiển thị
        tài liệu trên hệ thống không mặc nhiên đồng nghĩa với việc chuyển
        giao quyền sở hữu trí tuệ cho người sử dụng.
      </p>
    ),
  },
  {
    title: "6. Giới hạn và gián đoạn dịch vụ",
    body: (
      <p>
        Thư viện nỗ lực duy trì dịch vụ ổn định nhưng không cam kết hệ thống
        luôn hoạt động liên tục, không có lỗi hoặc luôn đáp ứng mọi thiết bị,
        đường truyền. Một số chức năng có thể tạm thời không khả dụng do bảo
        trì, sự cố kỹ thuật, yêu cầu an toàn hoặc nguyên nhân ngoài khả năng
        kiểm soát hợp lý của Thư viện.
      </p>
    ),
  },
  {
    title: "7. Thay đổi điều khoản",
    body: (
      <p>
        Thư viện có thể cập nhật Điều khoản sử dụng để phù hợp với quy định
        pháp luật và hoạt động cung cấp dịch vụ. Phiên bản được công bố trên
        trang này là phiên bản áp dụng kể từ ngày được đơn vị có thẩm quyền
        phê duyệt và công bố. Khi có thay đổi quan trọng, Thư viện sẽ thực
        hiện thông báo theo hình thức phù hợp.
      </p>
    ),
  },
  {
    title: "8. Liên hệ và tiếp nhận phản ánh",
    body: (
      <p>
        Nếu cần hỗ trợ hoặc phản ánh về việc sử dụng Thư viện, vui lòng liên
        hệ qua thông tin liên hệ chính thức được công bố trên website của
        Thư viện điện tử tỉnh Phú Thọ.
      </p>
    ),
  },
];

export default function TermsOfUsePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
        >
          <span aria-hidden="true">←</span> Về trang chủ
        </Link>

        <header className="mt-6 rounded-3xl bg-gradient-to-br from-blue-800 to-blue-600 px-6 py-9 text-white shadow-lg sm:px-10 sm:py-12">
          <div className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-50">
            THƯ VIỆN ĐIỆN TỬ TỈNH PHÚ THỌ
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Điều khoản sử dụng
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-50 sm:text-base">
            Quy định dành cho người truy cập, đăng ký tài khoản và khai thác
            tài nguyên trên hệ thống Thư viện điện tử tỉnh Phú Thọ.
          </p>
          
        </header>

        <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-7 text-blue-950">
          Khi đăng ký tài khoản, bạn cần xác nhận đã đọc và đồng ý với Điều
          khoản sử dụng và{" "}
          <Link
            href="/chinh-sach-bao-mat"
            className="font-bold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          >
            Chính sách bảo mật
          </Link>
          . Vui lòng đọc kỹ các nội dung dưới đây trước khi tiếp tục.
        </div>

        <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8 border-b border-slate-100 pb-5">
            <p className="text-sm leading-7 text-slate-600">
              Điều khoản này mô tả các nguyên tắc cơ bản khi sử dụng dịch vụ.
              Một số chức năng có thể có quy định riêng được hiển thị tại
              chức năng tương ứng.
            </p>
          </div>

          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-1 [&_li]:before:top-[.8em] [&_li]:before:h-1.5 [&_li]:before:w-1.5 [&_li]:before:rounded-full [&_li]:before:bg-blue-500 [&_ul]:space-y-2">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
        </article>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-slate-600">
            Bạn muốn tìm hiểu cách Thư viện xử lý dữ liệu cá nhân?
          </span>
          <Link
            href="/chinh-sach-bao-mat"
            className="font-bold text-blue-700 hover:text-blue-900"
          >
            Xem Chính sách bảo mật →
          </Link>
        </div>
      </div>
    </main>
  );
}
