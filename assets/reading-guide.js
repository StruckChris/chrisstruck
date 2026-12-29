// The article links use normal fragments. Scrolling only changes the guide,
// so it leaves preprint filters and Research Connections links intact.
(() => {
  const guide = document.querySelector(".reading-guide");
  const links = [...guide.querySelectorAll("a")];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  const picker = document.createElement("select");
  picker.setAttribute("aria-label", "Jump to section");
  for (const link of links) {
    picker.add(new Option(link.textContent, link.hash));
  }
  picker.addEventListener("change", () => {
    links[picker.selectedIndex].click();
  });
  guide.append(picker);

  let current = -1;
  let pending = false;
  function update() {
    pending = false;
    const distance = document.documentElement.scrollHeight - innerHeight;
    const fraction = distance > 0 ? Math.max(0, Math.min(scrollY / distance, 1)) : 0;
    guide.style.setProperty("--progress", fraction);

    const marker = Math.max(95, innerHeight * 0.22);
    let index = 0;
    for (let i = 1; i < targets.length; i++) {
      if (targets[i].getBoundingClientRect().top > marker) break;
      index = i;
    }
    // Several short sections can share the last screen. Honor the one
    // the visitor chose even when the browser cannot scroll it to the top.
    if (distance > 0 && distance - scrollY <= 1) {
      const chosen = links.findIndex(link => link.hash === location.hash);
      index = chosen > 0 && targets[chosen].getBoundingClientRect().top >= -1
        ? chosen : links.length - 1;
    }
    if (index === current) return;
    if (current >= 0) links[current].removeAttribute("aria-current");
    current = index;
    const active = links[index];
    active.setAttribute("aria-current", "location");
    picker.selectedIndex = index;
    if (guide.scrollHeight > guide.clientHeight) {
      const row = active.getBoundingClientRect();
      const frame = guide.getBoundingClientRect();
      if (row.top < frame.top) guide.scrollTop += row.top - frame.top;
      if (row.bottom > frame.bottom) guide.scrollTop += row.bottom - frame.bottom;
    }
  }

  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(document.body);
  update();
})();
