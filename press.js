// The press page: one press copies the list of tracks.
const button = document.querySelector(".copy");
if (button && navigator.clipboard) {
  button.hidden = false;
  const word = button.textContent;
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(document.getElementById("tracks").textContent);
    button.textContent = button.dataset.copied;
    setTimeout(() => { button.textContent = word; }, 4000);
  });
}
