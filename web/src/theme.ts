import { useEffect, useState } from "preact/hooks";

// Read by the inline script in index.html.
const KEY = "lyrica-theme";
// --bg in style.css, per theme.
const LIGHT_BG = "#fbf1c7";
const DARK_BG = "#282828";

/**
 * `[light, toggle]`. index.html applies the first theme before the first
 * paint: the session's choice, else the system's, which is followed until
 * the user picks one. The choice lasts for the session (`sessionStorage`).
 */
export function useTheme(): [boolean, () => void] {
  const [light, setLight] = useState(() =>
    document.documentElement.classList.contains("light"),
  );

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? LIGHT_BG : DARK_BG);
  }, [light]);

  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: light)");
    const follow = (event: MediaQueryListEvent) => {
      let theme = null;
      try {
        theme = sessionStorage.getItem(KEY);
      } catch {
        // Blocked storage: follow the system.
      }
      if (theme === null) setLight(event.matches);
    };
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);

  const toggle = () => {
    try {
      sessionStorage.setItem(KEY, light ? "dark" : "light");
    } catch {
      // Holds until reload.
    }
    setLight(!light);
  };

  return [light, toggle];
}
