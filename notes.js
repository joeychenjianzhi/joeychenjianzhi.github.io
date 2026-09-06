(function () {
  const root = document.querySelector("[data-content-browser]");
  if (!root) return;

  const list = root.querySelector("[data-content-list]");
  const categoryBar = root.querySelector("[data-content-categories]");
  const search = root.querySelector("[data-content-search]");
  const count = root.querySelector("[data-content-count]");
  const empty = root.querySelector("[data-content-empty]");
  const catalogUrl = root.dataset.catalog;
  const singular = root.dataset.singular || "item";
  const plural = root.dataset.plural || "items";
  let items = [];
  let activeCategory = "All";

  const normalize = (value) => String(value || "").toLocaleLowerCase();

  function createTag(text) {
    const tag = document.createElement("span");
    tag.className = "note-tag";
    tag.textContent = text;
    return tag;
  }

  function renderCategories() {
    const categories = ["All", ...new Set(items.map((item) => item.category).filter(Boolean))];
    categoryBar.replaceChildren();
    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "notes-category";
      button.textContent = category;
      button.setAttribute("aria-pressed", String(category === activeCategory));
      button.addEventListener("click", () => {
        activeCategory = category;
        renderCategories();
        renderItems();
      });
      categoryBar.append(button);
    });
  }

  function renderItems() {
    const query = normalize(search.value.trim());
    const filtered = items.filter((item) => {
      const inCategory = activeCategory === "All" || item.category === activeCategory;
      const haystack = normalize([
        item.title,
        item.description,
        item.category,
        ...(item.tags || []),
      ].join(" "));
      return inCategory && (!query || haystack.includes(query));
    });

    list.replaceChildren();
    filtered.forEach((item) => {
      const article = document.createElement("article");
      article.className = "note-list-item";

      const heading = document.createElement("h3");
      const link = document.createElement("a");
      link.href = item.href;
      link.textContent = item.title;
      if (item.type === "pdf") {
        link.target = "_blank";
        link.rel = "noopener";
      }
      heading.append(link);

      const description = document.createElement("p");
      description.textContent = item.description || "";

      const meta = document.createElement("div");
      meta.className = "note-list-item__meta";
      if (item.category) meta.append(createTag(item.category));
      (item.tags || []).forEach((tag) => meta.append(createTag(tag)));
      if (item.type === "html") meta.append(createTag("HTML"));
      if (item.type === "pdf") meta.append(createTag("PDF"));

      article.append(heading, description, meta);
      list.append(article);
    });

    count.textContent = filtered.length + " " + (filtered.length === 1 ? singular : plural);
    empty.hidden = filtered.length !== 0;
  }

  search.addEventListener("input", renderItems);

  fetch(catalogUrl, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Unable to load content");
      return response.json();
    })
    .then((data) => {
      items = Array.isArray(data) ? data : [];
      renderCategories();
      renderItems();
    })
    .catch(() => {
      empty.hidden = false;
      empty.textContent = "The content list could not be loaded.";
    });
})();
