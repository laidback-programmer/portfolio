export const PROJECTS_HASH = "#projects";
export const PROJECTS_LINK = `/${PROJECTS_HASH}`;

export function scrollToProjects(behavior: ScrollBehavior = "instant") {
  const { pathname, search, hash } = window.location;
  if (pathname !== "/") return false;

  const section = document.getElementById("projects");
  if (!section) return false;

  section.scrollIntoView({ block: "start", behavior });
  if (hash) window.history.replaceState(null, "", pathname + search);
  return true;
}
