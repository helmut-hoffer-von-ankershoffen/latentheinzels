// An address that has moved. The seconds (?t=93) and the part (#berlin) go with the visitor.
(() => {
  const to = document.documentElement.dataset.to;
  if (to) location.replace(to + location.search + location.hash);
})();
