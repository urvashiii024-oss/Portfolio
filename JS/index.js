/* ============================================================
   Portfolio — Interactive Folder interactions
   ============================================================ */

(function () {
    "use strict";

    /* ---------- Scroll reveal ---------- */

    var revealEls = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

        revealEls.forEach(function (el) { observer.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add("visible"); });
    }

    /* ---------- Folder tabs ---------- */

    var tabs = document.querySelectorAll(".folder-tab");
    var panels = document.querySelectorAll(".folder-panel");

    function activateTab(tab) {
        var target = tab.getAttribute("data-panel");
        tabs.forEach(function (t) {
            var isActive = t === tab;
            t.classList.toggle("active", isActive);
            t.setAttribute("aria-selected", isActive ? "true" : "false");
        });
        panels.forEach(function (p) {
            p.classList.toggle("active", p.id === target);
        });
        // smooth scroll folder into view when triggered from nav
        document.getElementById("folders").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () { activateTab(tab); });
    });

    // nav links can deep-link to a specific folder
    document.querySelectorAll("[data-tab]").forEach(function (link) {
        link.addEventListener("click", function () {
            var tab = document.querySelector('.folder-tab[data-panel="' + link.getAttribute("data-tab") + '"]');
            if (tab) activateTab(tab);
        });
    });

    /* ---------- Draggable stickers ---------- */

    document.querySelectorAll(".float-sticker").forEach(function (sticker) {
        var startX = 0, startY = 0, baseX = 0, baseY = 0, dragging = false, moved = false;

        sticker.addEventListener("pointerdown", function (e) {
            dragging = true;
            sticker.classList.add("dragging");
            sticker.setPointerCapture(e.pointerId);
            var transform = sticker.style.transform || "";
            var match = transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
            baseX = match ? parseFloat(match[1]) : 0;
            baseY = match ? parseFloat(match[2]) : 0;
            startX = e.clientX;
            startY = e.clientY;
            e.preventDefault();
        });

        sticker.addEventListener("pointermove", function (e) {
            if (!dragging) return;
            var dx = e.clientX - startX;
            var dy = e.clientY - startY;
            if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
            sticker.style.transform = "translate(" + (baseX + dx) + "px," + (baseY + dy) + "px)";
        });

        function endDrag() {
            dragging = false;
            sticker.classList.remove("dragging");
        }

        sticker.addEventListener("pointerup", endDrag);
        sticker.addEventListener("pointercancel", endDrag);

        sticker.addEventListener("click", function () {
            if (moved) { moved = false; return; }
            sticker.style.animation = "none";
            void sticker.offsetWidth;
            sticker.style.animation = "";
        });
    });

    /* ---------- Case study modal ---------- */

    var PROJECTS = {
        editorial: {
            title: "Editorial Story",
            cat: "photography · editorial design",
            desc: "A photo-led editorial essay about memory and place — shot, designed, and sequenced end to end. Every frame was art-directed, from moodboard to final layout.",
            media: [
                { type: "img", src: "images/thumbs/editorial.png", label: "Spread 01" },
                { type: "img", src: "images/thumbs/feature-story.png", label: "Feature Story" },
                { type: "img", src: "images/thumbs/interview.png", label: "Interview Story" }
            ]
        },
        portraits: {
            title: "Portraits",
            cat: "portrait series · black & white",
            desc: "A personal series of black-and-white portraits — strangers who became friends, friends who became stories. Shot on film and digital, sequenced like a contact sheet.",
            media: [
                { type: "img", src: "images/thumbs/portraits.png", label: "Portrait Series" },
                { type: "img", src: "images/thumbs/self-portraits.png", label: "Self Portraits" }
            ]
        },
        product: {
            title: "Product",
            cat: "branding · packaging",
            desc: "Identity and packaging system for a small-batch goods label — logo, palette, typography, and shelf-ready packaging design.",
            media: [
                { type: "img", src: "images/thumbs/product.png", label: "Product Identity" },
                { type: "img", src: "images/thumbs/moodboard.png", label: "Moodboard" }
            ]
        },
        fashion: {
            title: "Fashion",
            cat: "editorial · styling",
            desc: "A fashion editorial exploring silhouette and shadow — direction, styling, and sequencing from mood to magazine spread.",
            media: [
                { type: "img", src: "images/thumbs/Fashion.png", label: "Fashion Editorial" },
                { type: "img", src: "images/thumbs/narrative.png", label: "Narrative Frames" }
            ]
        },
        bts1: {
            title: "Behind the Scenes 01",
            cat: "video · shoot diary",
            desc: "First diary entry from the latest production — raw on-set moments, lighting setups, and the beautiful chaos of a real shoot day.",
            media: [
                { type: "video", src: "videos/bts1.MP4", label: "BTS One" }
            ]
        },
        bts2: {
            title: "Behind the Scenes 02",
            cat: "video · lighting & set",
            desc: "Lighting tests and set builds — the unglamorous, essential work that makes the final frames look effortless.",
            media: [
                { type: "video", src: "videos/bts2.MP4", label: "BTS Two" }
            ]
        },
        bts3: {
            title: "Behind the Scenes 03",
            cat: "video · creator moments",
            desc: "Creator moments and honest cuts — bloopers, candids, and the stuff that never makes the final edit but makes the best content.",
            media: [
                { type: "video", src: "videos/bts3.MP4", label: "BTS Three" }
            ]
        },
        line: {
            title: "Urvashi — The Line",
            cat: "video · personal short film",
            desc: "A personal short film project — an experiment in visual storytelling and pacing, cut and graded end to end.",
            media: [
                { type: "video", src: "videos/Urvashi-%20The%20line.mp4", label: "The Line" },
                { type: "video", src: "videos/MSU.mp4", label: "MSU" }
            ]
        }
    };

    var modal = document.getElementById("projectModal");
    var modalTitle = document.getElementById("modalTitle");
    var modalCat = document.getElementById("modalCat");
    var modalDesc = document.getElementById("modalDesc");
    var modalVisual = document.getElementById("modalVisual");
    var modalClose = document.getElementById("modalClose");

    function openProject(key) {
        var p = PROJECTS[key];
        if (!p) return;
        modalTitle.textContent = p.title;
        modalCat.textContent = p.cat;
        modalDesc.textContent = p.desc;
        modalVisual.innerHTML = p.media.map(function (m) {
            var media = m.type === "video"
                ? '<video class="mv-media" src="' + m.src + '" controls playsinline preload="metadata"></video>'
                : '<img class="mv-media" src="' + m.src + '" alt="' + m.label + '">';
            return '<div class="mv-wrap">' + media + '<span class="mv-label">' + m.label + "</span></div>";
        }).join("");
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeProject() {
        modal.classList.remove("open");
        document.body.style.overflow = "";
    }

    document.querySelectorAll(".work-card, .reel-card").forEach(function (card) {
        card.addEventListener("click", function () {
            openProject(card.getAttribute("data-project"));
        });
        card.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openProject(card.getAttribute("data-project"));
            }
        });
    });

    modalClose.addEventListener("click", closeProject);
    modal.addEventListener("click", function (e) {
        if (e.target === modal) closeProject();
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeProject();
    });

    /* ---------- Contact form (demo) ---------- */

    var form = document.getElementById("contactForm");
    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var btn = form.querySelector(".send-btn");
            var original = btn.textContent;
            btn.textContent = "Sent! 💌";
            setTimeout(function () {
                btn.textContent = original;
                form.reset();
            }, 2000);
        });
    }
})();
