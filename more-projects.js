(() => {
  "use strict";

  const API_URL = "https://api.github.com/users/YashAkYT/repos?per_page=100&sort=updated";
  const FALLBACK_URL = "https://github.com/YashAkYT?tab=repositories";
  const PORTFOLIO_REPO = "yashakyt.github.io";
  const status = document.getElementById("repo-status");
  const fallback = document.getElementById("repo-fallback");
  const grid = document.getElementById("repo-grid");

  function makeRepositoryCard(repository) {
    const card = document.createElement("article");
    card.className = "repo-card";

    const title = document.createElement("h2");
    title.textContent = repository.name;

    const description = document.createElement("p");
    description.textContent = repository.description || "No description provided.";

    const link = document.createElement("a");
    link.href = repository.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(document.createTextNode("View repository"));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(arrow);

    card.append(title, description, link);
    return card;
  }

  function useFallback() {
    grid.replaceChildren();
    fallback.hidden = false;
    status.textContent = "Couldn't load the public repositories. Opening GitHub…";
    window.setTimeout(() => window.location.assign(FALLBACK_URL), 2200);
  }

  async function loadRepositories() {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);

    try {
      const response = await fetch(API_URL, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("The response did not contain a repository list");

      const repositories = data.filter(repository => {
        if (!repository || typeof repository.name !== "string" || typeof repository.html_url !== "string") return false;
        const isYashOwned = repository.owner?.login?.toLowerCase() === "yashakyt";
        const isPortfolio = repository.name.toLowerCase() === PORTFOLIO_REPO;
        return isYashOwned && !repository.fork && !isPortfolio && repository.html_url.startsWith("https://github.com/");
      });

      if (repositories.length === 0) throw new Error("No usable repositories were returned");

      grid.replaceChildren(...repositories.map(makeRepositoryCard));
      status.textContent = `${repositories.length} public repositories`;
      fallback.hidden = true;
    } catch (error) {
      console.warn("Could not load GitHub repositories:", error);
      useFallback();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  loadRepositories();
})();
