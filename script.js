// ===== THEME (DARK-FIRST, charcoal & gold) =====
(function () {
  const root = document.documentElement;
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {}

  // Dark by default; a visitor who switched to light keeps their choice
  const initial = saved === "light" ? "light" : "dark";
  root.setAttribute("data-theme", initial);

  function syncIcon(theme) {
    const icon = document.querySelector("#theme-toggle i");
    if (!icon) return;
    icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
  }

  document.addEventListener("DOMContentLoaded", function () {
    // ===== RENDER PROJECT CARDS from projects-data.js =====
    // Runs first so the stagger/spotlight/filter code below sees the cards.
    // The cards are already written into the HTML by tools/build-projects.js;
    // re-render from projects-data.js so the page is always current.
    (function renderProjects() {
      const projects = window.PROJECTS || [];
      const cards = window.ProjectCards;
      if (!projects.length || !cards) return;
      const workGrid = document.getElementById("project-grid");
      const featuredGrid = document.getElementById("featured-grid");
      if (workGrid) workGrid.innerHTML = cards.workGrid(projects);
      if (featuredGrid) featuredGrid.innerHTML = cards.featured(projects);
    })();

    syncIcon(root.getAttribute("data-theme"));

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        const next =
          root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try {
          localStorage.setItem("theme", next);
        } catch (e) {}
        syncIcon(next);
      });
    }

    // ===== SCROLL PROGRESS BAR =====
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);
    function updateProgress() {
      const scrollTop = window.scrollY;
      const height =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = height > 0 ? (scrollTop / height) * 100 : 0;
      bar.style.width = pct + "%";
    }
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    // ===== NAV TEXT-ROLL HOVER (word slides up, gold copy rolls in) =====
    document.querySelectorAll(".nav-links a:not(.nav-cv)").forEach(function (a) {
      const label = a.textContent.trim();
      if (!label || a.querySelector(".roll")) return;
      a.setAttribute("aria-label", label);
      a.innerHTML =
        '<span class="roll" aria-hidden="true"><span class="roll-a">' +
        label + '</span><span class="roll-b">' + label + "</span></span>";
    });

    // ===== PAGE LOADER (gold spinning rings, once per session) =====
    try {
      if (!sessionStorage.getItem("loaderShown")) {
        sessionStorage.setItem("loaderShown", "1");
        const loader = document.createElement("div");
        loader.className = "page-loader";
        loader.setAttribute("aria-hidden", "true");
        loader.innerHTML =
          '<div class="loader-rings"><span></span><span></span></div>' +
          '<div class="loader-name">FAITH NDLOVU</div>' +
          '<div class="loader-sub">LOADING PORTFOLIO</div>' +
          '<div class="loader-bar"><span></span></div>';
        document.body.appendChild(loader);
        window.addEventListener("load", function () {
          setTimeout(function () {
            loader.classList.add("done");
            document.dispatchEvent(new Event("loader:done"));
            setTimeout(function () { loader.remove(); }, 700);
          }, 600);
        });
      }
    } catch (e) {}

    // ===== MOBILE NAV TOGGLE =====
    const menuBtn = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    if (menuBtn && navLinks) {
      const menuIcon = menuBtn.querySelector("i");
      function setMenu(open) {
        navLinks.classList.toggle("open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        if (menuIcon) menuIcon.className = open ? "fas fa-xmark" : "fas fa-bars";
      }
      menuBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setMenu(!navLinks.classList.contains("open"));
      });
      navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          setMenu(false);
        });
      });
      document.addEventListener("click", function (e) {
        if (!navLinks.contains(e.target)) setMenu(false);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setMenu(false);
      });
    }

    // ===== HERO PARALLAX GLOW (follows cursor subtly) =====
    const hero = document.querySelector(".hero");
    if (hero && window.matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("mousemove", function (e) {
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 30;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 30;
        hero.style.setProperty("--mx", x + "px");
        hero.style.setProperty("--my", y + "px");
      });
    }

    // ===== SCROLL REVEAL =====
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealEls.length) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("active");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add("active");
      });
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // ===== STARFIELD (twinkling dots behind the hero + projects band) =====
    document.querySelectorAll(".starfield").forEach(function (field) {
      const count = window.innerWidth < 600 ? 40 : 90;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.className = "star";
        const size = Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1;
        s.style.width = s.style.height = size + "px";
        s.style.left = Math.random() * 100 + "%";
        s.style.top = Math.random() * 100 + "%";
        s.style.setProperty("--d", 3 + Math.random() * 4 + "s");
        s.style.setProperty("--delay", -Math.random() * 6 + "s");
        frag.appendChild(s);
      }
      field.appendChild(frag);
    });

    // ===== STAGGERED REVEAL (children of [data-stagger] fade in one by one) =====
    const staggerGroups = document.querySelectorAll("[data-stagger]");
    staggerGroups.forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty("--i", i);
      });
    });
    function settle(group) {
      group.classList.add("active");
      // Once every child has entered, drop the delays so hovers feel instant
      const total = group.children.length * 90 + 800;
      setTimeout(function () {
        group.classList.add("settled");
      }, total);
    }
    if ("IntersectionObserver" in window && !reduceMotion) {
      const staggerObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              settle(entry.target);
              staggerObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      staggerGroups.forEach(function (g) {
        staggerObserver.observe(g);
      });
    } else {
      staggerGroups.forEach(settle);
    }

    // ===== COUNT-UP STATS =====
    const counters = document.querySelectorAll("[data-count]");
    function countUp(el) {
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reduceMotion || target <= 1) {
        el.textContent = target;
        return;
      }
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target);
        if (p < 1) requestAnimationFrame(tick);
      }
      el.textContent = "0";
      requestAnimationFrame(tick);
    }
    if ("IntersectionObserver" in window && counters.length) {
      const counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              countUp(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach(function (c) {
        counterObserver.observe(c);
      });
    }

    // ===== TYPING EFFECT (hero role rotator) =====
    const typed = document.getElementById("typed");
    if (typed && !reduceMotion) {
      const words = (typed.getAttribute("data-words") || "")
        .split("|")
        .filter(Boolean);
      let wordIndex = 0;
      let charIndex = words[0] ? words[0].length : 0;
      let deleting = true;
      function typeStep() {
        if (deleting) {
          charIndex--;
          if (charIndex <= 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
          }
        } else {
          charIndex++;
        }
        const current = words[wordIndex];
        typed.textContent = current.slice(0, Math.max(charIndex, 0));
        let delay = deleting ? 45 : 85;
        if (!deleting && charIndex === current.length) {
          deleting = true;
          delay = 1800;
        }
        if (!deleting && charIndex === 0) delay = 300;
        setTimeout(typeStep, delay);
      }
      if (words.length > 1) setTimeout(typeStep, 2200);
    }

    // ===== SPOTLIGHT CARDS (glow follows the cursor) =====
    if (window.matchMedia("(pointer: fine)").matches) {
      document.querySelectorAll(".spotlight").forEach(function (card) {
        card.addEventListener("pointermove", function (e) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--sx", e.clientX - r.left + "px");
          card.style.setProperty("--sy", e.clientY - r.top + "px");
        });
      });
    }

    // ===== BACK TO TOP =====
    const topBtn = document.createElement("button");
    topBtn.className = "back-to-top";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(topBtn);
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
    window.addEventListener(
      "scroll",
      function () {
        topBtn.classList.toggle("show", window.scrollY > 600);
      },
      { passive: true }
    );

    // ===== PROJECT FILTERING (Work page) =====
    const filterBtns = document.querySelectorAll(".filter-btn");
    const projectCols = document.querySelectorAll(".project-col");
    if (filterBtns.length && projectCols.length) {
      const emptyMsg = document.getElementById("filter-empty");

      // Show how many projects sit in each category
      filterBtns.forEach(function (btn) {
        const f = btn.getAttribute("data-filter");
        const n = Array.prototype.filter.call(projectCols, function (col) {
          return f === "all" || col.getAttribute("data-category").split(" ").indexOf(f) !== -1;
        }).length;
        const c = btn.querySelector(".count");
        if (c) c.textContent = n;
      });

      function applyFilter(f) {
        let shown = 0;
        projectCols.forEach(function (col) {
          const match =
            f === "all" || col.getAttribute("data-category").split(" ").indexOf(f) !== -1;
          if (match) {
            shown++;
            col.classList.remove("is-hidden");
            requestAnimationFrame(function () {
              col.classList.remove("is-hiding");
            });
          } else {
            col.classList.add("is-hiding");
            setTimeout(function () {
              if (col.classList.contains("is-hiding")) col.classList.add("is-hidden");
            }, reduceMotion ? 0 : 300);
          }
        });
        if (emptyMsg) emptyMsg.hidden = shown > 0;
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          filterBtns.forEach(function (b) {
            b.classList.remove("active");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-pressed", "true");
          applyFilter(btn.getAttribute("data-filter"));
        });
      });
    }

    // ===== LIVE GITHUB FEED (Work page) =====
    const repoBox = document.getElementById("github-repos");
    if (repoBox) {
      const user = repoBox.getAttribute("data-user");
      const langColors = {
        JavaScript: "#f1e05a",
        TypeScript: "#3178c6",
        PHP: "#4F5D95",
        Dart: "#00B4AB",
        HTML: "#e34c26",
        CSS: "#563d7c",
        Blade: "#f7523f",
        Python: "#3572A5",
      };
      function esc(s) {
        const d = document.createElement("div");
        d.textContent = s == null ? "" : String(s);
        return d.innerHTML;
      }
      function timeAgo(iso) {
        const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
        if (days < 1) return "today";
        if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
        const months = Math.floor(days / 30);
        if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
        const years = Math.floor(months / 12);
        return years + (years === 1 ? " year ago" : " years ago");
      }
      fetch("https://api.github.com/users/" + encodeURIComponent(user) + "/repos?per_page=100&sort=pushed")
        .then(function (r) {
          if (!r.ok) throw new Error("GitHub " + r.status);
          return r.json();
        })
        .then(function (repos) {
          const list = repos
            .filter(function (r) {
              return !r.fork && (window.HIDDEN_REPO_IDS || []).indexOf(r.id) === -1;
            })
            .slice(0, 6);
          if (!list.length) throw new Error("empty");
          repoBox.innerHTML = list
            .map(function (r) {
              const lang = r.language
                ? '<span><span class="lang-dot" style="background:' +
                  (langColors[r.language] || "#94a3b8") +
                  '"></span>' + esc(r.language) + "</span>"
                : "";
              const live = r.homepage
                ? '<span><i class="fas fa-globe"></i> Live site</span>'
                : "";
              return (
                '<div class="col-lg-4 col-md-6"><a class="repo-card" href="' +
                esc(r.html_url) +
                '" target="_blank" rel="noopener"><h3><i class="fas fa-book-bookmark"></i>' +
                esc(r.name) +
                "</h3><p>" +
                esc(r.description || "No description yet — click to view the code.") +
                '</p><div class="repo-meta">' +
                lang +
                '<span><i class="fas fa-star"></i> ' +
                esc(r.stargazers_count) +
                '</span><span><i class="fas fa-clock-rotate-left"></i> ' +
                esc(timeAgo(r.pushed_at)) +
                "</span>" +
                live +
                "</div></a></div>"
              );
            })
            .join("");
        })
        .catch(function () {
          repoBox.innerHTML =
            '<div class="col-12 text-center github-error">Couldn\'t load repositories right now — ' +
            '<a href="https://github.com/' + esc(user) + '" target="_blank" rel="noopener">see them on GitHub</a>.</div>';
        });
    }

    // ===== SCROLL SPY (home page): highlight the nav item for the section in view =====
    (function scrollSpy() {
      const links = document.querySelectorAll('.nav-links a[href^="#"][data-nav]');
      if (!links.length) return;
      const byKey = {};
      links.forEach(function (a) {
        byKey[a.getAttribute("data-nav")] = a.parentElement;
      });
      const sections = [
        ["home", document.getElementById("top")],
        ["about", document.getElementById("about")],
        ["projects", document.getElementById("projects")],
        ["skills", document.getElementById("skills")],
        ["experience", document.getElementById("experience")],
        ["contact", document.getElementById("contact")],
      ].filter(function (s) { return s[1]; });
      function update() {
        const y = window.scrollY + window.innerHeight * 0.35;
        let current = "home";
        sections.forEach(function (s) {
          if (s[1].offsetTop <= y) current = s[0];
        });
        // "Projects" in the nav opens the full projects page, but still lights up here
        const projectsLink = document.querySelector('.nav-links a[data-nav="projects"]');
        Object.keys(byKey).forEach(function (k) {
          byKey[k].classList.toggle("active", k === current);
        });
        if (projectsLink) projectsLink.parentElement.classList.toggle("active", current === "projects");
      }
      window.addEventListener("scroll", update, { passive: true });
      update();
    })();

    // ===== "HIRE ME" LINKS: pre-fill the contact form's subject =====
    document.querySelectorAll("a[data-subject]").forEach(function (link) {
      link.addEventListener("click", function () {
        const subject = document.querySelector('#contact-form [name="subject"]');
        if (subject) subject.value = link.getAttribute("data-subject");
        if (subject && subject.tagName === "SELECT" && !subject.value) subject.selectedIndex = 0;
        const message = document.querySelector('#contact-form textarea[name="message"]');
        if (message) setTimeout(function () { message.focus({ preventScroll: true }); }, 600);
      });
    });

    // ===== CONTACT FORM (submits to Formspree) =====
    const form = document.getElementById("contact-form");
    if (form) {
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const status = document.getElementById("form-status");
        const btn = form.querySelector('button[type="submit"]');
        const original = btn ? btn.innerHTML : "";

        function showStatus(message, isError) {
          if (!status) return;
          status.textContent = message;
          status.classList.toggle("error", !!isError);
          status.classList.add("show");
        }

        if (btn) {
          btn.disabled = true;
          btn.textContent = "Sending…";
        }

        try {
          const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: { Accept: "application/json" },
          });

          if (response.ok) {
            showStatus(
              "Thank you! Your message has been sent — I'll get back to you soon.",
              false
            );
            form.reset();
          } else {
            const data = await response.json().catch(function () {
              return {};
            });
            const msg =
              data.errors && data.errors.length
                ? data.errors.map(function (er) {
                    return er.message;
                  }).join(", ")
                : "Sorry, something went wrong. Please try again or email me directly.";
            showStatus(msg, true);
          }
        } catch (err) {
          showStatus(
            "Network error — please try again or email me directly at nfaithlubelihle@gmail.com.",
            true
          );
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = original;
          }
        }
      });
    }
  });
})();

