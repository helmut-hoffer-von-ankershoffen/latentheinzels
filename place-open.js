// A city's own address (/dreaming-of-electric-snow/berlin/): the album's page, open at that city. Whoever comes with a #part gets that.
(() => {
  const place = !location.hash && document.getElementById(document.body.dataset.place || "");
  if (!place) return;
  history.scrollRestoration = "manual";
  const go = () => place.scrollIntoView({ behavior: "instant", block: "start" });
  go();
  addEventListener("load", go, { once: true }); // the pictures above have their room by then
})();
