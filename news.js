(() => {
  "use strict";

  const section = document.getElementById("news-section");
  const feed = document.getElementById("news-feed");
  const status = document.getElementById("news-status");
  const count = document.getElementById("news-count");
  const genres = {
    music: { label: "音楽", icon: "music" },
    update: { label: "更新", icon: "update" },
    info: { label: "お知らせ", icon: "info" },
    event: { label: "イベント", icon: "event" }
  };
  const dateFormat = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  let entries = [];
  let loaded = false;
  let timer;
  let hasShownEntries = false;
  const articles = new Map();

  loadNews();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) renderNews();
  });
  window.addEventListener("focus", renderNews);

  function parseDate(value) {
    if (typeof value !== "string") return NaN;
    let normalized = value.trim().replace(" ", "T");
    const calendar = normalized.match(/^(\d{4})-(\d{2})-(\d{2})(?:T|$)/);
    if (!calendar) return NaN;
    const [year, month, day] = calendar.slice(1).map(Number);
    const check = new Date(Date.UTC(year, month - 1, day));
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return NaN;
    if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) normalized += "T00:00:00+09:00";
    else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(normalized)) normalized += "+09:00";
    return Date.parse(normalized);
  }

  async function loadNews() {
    try {
      let data;
      if (location.protocol === "file:") {
        data = JSON.parse(document.getElementById("news-fallback")?.textContent || "null");
      } else {
        const response = await fetch("news.json", { cache: "no-store" });
        if (!response.ok) throw new Error(`News: ${response.status}`);
        data = await response.json();
      }
      if (!Array.isArray(data)) throw new Error("News must be an array");
      entries = data.flatMap((item, index) => {
        const timestamp = parseDate(item?.date);
        if (!Number.isFinite(timestamp) || typeof item?.title !== "string" || !item.title.trim()) return [];
        const genre = Object.hasOwn(genres, item.genre) ? item.genre : "info";
        const lines = Array.isArray(item.content) ? item.content.filter(line => typeof line === "string")
          : typeof item.content === "string" ? item.content.split(/\r?\n/) : [];
        return [{ key: String(index), genre, title: item.title, timestamp, lines }];
      }).sort((a, b) => b.timestamp - a.timestamp || Number(a.key) - Number(b.key));
      loaded = true;
      renderNews();
    } catch {
      status.hidden = false;
      status.textContent = "ニュースを読み込めませんでした。";
      feed.hidden = true;
      count.textContent = "";
    } finally {
      section.setAttribute("aria-busy", "false");
    }
  }

  function renderNews() {
    if (!loaded) return;
    clearTimeout(timer);
    const now = Date.now();
    const visible = entries.filter(item => item.timestamp <= now);
    const firstDisplay = !hasShownEntries;
    const previousTop = feed.scrollTop;
    const previousFirst = feed.firstElementChild;
    const previousOffset = previousFirst?.getBoundingClientRect().top;
    const visibleKeys = new Set(visible.map(item => item.key));
    for (const child of [...feed.children]) {
      if (!visibleKeys.has(child.dataset.newsKey)) child.remove();
    }
    visible.forEach((item, index) => {
      if (!articles.has(item.key)) articles.set(item.key, createArticle(item, firstDisplay && index === 0));
      const article = articles.get(item.key);
      if (feed.children[index] !== article) feed.insertBefore(article, feed.children[index] || null);
    });
    if (previousTop > 0 && previousFirst?.isConnected) {
      feed.scrollTop = previousTop + previousFirst.getBoundingClientRect().top - previousOffset;
    }
    hasShownEntries ||= visible.length > 0;
    feed.hidden = visible.length === 0;
    status.hidden = visible.length > 0;
    status.textContent = "現在のお知らせはありません。";
    const countText = `${visible.length}件`;
    if (count.textContent !== countText) count.textContent = countText;
    const future = entries.filter(item => item.timestamp > now);
    if (future.length) {
      const next = Math.min(...future.map(item => item.timestamp));
      timer = setTimeout(renderNews, Math.min(next - now + 25, 60000));
    }
  }

  function createArticle(item, open) {
    const article = document.createElement("article");
    article.className = `news-item news-${item.genre}`;
    article.dataset.newsKey = item.key;
    const details = document.createElement("details");
    details.open = open;
    const summary = document.createElement("summary");
    summary.className = "news-summary";
    const icon = document.createElement("img");
    icon.className = "news-icon";
    icon.src = `icons/news/${genres[item.genre].icon}.svg`;
    icon.alt = genres[item.genre].label;
    icon.width = icon.height = 20;
    const time = document.createElement("time");
    time.className = "news-date";
    time.dateTime = new Date(item.timestamp).toISOString();
    const parts = Object.fromEntries(dateFormat.formatToParts(item.timestamp).map(part => [part.type, part.value]));
    time.textContent = `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
    time.title = `${time.textContent}（日本時間）`;
    const title = document.createElement("span");
    title.className = "news-title";
    title.textContent = item.title;
    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2");
    chevron.setAttribute("stroke-linecap", "round");
    chevron.setAttribute("stroke-linejoin", "round");
    chevron.setAttribute("aria-hidden", "true");
    chevron.classList.add("news-chevron");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "m6 9 6 6 6-6");
    chevron.appendChild(path);
    summary.append(time, icon, title, chevron);
    const body = document.createElement("div");
    body.className = "news-content";
    for (const text of item.lines) {
      const line = document.createElement("p");
      const match = text.trim().match(/^\[([^\]\r\n]+)\]\s+(https?:\/\/\S+)$/i);
      let url;
      if (match) {
        try { url = new URL(match[2]); } catch { /* Invalid links remain plain text. */ }
      }
      if (url && ["http:", "https:"].includes(url.protocol)) {
        const link = document.createElement("a");
        link.href = url.href;
        link.textContent = match[1];
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        line.appendChild(link);
      } else {
        line.textContent = text;
      }
      body.appendChild(line);
    }
    details.append(summary, body);
    article.appendChild(details);
    return article;
  }
})();
