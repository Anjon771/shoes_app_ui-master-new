// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // Each one walks in, meets the skin, turns over in the air and lies down
  function scene(p) {
    let n = 0; [["q1", "u", 0.0, 90, 0], ["q2", "v", 0.25, 200, 14], ["q3", "w", 0.5, 460, 28]].forEach(([g, k, s, end, dy]) => {
      const w = part(p, s, s + 0.11), f = part(p, s + 0.11, s + 0.2), x = -70 + w * 360, X = x + (end - 290) * f, y = 520 + dy - Math.sin(f * Math.PI) * 190; $(g).style.opacity = p > s + 0.005 || s === 0 ? 1 : 0; if (f >= 1) n++;
      $(g).setAttribute("transform", `translate(${X + (f >= 1 ? 0 : 0)} ${y - f * 20}) scale(.66) rotate(${-f * 450} 0 -120) `); if (f >= 1) $(g).setAttribute("transform", `translate(${end + 90} ${520 + dy}) scale(.66) rotate(-90)`);
      walk(k, f > 0 ? 0 : Math.sin(p * 190) * 28); if (f > 0) { turn(k + "l", -50 * (f < 1 ? 1 : 0.2), -124); turn(k + "r", 40 * (f < 1 ? 1 : 0), -124); turn(k + "a", f < 1 ? 160 : 140, -216); turn(k + "b", f < 1 ? -150 : 20, -216); }
    }); $("br").style.opacity = p < 0.61 ? 1 : 0; const c = part(p, 0.8, 0.88), sl = [0.11, 0.36, 0.61].reduce((m, s) => m + Math.sin(part(p, s, s + 0.06) * Math.PI), 0), px = 306 + sl * 40; $("pk").setAttribute("transform", `translate(${px} 548) rotate(${sl * 16}) scale(${1 + c * 0.7})`);
    $("cr").style.opacity = c; $("cr").setAttribute("transform", `translate(${306} ${460 - (1 - c) * 200})`); $("nu").textContent = n; $("sg").textContent = n === 3 ? "Closed" : "Fruit";
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
