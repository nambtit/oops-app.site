// The live pictures in "One flow, four moves": each part's tile from the film (film/stage/tiles.js, styled by
// tiles.css), looping every 2.4 s while the card is on screen, and held at one moment for reduced motion. Each card
// is a 400x225 box of tiles scaled to the card's width; "kind:rows" in data-tiles draws a taller tile with that many
// rows (the clipboard history). Without the film's scripts the cards stay empty.
(function () {
  "use strict";
  if (typeof TILE_VIS === "undefined") return;
  var holders = [].slice.call(document.querySelectorAll(".flow-vis"));
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var onScreen = false;
  var running = false;

  holders.forEach(function (holder) {
    holder.innerHTML = '<div class="flow-vis-in">' + holder.dataset.tiles.split(" ").map(function (tile) {
      var parts = tile.split(":");
      var rows = parts[1] ? ' data-rows="' + parts[1] + '" style="height:' + (16 + parts[1] * 30) + 'px"' : "";
      return '<div class="vis" data-kind="' + parts[0] + '"' + rows + "></div>";
    }).join("") + "</div>";
  });

  function fit() {
    holders.forEach(function (holder) { holder.firstChild.style.transform = "scale(" + holder.clientWidth / 400 + ")"; });
  }

  /** Draws every card at `now` (ms); tiles in one card are offset so they do not move in step. */
  function draw(now) {
    holders.forEach(function (holder) {
      holder.querySelectorAll(".vis").forEach(function (vis, i) {
        var u = still ? 0.6 : ((now / 1000 + i * 0.8) / 2.4) % 1;
        var html = TILE_VIS[vis.dataset.kind](u, vis.dataset.rows ? Number(vis.dataset.rows) : undefined);
        if (vis.__html !== html) { vis.innerHTML = html; vis.__html = html; }
      });
    });
  }

  function loop(now) {
    draw(now);
    if (onScreen) requestAnimationFrame(loop); else running = false;
  }

  fit();
  draw(performance.now());
  addEventListener("resize", fit);
  if (still || !("IntersectionObserver" in window)) return;
  // Loops only while the flow section is on screen.
  new IntersectionObserver(function (entries) {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen && !running) { running = true; requestAnimationFrame(loop); }
  }).observe(document.querySelector(".flow"));
})();
