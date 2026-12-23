// When the site's question about Google Analytics may be seen in the night: after ten seconds or the first scroll, never over the cover, never in the movie.
// The question, its answer and everything of Google are analytics.js' own. Where that is not loaded (the private preview), the answer is only kept here.
(() => {
  const box = document.querySelector(".consent");
  if (!box) return;
  const root = document.documentElement;
  const KEY = "stay-close-asked"; // the preview only
  const live = Boolean(document.querySelector('script[src*="/analytics.js"]'));
  let ready = false;
  const show = () => {
    const cover = document.querySelector(".t00 .ways")?.getBoundingClientRect();
    root.classList.toggle("may-ask", ready && !root.classList.contains("films") && !(cover && cover.bottom > 0));
  };
  const begin = () => { if (ready) return; ready = true; show(); };
  setTimeout(begin, 10000);
  for (const type of ["wheel", "touchmove"]) addEventListener(type, begin, { once: true, passive: true });
  addEventListener("scroll", show, { passive: true });
  setInterval(show, 700);
  if (live) return;
  let answer = null;
  try { answer = localStorage.getItem(KEY); } catch { /* it asks again next time */ }
  box.hidden = Boolean(answer);
  for (const button of box.querySelectorAll("button")) button.addEventListener("click", () => { box.hidden = true; try { localStorage.setItem(KEY, "1"); } catch { /* as above */ } });
})();
