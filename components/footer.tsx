import { site } from "@/lib/site";
import { Icon, MeteorMark } from "./icons";
import { RssSubscribe } from "./rss-subscribe";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-signature">
          <MeteorMark size={22} />
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
        </div>
        <div className="footer-links">
          <RssSubscribe />
          <a href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub <Icon name="arrowUpRight" size={12} />
          </a>
          <a href="#top">回到顶部 ↑</a>
        </div>
      </div>
    </footer>
  );
}
