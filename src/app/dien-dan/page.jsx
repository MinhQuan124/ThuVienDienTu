"use client";
import { useState } from "react";
import PostModal from "./components/PostModal";
import NewPostModal from "./components/NewPostModel";

export default function DienDanSach() {
  const [showNewPostModal, setShowNewPostModal] = useState(false);

  const user = { name: "Quaan" };

  const topics = [
    "Quan điểm - Tranh luận",
    "Tư duy phản biện",
    "Thinking Out Loud",
    "Phát triển bản thân",
    "Sách",
    "Giáo dục",
    "Tâm lý học",
    "Khoa học - Công nghệ",
    "Thể thao",
    "Âm nhạc",
    "Ẩm thực",
    "Game",
    "Movie",
    "Fashion",
    "Ô tô",
    "Lịch sử",
    "Kỹ năng sống",
    "Tiểu thuyết",
  ];

  const [posts, setPosts] = useState([
    {
      id: 1,
      title: "Review: Đắc Nhân Tâm – Cuốn sách thay đổi tư duy ứng xử",
      content: `Khả năng đắc nhân tâm chính là biểu hiện cá nhân của lực thu hút vô hình mãnh liệt và bất khả kháng trong con người, thứ giúp cho một người đó phát huy một sức ảnh hưởng phi thường lên những người khác. Hẳn tất cả những người trong chúng ta đều từng tiếp xúc với những con người thuộc dạng này. Họ mang trong mình những năng lực đáng kinh ngạc, nếu không muốn nói là màu nhiệm, trong việc gây ảnh hưởng, thuyết phục, thu hút, truyền cảm, lãnh đạo và khiến những người thuộc nhiều tầng bậc nhận thức và tính khí khác nhau tuân theo ý chí của họ. Số đông dường như phải rời bỏ con đường họ đang đi để làm hài lòng những người kia. Họ thu phục quần chúng khác mà chẳng cần gắng sức chút nào và những người khác cảm thấy bị kéo về phía họ mặc cho bản ngã của mình. Những ví dụ về năng lực đặc biệt này đã không ít lần được ghi nhận trong suốt chiều dài lịch sử.

Vậy năng lực này đến từ đâu? Làm sao để phát triển nó bên trong bạn? Liệu ai cũng có thể đạt được nó chăng? Liệu năng lực này đã từng hoặc có thể được sử dụng vào những mục đích cao thượng và tốt đẹp hơn việc dùng nó để sai xử tâm trí của kẻ khác để khiến họ quy phục theo những mục đích ích kỷ phục vụ cho sự sinh tồn? Nếu có thể, vậy cách vận dụng cao thượng đó là gì?

Tôi từng biết một quý ông theo đạo Công Giáo, ông tên là K, người đã dành sự quan tâm đặc biệt đến người lãnh đạo trẻ tuổi tại Benares. Ông K này tìm đến người sinh viên đại học trẻ tuổi, người có tài lãnh đạo bẩm sinh và được yêu quý, trọng vọng và được toàn thể sinh viên, giáo viên và các vị giáo sư dành cho sự cảm phục. “Tôi hy vọng cậu có thể dạy tôi Thuật thôi miên để tôi có thể gây ấn tượng với người phụ nữ nọ” — đây chính là cách áp dụng của ông K. Kết quả đó là ông K nhận lại những lời quở trách thậm tệ và nghiêm khắc bởi nhà lãnh đạo trẻ kia, người sinh ra là một nhà Yogi và chưa bao giờ màng đến những con đường thấp kém, những suy nghĩ ti tiện và những truy cầu thế tục trong thế giới này.

Tôi nhận thấy rằng gần như tất cả những cây bút hiện đại phương Tây và cả những người thầy viết về chủ đề này rất thường xuyên, hoặc độc đoán, chọn lối viết cảm tính về Thần bí học (Occultism), thực trạng này đầy rẫy đến mức khi một người thực sự có tư duy tìm hiểu về những văn phẩm của họ, anh ta cảm thấy mười phần chán ghét, bài xích và hoảng hốt trước chính cái tên Thần bí học.

“Trau dồi quyền lực là một tội lỗi,” Vivekananda từng nói. Kẻ nào học Yoga và Thần bí học mà chỉ nhắm đến việc phát triển, phô diễn và thể hiện những năng lực tâm linh siêu phàm và thần thông (Siddhies) thường chôn vùi đời mình trong dục vọng và bị mắc kẹt vào quy luật của cỗ máy tâm linh và những lực tư tưởng mang tính huỷ hoại cuối cùng sẽ nghiền nát anh ta thành tro bụi. Sự tiến bộ tâm linh của anh ta bị tụt lại một quãng đường dài và anh ta buộc phải cất lại từng bước đi chậm rãi và đau đớn.

Tôi không thể lên án quá gay gắt khuynh hướng của con người hiện đại muốn “gây ấn tượng” với người khác, muốn “đánh vào tâm lý” người khác, muốn “nắm thóp tâm can” của đối phương để đạt được những thành tựu hoặc mục đích cá nhân của mình. Nếu bạn là một người như vậy, làm ơn hãy mở to đôi mắt để nhìn thấy sự ngu xuẩn nông cạn và thiên hướng thấp hèn của mình, nếu không thì cũng đừng ngạc nhiên nếu một ngày bạn chợt nhận ra mình đang đối diện với một kẻ vô lại đầy quyền lực, kẻ sẽ không ngần ngại nghiền nát bạn theo mọi cách mà hắn có thể làm.

“Gieo nhân nào gặt quả nấy.” Tiếp theo tôi sẽ giới thiệu cho bạn những điều kiện tạo nên sứ mệnh chân chính phía sau tính cách “Đắc nhân tâm”—thứ mà một khi đã chín mùi sẽ tạo ra một thánh nhân từ bất kì con người yếu đuối nào.

Quyền năng này chẳng hề là sở hữu đặc biệt và duy biệt của một số cá nhân với thiên tư vượt bực. Mọi người đều có thể huân tập nó. Nó nằm bên trong bạn và cần một sức khuấy động mạnh mẽ như là nhân tố xúc tác để thức tỉnh nó. Có những con người sinh ra đã vĩ đại; những người khác đạt được điều đó nhờ vào những sự kiện bất ngờ; hạng người thứ ba trở nên vĩ đại thông qua nỗ lực một cách thông minh và có chủ ý.

Vậy, những tác nhân nào phía sau Sức ảnh hưởng cá nhân?

Một số người nói rằng đó chính là sự kiểm soát đúng đắn năng lượng tình dục hay sự Trinh khiết chính là nguyên nhân. Những người khác nói rằng con đường thuần chay dẫn đến điều đó. Lại có người nói điều đó dựa vào năng lượng thể chất và sức mạnh tinh thần. Hạng người thứ tư tin rằng có một dòng từ trường phát ra từ cơ thể con người và ảnh hưởng đến tất cả những người bước vào “Vùng từ trường” này.

Xét đến quan điểm cuối cùng trước hết, cùng với những nhà khoa học thần kinh hàng đầu, tôi có thể nói rằng lực sống của con người khác với “lực từ trường” vì khi nói về lực từ trường ta liên hệ ngay đến nam châm. Lại nữa, theo quan sát cá nhân và những chứng minh của người khác, tôi có thể nhận định rằng mặc dù những nhân cách có “lực hút như nam châm” đã rèn luyện năng lực thể chất của họ rất gắt gao và có kỷ luật, nhưng hiếm khi nào hoặc không bao giờ thân mình vạm vỡ với khối cơ bắp cuồn cuộn có phần khó coi kia có thể phát huy ra thứ năng lực này. Không, đó hẳn phải là một thứ gì khác ngoài năng lượng thể chất và sức mạnh cơ bắp đơn thuần. Một thể hình cân đối, năng động và đầy sức sống là đủ và mọi người đều có thể đạt được.

Lại nữa, giá trị cốt lõi của một chế độ ăn không có thịt dựa vào nguyên lý rằng trái cây, các loại hạt, các loại ngũ cốc và rau xanh chứa những đặc tính phối hợp giúp xây dựng nên một sức khoẻ dẻo dai và phản xạ tốt, đem lại sức bền và năng lực tinh thần bền vững hơn những gì ‘xác chết’ động vật có thể đem lại. Vật chất cũng ảnh hưởng đến ý thức trong những giai đoạn thấp của quá trình tiến hoá hữu cơ nhưng quá trình này phần lớn bị đảo ngược hoàn toàn ngay khi sự tiến hoá CÓ Ý THỨC bắt đầu. Do đó, mặc dù chế độ thuần chay rất được khuyến khích, nhưng từ góc nhìn nghiêm khắc của khoa học đối với sự phát triển của một sinh thể đã được cải hoá, tràn đầy sức sống và năng lượng, nó vẫn không thể là một điều kiện thiết yếu trong vấn đề này. Trên thực tế, những cá nhân có ‘trường lực’ lớn nhất cũng có ‘bao tử của mình là mồ chôn động vật’ như một nhà thần kinh học mô tả.

Xét đến quan điểm cuối cùng, Con đường của Thượng Đế (Bramhacharya) hay Tinh khiết đạo, những con đường mà những người xuất gia ở Ấn Độ tu tập, mang một tầm quan trọng trong tâm linh, nếu không muốn nói là tiên quyết đối với khả năng Đắc nhân tâm. Đối với một người bình thường, tôi sẽ nói rằng: “Hãy hướng tới sự TIẾT DỤC, tinh khiết và sự kiểm soát theo hướng này.” Chẳng cần phải ‘tự hoạn’ vì đó là lãng phí nguồn lực. Thứ lực này phải càng mạnh mẽ càng tốt. Những người xuất gia ở Ấn Độ đã học cách chuyển hoá có ý thức và vô thức thứ năng lượng dục này vào trong năng lực tinh thần và tâm linh của họ, và tâm trí của họ an trú tại tầng bậc nỗ lực của tinh thần và tâm linh, nơi chẳng hề tồn tại một mảy may tính dục hay sự thô lậu. Họ đã hoàn toàn vượt thoát`,
      author: "Minh",
      category: "Kỹ năng sống",
      comments: [
        { user: "Lan", text: "Mình cũng rất thích cuốn này!" },
        { user: "Hùng", text: "Đọc xong thấy tự tin hơn hẳn." },
      ],
    },
    {
      id: 2,
      title: "Phân tích nhân vật Santiago trong Nhà Giả Kim",
      content:
        "Một hành trình đầy cảm hứng về việc theo đuổi giấc mơ và khám phá bản thân.",
      author: "Quân",
      category: "Tiểu thuyết",
      comments: [
        { user: "Mai", text: "Santiago là hình mẫu lý tưởng!" },
        { user: "Tú", text: "Mình thấy đoạn cuối hơi nhanh." },
      ],
    },
    {
      id: 3,
      title: "Tâm lý học hành vi qua cuốn 'Thuyết phục' của Robert Cialdini",
      content:
        "Sách cung cấp các nguyên tắc tâm lý giúp hiểu rõ hơn về hành vi con người.",
      author: "Linh",
      category: "Tâm lý học",
      comments: [
        { user: "Nam", text: "Nguyên tắc 'Khẳng định xã hội' rất thú vị." },
      ],
    },
  ]);

  const [selectedPostId, setSelectedPostId] = useState(null);

  const addCommentToPost = (postId, comment) => {
    setPosts((prevPosts) =>
      prevPosts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
      )
    );
  };

  const selectedPost = posts.find((p) => p.id === selectedPostId);

  const handleAddNewPost = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-4 gap-8 my-30">
      <div className="md:col-span-3 space-y-8">
        <div className="flex gap-6 border-b pb-2 text-gray-600">
          <button className="font-semibold text-blue-600 border-b-2 border-blue-600 pb-1">
            Dành cho bạn
          </button>
          <button className="hover:text-blue-600">Đánh giá cao nhất</button>
        </div>

        <div className="space-y-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer flex gap-4"
              onClick={() => setSelectedPostId(post.id)}
            >
              {/* Ảnh sách bên trái */}
              <div className="flex-shrink-0">
                <img
                  src="/book3.jpg"
                  alt="Ảnh sách"
                  className="w-40 h-40 object-cover rounded"
                />
              </div>

              {/* Nội dung bài viết bên phải */}
              <div className="flex-1">
                <h2 className="text-sm text-gray-500 mb-1">
                  {post.category.toUpperCase()}
                </h2>
                <h1 className="text-xl font-bold text-gray-800 hover:underline">
                  {post.title}
                </h1>
                <p className="text-gray-700 mt-2 line-clamp-3">
                  {post.content}
                </p>
                <div className="mt-4 text-sm text-gray-600 flex items-center gap-4">
                  <span>{post.author} • Hôm qua</span>
                  <span>👍 10 🗨️ {post.comments.length}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <aside className="space-y-8">
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">📚 Chủ đề</h3>
          <div className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <span
                key={topic}
                className="bg-gray-200 text-sm text-gray-800 px-3 py-1 rounded-full hover:bg-gray-300 cursor-pointer transition"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-2">📝 Đăng bài viết</h3>
          <p className="text-sm text-gray-600 mb-3">
            Bạn có nội dung hấp dẫn để chia sẻ? Hãy viết bài để mọi người cùng
            thảo luận!
          </p>
          <button
            onClick={() => setShowNewPostModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Viết bài mới
          </button>
        </div>
      </aside>

      {selectedPost && (
        <PostModal
          post={selectedPost}
          onClose={() => setSelectedPostId(null)}
          onAddComment={addCommentToPost}
        />
      )}

      {showNewPostModal && (
        <NewPostModal
          onClose={() => setShowNewPostModal(false)}
          onSubmit={handleAddNewPost}
          topics={topics}
          user={user}
        />
      )}
    </div>
  );
}
