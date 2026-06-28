import { Github, Mail, Rss } from "lucide-react";

const text = {
  siteName: "Cazen\u7684\u4e2a\u4eba\u535a\u5ba2",
  description: "\u4e00\u4e2a\u7528\u4e8e\u5c55\u793a\u5199\u4f5c\u3001\u9879\u76ee\u548c\u601d\u8003\u8109\u7edc\u7684\u4e2a\u4eba\u7f51\u7ad9\u3002",
  author: "Cazen",
  home: "\u9996\u9875",
  about: "\u5173\u4e8e",
  articles: "\u6587\u7ae0",
  blog: "\u535a\u5ba2",
  archive: "\u5f52\u6863",
  guestbook: "\u7559\u8a00",
};

export const site = {
  name: text.siteName,
  shortName: "Cazen",
  url: "https://example.com",
  description: text.description,
  author: text.author,
  email: "1307912807@qq.com",
  nav: [
    { href: "/", label: text.home },
    { href: "/articles", label: text.articles },
    { href: "/blog", label: text.blog },
    { href: "/archive", label: text.archive },
    { href: "/guestbook", label: text.guestbook },
    { href: "/about", label: text.about },
  ],
  socials: [
    { href: "https://github.com/", label: "GitHub", tooltip: "访问 GitHub 主页", icon: Github },
    { href: "mailto:1307912807@qq.com", label: "Email", tooltip: "发送邮件给 Cazen", icon: Mail },
    { href: "/rss.xml", label: "RSS", tooltip: "订阅 RSS 更新", icon: Rss },
  ],
};