// =========================================================
// MOTION — hero intro, word-by-word headings, magnetic
// buttons, image wipes and scroll parallax.
// Runs after the main setup above (so project cards exist).
// Skipped entirely for visitors who prefer reduced motion.
// =========================================================
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.addEventListener("DOMContentLoaded", function () {
    const root = document.documentElement;
    root.classList.add("motion");
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    // ----- Split a heading into masked words that slide up -----
    // Plain text is split per word; inline elements (like the gold
    // .gradient-text span) move as one piece so their gradient survives.
    function splitWords(el) {
      if (el.dataset.split) return;
      el.dataset.split = "1";
      const label = el.textContent.replace(/\s+/g, " ").trim();
      const pieces = [];
      Array.prototype.slice.call(el.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) pieces.push(document.createTextNode(" "));
            else pieces.push(part);
          });
        } else if (node.nodeType === 1) {
          pieces.push(node);
        }
      });
      el.textContent = "";
      let i = 0;
      pieces.forEach(function (p) {
        if (p.nodeType === 3) { el.appendChild(p); return; }
        const mask = document.createElement("span");
        mask.className = "w";
        mask.setAttribute("aria-hidden", "true");
        const inner = document.createElement("span");
        inner.className = "wi";
        inner.style.setProperty("--wi", i++);
        if (typeof p === "string") inner.textContent = p;
        else inner.appendChild(p);
        mask.appendChild(inner);
        el.appendChild(mask);
      });
      el.setAttribute("aria-label", label);
    }

    // ----- Hero intro sequence -----
    const heroTitle = document.querySelector(".hero-title");
    if (heroTitle) splitWords(heroTitle);
    function playIntro() {
      root.classList.add("intro-play");
    }
    if (document.querySelector(".page-loader")) {
      document.addEventListener("loader:done", playIntro, { once: true });
      setTimeout(playIntro, 4000); // safety net
    } else {
      requestAnimationFrame(function () { requestAnimationFrame(playIntro); });
    }

    // ----- Section headings: words rise when scrolled into view -----
    const headings = Array.prototype.filter.call(
      document.querySelectorAll("main h2, main h1:not(.hero-title)"),
      function (h) {
        return !h.classList.contains("gradient-text") && !h.closest(".hero");
      }
    );
    headings.forEach(function (h) {
      splitWords(h);
      h.classList.add("split-heading");
    });

    // ----- Image wipes: project screenshots + about photos -----
    // The wipe is clipped shut, and Chrome treats a fully clipped element as
    // never intersecting, so we watch its parent and flag the image from there.
    const wipes = document.querySelectorAll(".work-image");
    wipes.forEach(function (w) { w.classList.add("wipe"); });

    const inView = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const t = entry.target;
            (t._wipe || t).classList.add("in");
            inView.unobserve(t);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    headings.forEach(function (h) { inView.observe(h); });
    wipes.forEach(function (w) {
      const watch = w.parentElement || w;
      watch._wipe = w;
      inView.observe(watch);
    });

    // ----- Magnetic buttons (pull gently toward the cursor) -----
    if (finePointer) {
      document
        .querySelectorAll(".btn-branding, .btn-branding-outline, .nav-cv, .theme-toggle, .hero-meta a, .social-links a")
        .forEach(function (btn) {
          btn.classList.add("magnetic");
          btn.addEventListener("mousemove", function (e) {
            const r = btn.getBoundingClientRect();
            const x = (e.clientX - r.left - r.width / 2) * 0.25;
            const y = (e.clientY - r.top - r.height / 2) * 0.35;
            btn.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
          });
          btn.addEventListener("mouseleave", function () {
            btn.style.translate = "0px 0px";
          });
        });
    }

    // ----- Scroll parallax: hero photo drifts, copy lifts away -----
    const layers = [
      { el: document.querySelector(".hero-visual"), speed: -0.12 },
      { el: document.querySelector(".hero-copy"), speed: 0.08 },
    ].filter(function (l) { return l.el; });
    if (layers.length) {
      let ticking = false;
      function parallax() {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          layers.forEach(function (l) {
            l.el.style.translate = "0 " + (y * l.speed).toFixed(1) + "px";
          });
        }
        ticking = false;
      }
      window.addEventListener(
        "scroll",
        function () {
          if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
        },
        { passive: true }
      );
    }
  });
})();

