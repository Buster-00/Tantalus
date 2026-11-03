/**
 * 文章数据源
 *
 * 规则：把 .md 文件放进 src/articles/ 目录即可自动被发现，
 * 文件名（不含扩展名）就是 slug，即访问地址 /articles/<slug>。
 *
 * frontmatter 格式（可选）：
 * ---
 * title: 文章标题
 * date: 2026-07-30
 * description: 一句话简介
 * tags: 标签1, 标签2
 * ---
 */

// 一次性把 articles 目录下所有 md 以纯文本形式打包进来
const modules = import.meta.glob("../articles/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function parseFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {}, content: raw };

  const data = {};
  match[1].split(/\r?\n/).forEach((line) => {
    const idx = line.indexOf(":");
    if (idx === -1) return;
    const key = line.slice(0, idx).trim();
    const value = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (key) data[key] = value;
  });

  return { data, content: match[2] };
}

function slugFromPath(path) {
  return path.split("/").pop().replace(/\.md$/, "");
}

export const articles = Object.entries(modules)
  .map(([path, raw]) => {
    const { data, content } = parseFrontmatter(raw);
    const slug = data.slug || slugFromPath(path);

    return {
      slug,
      title: data.title || slug,
      date: data.date || "",
      description: data.description || "",
      tags: data.tags
        ? data.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      content,
    };
  })
  // 按日期倒序（没有日期的排最后）
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export function getArticle(slug) {
  return articles.find((a) => a.slug === slug);
}

export function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
