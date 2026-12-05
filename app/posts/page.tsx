import { PostExplorer } from "@/components/post-explorer";
import { getAllPosts } from "@/lib/posts";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "文章",
  description: "流星的开发与逆向笔记，以及生活里的碎碎念。",
  path: "/posts/",
});

export default function PostsPage() {
  return (
    <main id="main-content" className="container interior-main">
      <div className="page-heading">
        <span className="eyebrow">文章</span>
        <h1>
          全部文章<span>。</span>
        </h1>
        <p>按日期浏览，也可以按分类或标签筛选。</p>
      </div>
      <div className="archive-layout archive-layout-full">
        <PostExplorer posts={getAllPosts()} />
      </div>
    </main>
  );
}
