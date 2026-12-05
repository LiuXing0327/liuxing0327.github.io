import Link from "next/link";
import { MeteorMark, Icon } from "@/components/icons";

export default function NotFound() {
  return (
    <main id="main-content" className="container not-found">
      <MeteorMark size={80} />
      <span className="eyebrow">404</span>
      <h1>页面不存在。</h1>
      <p>检查一下网址，或返回首页继续浏览。</p>
      <Link href="/" className="button button-primary">
        首页
        <Icon name="arrow" size={17} />
      </Link>
    </main>
  );
}
