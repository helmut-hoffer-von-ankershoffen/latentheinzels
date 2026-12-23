// The year in the footer: "2026" until the visitor's own clock reaches 2027, then "2026–2027", and so on. Without script the footer says 2026, which is right.
(() => {
  const spans = document.querySelectorAll(".yr");
  if (!spans.length) return;
  const show = () => {
    const now = new Date(), year = now.getFullYear(), text = year > 2026 ? "2026\u2013" + year : "2026";
    spans.forEach(s => { if (s.textContent !== text) s.textContent = text; });
    // Wake up at the next New Year's midnight (at the latest every hour, so a changed clock or a sleeping laptop is caught up).
    setTimeout(show, Math.max(1000, Math.min(new Date(year + 1, 0, 1) - now + 50, 3600000)));
  };
  show();
})();
