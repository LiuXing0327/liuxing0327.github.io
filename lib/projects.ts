export type Project = {
  slug: string;
  title: string;
  description: string;
  category: string;
  status: string;
  tags: string[];
  icon?: string;
  href: string;
};

export const projects: Project[] = [
  {
    slug: "liuxing-daily",
    title: "醒悟",
    description: "一个 免费、开源、无广告 的 Material 3 风格本地日记应用",
    category: "工具",
    status: "维护中",
    tags: ["Android", "Material you"],
    icon: "/wake-app-icon.png",
    href: "/projects/liuxing-daily/",
  },
];