// =========================================================
// HOME PAGE WIDGETS + NAV PILL
// Skills tabs, pressure text, tilt cards, code-window typing,
// WhatsApp send, and the sliding gold pill behind the nav links.
// =========================================================
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  document.addEventListener("DOMContentLoaded", function () {
    // ----- Sliding gold pill behind the nav links (desktop) -----
    const navList = document.getElementById("nav-links");
    if (navList) {
      const pill = document.createElement("span");
      pill.className = "nav-indicator";
      pill.setAttribute("aria-hidden", "true");
      navList.prepend(pill);
      navList.classList.add("has-indicator");
      let hovering = null;
      function moveTo(a) {
        if (!a || window.innerWidth <= 768) { pill.style.opacity = "0"; return; }
        const l = navList.getBoundingClientRect();
        const r = a.getBoundingClientRect();
        pill.style.opacity = "1";
        pill.style.width = r.width + "px";
        pill.style.height = r.height + "px";
        pill.style.transform = "translate(" + (r.left - l.left) + "px," + (r.top - l.top) + "px)";
      }
      function activeLink() {
        return navList.querySelector("li.active > a:not(.nav-cv)");
      }
      navList.querySelectorAll("li > a:not(.nav-cv)").forEach(function (a) {
        a.addEventListener("mouseenter", function () { hovering = a; moveTo(a); });
      });
      navList.addEventListener("mouseleave", function () { hovering = null; moveTo(activeLink()); });
      let raf = 0;
      function sync() {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () { if (!hovering) moveTo(activeLink()); });
      }
      window.addEventListener("scroll", sync, { passive: true });
      window.addEventListener("resize", sync);
      window.addEventListener("load", sync);
      sync();
    }

    // ----- Skills: tabs, rows (counted from projects-data.js) and tiles -----
    const tabsBox = document.querySelector(".rf-tabs");
    const rowsBox = document.getElementById("skill-rows");
    const tilesBox = document.getElementById("skill-tiles");
    if (tabsBox && rowsBox && tilesBox) {
      const projects = window.PROJECTS || [];
      function count(aliases, special) {
        if (special === "code") return projects.filter(function (p) { return p.code; }).length;
        if (!aliases || !aliases.length) return null;
        return projects.filter(function (p) {
          return (p.tags || []).some(function (t) { return aliases.indexOf(t) !== -1; });
        }).length;
      }
      // [label, icon class, tags that count as using it, special rule]
      const groups = [
        ["Frontend", [
          ["JavaScript", "devicon-javascript-plain", ["JavaScript"]],
          ["React", "devicon-react-original", ["React", "React 19"]],
          ["HTML5", "devicon-html5-plain", ["HTML"]],
          ["CSS3", "devicon-css3-plain", ["CSS"]],
          ["Tailwind CSS", "devicon-tailwindcss-original", ["Tailwind CSS"]],
          ["TypeScript", "devicon-typescript-plain", ["TypeScript"]],
        ]],
        ["Backend", [
          ["PHP", "devicon-php-plain", ["PHP", "Laravel", "Laravel 13", "Livewire"]],
          ["Laravel", "devicon-laravel-original", ["Laravel", "Laravel 13"]],
          ["Node.js", "devicon-nodejs-plain", ["Node.js"]],
          ["Express", "devicon-express-original", ["Express", "Express 5"]],
          ["REST APIs", "fas fa-plug", ["REST API", "API"]],
        ]],
        ["Mobile", [
          ["Flutter", "devicon-flutter-plain", ["Flutter"]],
          ["Dart", "devicon-dart-plain", ["Dart"]],
          ["React Native", "devicon-react-original", ["React Native"]],
          ["Expo", "fas fa-mobile-screen-button", ["Expo"]],
        ]],
        ["Databases & Tools", [
          ["MySQL", "devicon-mysql-plain", ["MySQL"]],
          ["SQLite", "devicon-sqlite-plain", ["SQLite"]],
          ["PostgreSQL", "devicon-postgresql-plain", ["PostgreSQL", "Supabase"]],
          ["Git", "devicon-git-plain", null, "code"],
          ["GitHub", "devicon-github-original", null, "code"],
          ["Postman", "devicon-postman-plain", null],
        ]],
        ["Engineering", [
          ["Testing", "fas fa-vial", ["PHPUnit", "Supertest", "Node test runner"]],
          ["Database Design", "fas fa-diagram-project", ["MySQL", "SQLite", "PostgreSQL", "Supabase"]],
          ["API Integration", "fas fa-plug", ["REST API", "API", "AI API"]],
          ["Responsive Design", "fas fa-display", ["Responsive", "Tailwind CSS", "CSS"]],
        ]],
      ];
      const max = Math.max.apply(null, groups.reduce(function (all, g) {
        return all.concat(g[1].map(function (it) { return count(it[2], it[3]) || 0; }));
      }, [1]));

      function esc(s) { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

      // Tiles: every skill once, tagged with its group
      const seen = {};
      let tilesHtml = "";
      groups.forEach(function (g, gi) {
        g[1].forEach(function (it) {
          const key = it[0];
          if (seen[key]) { seen[key].push(gi); return; }
          seen[key] = [gi];
        });
      });
      groups.forEach(function (g) {
        g[1].forEach(function (it) {
          if (seen[it[0]] === "done") return;
          tilesHtml += '<div class="rf-tile" data-groups="' + seen[it[0]].join(" ") + '"><i class="' + it[1] + '"></i><span>' + esc(it[0]) + "</span></div>";
          seen[it[0]] = "done";
        });
      });
      tilesBox.innerHTML = tilesHtml;

      tabsBox.innerHTML = groups.map(function (g, i) {
        return '<button type="button" class="rf-tab" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + esc(g[0]) + "</button>";
      }).join("");

      function show(i) {
        tabsBox.querySelectorAll(".rf-tab").forEach(function (b) {
          b.setAttribute("aria-selected", String(+b.getAttribute("data-i") === i));
        });
        rowsBox.innerHTML = groups[i][1].map(function (it, n) {
          const c = count(it[2], it[3]);
          const label = c == null ? "—" : c + (c === 1 ? " project" : " projects");
          const w = c == null ? 0 : Math.max(0.06, c / max);
          return '<div class="rf-skill-row" style="--i:' + n + '"><div class="rf-skill-top"><strong>' + esc(it[0]) +
            "</strong><small>" + label + '</small></div><div class="rf-bar"><span style="--w:' + w.toFixed(3) + '"></span></div></div>';
        }).join("");
        tilesBox.classList.add("has-focus");
        tilesBox.querySelectorAll(".rf-tile").forEach(function (t) {
          t.classList.toggle("is-on", t.getAttribute("data-groups").split(" ").indexOf(String(i)) !== -1);
        });
      }
      tabsBox.addEventListener("click", function (e) {
        const b = e.target.closest(".rf-tab");
        if (b) show(+b.getAttribute("data-i"));
      });
      // Draw the bars when the section first scrolls into view
      const skillsSection = document.getElementById("skills");
      if ("IntersectionObserver" in window && skillsSection && !reduce) {
        const io = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { show(0); io.disconnect(); }
        }, { threshold: 0.25 });
        io.observe(skillsSection);
      } else {
        show(0);
      }
    }

    // ----- Pressure text: letters swell as the cursor gets close -----
    document.querySelectorAll("[data-pressure]").forEach(function (box) {
      const text = box.getAttribute("data-pressure");
      box.innerHTML = text.split("").map(function (ch) {
        return "<span>" + (ch === " " ? "&nbsp;" : ch) + "</span>";
      }).join("");
      const spans = Array.prototype.slice.call(box.children);
      function fit() {
        const w = box.clientWidth - (parseFloat(getComputedStyle(box).paddingLeft) || 0) * 2;
        const h = box.clientHeight;
        const big = box.classList.contains("rf-pressure-big");
        if (big) box.style.height = "";
        const size = Math.min((big ? box.clientHeight : h) * 1.05, w / (spans.length * 0.62));
        box.style.fontSize = size + "px";
        // The big footer word: shrink its box to the letters so there's no empty band
        if (big) box.style.height = Math.round(size * 1.1) + "px";
      }
      fit();
      window.addEventListener("resize", fit);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

      if (reduce || !fine) {
        spans.forEach(function (s) { s.style.fontVariationSettings = '"wght" 700, "wdth" 100'; });
        return;
      }
      const mouse = { x: 0, y: 0 };
      const cur = { x: 0, y: 0 };
      function center() {
        const r = box.getBoundingClientRect();
        mouse.x = cur.x = r.left + r.width / 2;
        mouse.y = cur.y = r.top + r.height / 2;
      }
      center();
      window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
      let visible = false;
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) loop();
      }).observe(box);
      function loop() {
        if (!visible) return;
        cur.x += (mouse.x - cur.x) / 12;
        cur.y += (mouse.y - cur.y) / 12;
        const maxDist = box.getBoundingClientRect().width / 2;
        spans.forEach(function (s) {
          const r = s.getBoundingClientRect();
          const d = Math.hypot(cur.x - (r.left + r.width / 2), cur.y - (r.top + r.height / 2));
          const t = Math.max(0, 1 - d / maxDist);
          const wght = Math.round(150 + 750 * t);
          const wdth = Math.round(40 + 111 * t);
          s.style.fontVariationSettings = '"wght" ' + wght + ', "wdth" ' + wdth;
        });
        requestAnimationFrame(loop);
      }
    });

    // ----- Tilt cards -----
    if (fine && !reduce) {
      document.querySelectorAll(".tilt-card").forEach(function (card) {
        card.addEventListener("pointermove", function (e) {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
          card.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        });
        card.addEventListener("pointerleave", function () {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      });
    }

    // ----- Code window: lines appear one by one after the intro -----
    const code = document.querySelector(".rf-code code");
    if (code && !reduce) {
      const caret = code.querySelector(".rf-caret");
      if (caret) caret.remove();
      code.innerHTML = code.innerHTML.split("\n").map(function (line) {
        return '<span class="code-line">' + line + "</span>";
      }).join("\n");
      const lines = code.querySelectorAll(".code-line");
      function typeLines() {
        let i = 0;
        (function next() {
          if (i >= lines.length) return;
          lines[i].classList.add("on");
          if (caret) lines[i].appendChild(caret);
          i++;
          setTimeout(next, i === 1 ? 350 : 170);
        })();
      }
      const root = document.documentElement;
      if (root.classList.contains("intro-play")) setTimeout(typeLines, 900);
      else {
        const mo = new MutationObserver(function () {
          if (root.classList.contains("intro-play")) { mo.disconnect(); setTimeout(typeLines, 1100); }
        });
        mo.observe(root, { attributes: true, attributeFilter: ["class"] });
      }
    }

    // ----- "Send on WhatsApp": carry the form contents into the chat -----
    const wa = document.getElementById("wa-send");
    const form = document.getElementById("contact-form");
    if (wa && form) {
      wa.addEventListener("click", function () {
        const f = function (n) { const el = form.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ""; };
        const parts = ["Hi Faith,"];
        if (f("name")) parts.push("I'm " + f("name") + (f("email") ? " (" + f("email") + ")" : "") + ".");
        if (f("subject")) parts.push("Topic: " + f("subject") + ".");
        if (f("message")) parts.push(f("message"));
        wa.href = "https://wa.me/263784968456?text=" + encodeURIComponent(parts.join(" "));
      });
    }
  });
})();
