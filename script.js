
// Change these settings to personalize your portfolio.
const GITHUB_USERNAME = "janncasseyjasmin01-hash";
const CUSTOM_PROFILE_PHOTO = "/profile.jpg";

const githubProfile = "https://github.com/" + encodeURIComponent(GITHUB_USERNAME);
const githubApi = "https://api.github.com/users/" + encodeURIComponent(GITHUB_USERNAME);

document.querySelectorAll("[data-github-profile]").forEach(link => link.href = githubProfile);
document.querySelectorAll("[data-github-repos]").forEach(link => link.href = githubProfile + "?tab=repositories");
document.querySelectorAll("[data-github-name]").forEach(label => label.textContent = GITHUB_USERNAME);

document.getElementById("year").textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-button");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
  navLinks.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
}

menuButton.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});

// Use your custom profile picture.
const photo = document.getElementById("profile-photo");

photo.addEventListener("load", () => {
  photo.hidden = false;
});

photo.addEventListener("error", () => {
  photo.hidden = true;
});

photo.src = CUSTOM_PROFILE_PHOTO;

const repoGrid = document.getElementById("repo-grid");
const status = document.getElementById("github-status");
const refresh = document.getElementById("refresh-repos");

function showMessage(message) {
  const box = document.createElement("div");
  box.className = "status-box";
  box.textContent = message;
  repoGrid.replaceChildren(box);
}

function renderRepository(repo) {
  const card = document.createElement("article");
  card.className = "repo-card";

  const title = document.createElement("h3");
  title.textContent = repo.name.replace(/[-_]/g, " ");

  const description = document.createElement("p");
  description.textContent = repo.description || "View this repository on GitHub.";

  const meta = document.createElement("div");
  meta.className = "repo-meta";

  const language = document.createElement("span");
  language.textContent = repo.language ? "● " + repo.language : "Public repository";

  const stars = document.createElement("span");
  stars.textContent = "☆ " + repo.stargazers_count;

  meta.append(language, stars);

  const link = document.createElement("a");
  link.className = "text-link";
  link.href = githubProfile + "/" + encodeURIComponent(repo.name);
  link.textContent = "View code ↗";
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  card.append(title, description, meta, link);

  return card;
}

async function loadRepositories() {
  refresh.disabled = true;
  repoGrid.setAttribute("aria-busy", "true");
  status.textContent = "Loading public repositories…";

  showMessage("Fetching the latest projects from GitHub…");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(
      githubApi + "/repos?sort=pushed&direction=desc&per_page=30&type=owner",
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal
      }
    );

    if (!response.ok) throw new Error("GitHub response: " + response.status);

    const repositories = await response.json();

    if (!Array.isArray(repositories)) throw new Error("Invalid response");

    const latest = repositories
      .filter(repo => !repo.fork && !repo.archived)
      .slice(0, 6);

    if (!latest.length) {
      status.textContent = "No recent original public repositories found.";
      showMessage("Visit my GitHub profile to explore all my public repositories.");
    } else {
      repoGrid.replaceChildren(...latest.map(renderRepository));
      status.textContent = "Showing " + latest.length + " recent public repositories";
    }

  } catch (error) {
    status.textContent = "GitHub is temporarily unavailable.";
    showMessage("I couldn't load the repositories right now. Try Refresh or select All repositories to view them directly on GitHub.");

  } finally {
    clearTimeout(timeout);
    repoGrid.setAttribute("aria-busy", "false");
    refresh.disabled = false;
  }
}

refresh.addEventListener("click", loadRepositories);
loadRepositories();
