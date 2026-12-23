// The address on a photograph (photo.js): /13/?t=93 is the movie at this second. It stands in the head of the fourteen nights, before anything is drawn, and leaves no
// step in the history. Where the movie is, the build has written into data-to. Without ?t=, or with a part of the page behind #, the address stays what it is.
(() => {
  const { to } = document.currentScript.dataset;
  if (!to || location.hash.length > 1 || !/[?&]t=\d/.test(location.search)) return;
  document.documentElement.style.display = "none"; // the page of the night does not flash up meanwhile
  location.replace(to + location.search);
})();
