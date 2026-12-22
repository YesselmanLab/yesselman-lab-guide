/* Yesselman Lab RNA Mapping Guide: shared code for every page.
   Plain JavaScript, no libraries, no build step. Each page adds its own figures below this file. */
(function () {
  "use strict";
  var H = (window.H = {});

  /* ---------- the pages (one place to rename a page or change the order) ---------- */
  H.PAGES = [
    { id: "basics", file: "basics.html", nav: "Basics", t: "Basics", d: "How a chain of four letters folds into a shape, and how a chemical called DMS reads that shape." },
    { id: "workflow", file: "workflow.html", nav: "Workflow", t: "The workflow", d: "From ordered DNA to one number per base: the five stages, and two days at the bench." },
    { id: "data", file: "data.html", nav: "Data", t: "Reading the data", d: "How reads become reactivity, why more reads are steadier, and how a titration gives a binding strength." },
    { id: "robot", file: "robot.html", nav: "Robot", t: "The robot", d: "The Opentrons Flex: its deck, its tools, how we test it, and the safety rules." },
    { id: "claude", file: "claude.html", nav: "Claude", t: "Working with Claude", d: "How we use Claude Code and a folder of notes for code, analysis and learning, and the rules that go with it." },
    { id: "start", file: "start.html", nav: "First days", t: "Starting in the lab", d: "What to finish before lab work, your first weeks, and who to ask." },
    { id: "people", file: "people.html", nav: "People", t: "People", d: "Who is in the lab, what each person works on, and who to ask about what." },
    { id: "words", file: "words.html", nav: "Words", t: "Words", d: "Every special word on this site, in one list." }
  ];

  /* ---------- small helpers ---------- */
  var NS = "http://www.w3.org/2000/svg";
  H.el = function (tag, attrs, text) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs) { if (attrs[k] !== undefined && attrs[k] !== null) { e.setAttribute(k, attrs[k]); } }
    if (text !== undefined) { e.textContent = text; }
    return e;
  };
  H.h = function (tag, attrs, html) {
    var e = document.createElement(tag), k;
    for (k in attrs) { if (attrs[k] !== undefined && attrs[k] !== null) { e.setAttribute(k, attrs[k]); } }
    if (html !== undefined) { e.innerHTML = html; }
    return e;
  };
  H.clear = function (node) { while (node.firstChild) { node.removeChild(node.firstChild); } };
  H.$ = function (id) { return document.getElementById(id); };
  H.all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  H.fmt = function (n) { return n.toLocaleString("en-US"); };
  H.press = function (node, fn) {
    node.addEventListener("click", fn);
    node.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fn(ev); }
    });
  };
  H.shuffle = function (arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  H.calm = function () { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /* icons: drawn here once, one stroke weight */
  var I = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  H.ICON = {
    arrow: I('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>'),
    up: I('<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>'),
    down: I('<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>'),
    keep: I('<path d="M6 4h12v16l-6-4-6 4z"/>'),
    warn: I('<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><path d="M12 18h.01"/>'),
    draft: I('<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13 7l4 4"/>'),
    hand: I('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 10V8.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 11v-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-4.6-2.5L4.5 15a1.5 1.5 0 0 1 2.4-1.8L9 15"/>'),
    turn: I('<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>'),
    out: I('<path d="M14 5h5v5"/><path d="M19 5l-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>'),
    sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'),
    moon: I('<path d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z"/>')
  };
  H.NAME = "Yesselman Lab RNA Mapping Guide";
  H.LAB = "https://yesselmanlab.com/";
  var LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 30V17M20 30V17" stroke="#eef1f7" stroke-width="2.4" stroke-linecap="round"/><path d="M12 24h8M12 19.5h8" stroke="#6f7ba0" stroke-width="1.6" stroke-dasharray="2 2"/><circle cx="16" cy="10" r="7.2" fill="none" stroke="#eef1f7" stroke-width="2.4"/><circle cx="21.6" cy="5.4" r="3.6" fill="#ffc21a" stroke="#0d1220" stroke-width="1.4"/></svg>';

  /* ---------- masthead, rail, next links, footer ---------- */
  function here() { return document.body.getAttribute("data-page") || "home"; }
  function renderMast() {
    var host = H.$("mast"); if (!host) { return; }
    var id = here();
    var links = H.PAGES.map(function (p) {
      return '<a href="' + p.file + '"' + (p.id === id ? ' aria-current="page"' : "") + ">" + p.nav + "</a>";
    }).join("");
    host.className = "mast";
    host.innerHTML = '<a class="skip" href="#main">Skip to the content</a><div class="mast-in">' +
      '<a class="brand" href="index.html"' + (id === "home" ? ' aria-current="page"' : "") + ">" + LOGO + '<span class="brand-t"><b>Yesselman Lab</b><i>RNA Mapping Guide</i></span></a>' +
      '<nav class="nav" aria-label="Sections">' + links + "</nav>" +
      '<button class="theme" id="theme" type="button" aria-pressed="false" aria-label="Switch to the dark theme"></button></div>';
  }
  function renderRail() {
    var host = H.$("rail"), art = document.querySelector(".prose"); if (!host || !art) { return; }
    var heads = H.all("h2", art); if (heads.length < 2) { host.style.display = "none"; return; }
    var html = "<p>On this page</p><ol>";
    heads.forEach(function (h, i) {
      if (!h.id) { h.id = "s" + (i + 1); }
      html += '<li><a href="#' + h.id + '">' + h.textContent + "</a></li>";
    });
    host.innerHTML = html + "</ol>";
    host.setAttribute("aria-label", "On this page");
    if (!("IntersectionObserver" in window)) { return; }
    var links = H.all("a", host), seen = {};
    function mark() {
      var cur = 0, i;
      for (i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top < window.innerHeight * 0.35) { cur = i; } }
      links.forEach(function (a, k) { a.classList.toggle("here", k === cur); });
    }
    var io = new IntersectionObserver(mark, { rootMargin: "-120px 0px -60% 0px", threshold: [0, 1] });
    heads.forEach(function (h) { io.observe(h); seen[h.id] = true; });
    window.addEventListener("scroll", mark, { passive: true });
    mark();
  }
  function renderNext() {
    var host = H.$("next"); if (!host) { return; }
    var id = here(), k = -1;
    H.PAGES.forEach(function (p, i) { if (p.id === id) { k = i; } });
    var prev = H.PAGES[k - 1], next = H.PAGES[k + 1];
    host.className = "next"; host.setAttribute("aria-label", "Other sections");
    host.innerHTML =
      (prev ? '<a href="' + prev.file + '"><small>Before this</small><span>' + prev.t + "</span></a>" : '<a href="index.html"><small>Back to</small><span>The home page</span></a>') +
      (next ? '<a class="fwd" href="' + next.file + '"><small>A good one to read next</small><span>' + next.t + "</span></a>" : '<a class="fwd" href="index.html"><small>Back to</small><span>The home page</span></a>');
  }
  function renderFoot() {
    var host = H.$("foot"); if (!host) { return; }
    host.className = "foot"; host.setAttribute("role", "contentinfo");
    host.innerHTML = '<div class="foot-in"><div><p><b>' + H.NAME + "</b></p>" +
      "<p>Written by Justin Leong for new members of the Yesselman Lab, Department of Chemistry, University of Nebraska-Lincoln.</p>" +
      '<p><a class="lablink" href="' + H.LAB + '" target="_blank" rel="noopener">The Yesselman Lab website' + H.ICON.out + "</a></p>" +
      "<p>Numbers in the teaching figures are made up to show a pattern, and are labelled so. They are not lab data.</p></div>" +
      "<ul>" + H.PAGES.map(function (p) { return '<li><a href="' + p.file + '">' + p.t + "</a></li>"; }).join("") + "</ul></div>";
  }
  function renderNotes() {
    [["keep", "keep"], ["safety", "warn"], ["draft", "draft"]].forEach(function (pair) {
      H.all("." + pair[0]).forEach(function (n) {
        if (n.firstElementChild && n.firstElementChild.tagName.toLowerCase() === "svg") { return; }
        n.insertAdjacentHTML("afterbegin", H.ICON[pair[1]]);
      });
    });
    H.all(".more, .contents a").forEach(function (a) { if (!a.querySelector("svg")) { a.insertAdjacentHTML("beforeend", H.ICON.arrow); } });
  }

  /* ---------- segmented control: H.seg(node, fn) calls fn(value) when an option is pressed ---------- */
  H.seg = function (node, fn) {
    var btns = H.all("button", node);
    var ind = H.h("span", { "class": "ind", "aria-hidden": "true" });
    node.insertBefore(ind, node.firstChild);
    function place() {
      var b = node.querySelector('button[aria-pressed="true"]'); if (!b) { return; }
      ind.style.width = b.offsetWidth + "px"; ind.style.height = b.offsetHeight + "px";
      ind.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
    }
    function pick(v, quiet) {
      btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === v ? "true" : "false"); });
      place(); if (!quiet) { fn(v); }
    }
    btns.forEach(function (b) {
      b.type = "button";
      b.addEventListener("click", function () { pick(b.getAttribute("data-v")); });
    });
    ind.style.transition = "none"; place();
    requestAnimationFrame(function () { requestAnimationFrame(function () { ind.style.transition = ""; }); });
    window.addEventListener("resize", place);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(place); }
    return { pick: pick, place: place };
  };

  /* ---------- questions with a reason for every answer. No scores, nothing saved. ---------- */
  /* qs: [{ q: "question", a: [["option", "why it is right or wrong"], ...], r: indexOfRightOption }] */
  H.quiz = function (hostId, qs) {
    var host = H.$(hostId); if (!host) { return; }
    host.innerHTML = "";
    qs.forEach(function (Q) {
      var fs = H.h("fieldset", { "class": "q" });
      fs.appendChild(H.h("legend", {}, Q.q));
      var fb = H.h("p", { "class": "fb", "aria-live": "polite" });
      var order = H.shuffle(Q.a.map(function (_, i) { return i; })), buttons = [];
      order.forEach(function (ai, shown) {
        var b = H.h("button", { type: "button", "class": "opt" }, '<span class="k">' + "ABCD".charAt(shown) + "</span><span>" + Q.a[ai][0] + "</span>");
        b.addEventListener("click", function () {
          buttons.forEach(function (x) { x.disabled = true; });
          if (ai === Q.r) {
            b.classList.add("right");
            fb.className = "fb ok"; fb.innerHTML = '<span class="v">Correct.</span> ' + Q.a[ai][1];
          } else {
            b.classList.add("wrong"); buttons[order.indexOf(Q.r)].classList.add("right");
            fb.className = "fb no";
            fb.innerHTML = '<span class="v">Not quite.</span> ' + Q.a[ai][1] + " The answer is " + "ABCD".charAt(order.indexOf(Q.r)) + ". " + Q.a[Q.r][1];
          }
        });
        buttons.push(b); fs.appendChild(b);
      });
      fs.appendChild(fb); host.appendChild(fs);
    });
  };

  /* ---------- words: one list, used by the Words page and by the dotted words in the text ---------- */
  H.WORDS = {
    "8-channel pipette": "A pipette with 8 tips in a row. It fills one column of a 96-well plate in one move.",
    "adapter": "A known DNA sequence added to both ends of a library molecule so that the sequencer can hold it and read it.",
    "agent": "An AI program that does a task in several steps on its own: it reads files, runs commands, checks the result and carries on, while you direct and review.",
    "barcode": "A short known DNA sequence added to each sample during reverse transcription. It lets us pool samples in one sequencing run and separate them afterwards.",
    "base": "One of the four units of RNA: A (adenine), C (cytosine), G (guanine) and U (uracil).",
    "base pair": "Two bases held together by hydrogen bonds: G with C, and A with U.",
    "binomial sampling noise": "The change in a measured fraction that comes only from counting a limited number of reads.",
    "BME": "Beta-mercaptoethanol. It destroys leftover DMS and so stops the reaction. Toxic. Fume hood only.",
    "bp": "Base pairs. The unit of length for double-stranded DNA.",
    "cDNA": "DNA copied from RNA by a reverse transcriptase.",
    "chimera": "A PCR product that joins parts of two different molecules. It forms when a half-finished copy carries on along a different molecule in a later cycle.",
    "column": "A small tube with a material inside that RNA or DNA sticks to. Used to purify a sample: bind, wash, dry, release. Also called a spin column.",
    "chemical mapping": "Using a chemical that reacts with exposed bases to learn which parts of an RNA are paired or protected.",
    "Claude Code": "A version of the AI assistant Claude that works inside a folder on your computer: it can read the files, write and run code, and use git.",
    "commit": "A saved snapshot of the files in a git repository, with a short message that says what changed.",
    "deck": "The work surface of the robot, divided into slots A1 to D4.",
    "demultiplexing": "Sorting reads by barcode so that each read goes back to its sample.",
    "dissociation constant": "Written Kd. The ligand concentration at which half of the RNA is bound. Smaller means tighter binding.",
    "DNase": "An enzyme that cuts DNA and leaves RNA alone.",
    "EDTA": "A chemical that binds metal ions such as magnesium. Enzymes that need magnesium stop working when EDTA is present.",
    "Elution Buffer": "A weak buffer used to release DNA from a column and to store it. It contains EDTA.",
    "enzyme": "A protein that carries out one chemical reaction, such as copying DNA or cutting it.",
    "filter tip": "A pipette tip with a filter inside. The filter stops liquid and vapour from reaching the inside of the pipette.",
    "fume hood": "A ventilated cabinet that pulls air away from you. Toxic chemicals such as DMS and BME are only opened inside it.",
    "gel": "A slab of jelly-like material that separates DNA or RNA by size when a current runs through it. Short pieces move further.",
    "DNA": "The molecule that stores a cell's instructions. Two strands, built from A, C, G and T.",
    "RNA": "A molecule copied from DNA, built from A, C, G and U. Usually one strand, which can fold back on itself into a shape.",
    "protein": "A large folded molecule that does much of the work in a cell. Enzymes are proteins.",
    "hydrogen bond": "A weak attraction between two molecules, or two parts of one. Two or three of them hold a base pair together.",
    "strand": "One chain of bases. DNA usually has two strands side by side, RNA usually one.",
    "DMS": "Dimethyl sulfate. A chemical that adds a methyl group to unpaired A and C. Toxic and a suspected carcinogen.",
    "E-stop": "Emergency stop button. Pressing it stops the robot arm at once. For emergencies only.",
    "flow cell": "The glass slide inside the sequencer on which the DNA is copied and read.",
    "git": "A program that keeps every saved version of a folder of files, so that changes can be reviewed and undone.",
    "GitHub": "A website that stores git repositories online, so that several people can work on the same files.",
    "gripper": "The tool on the robot arm that picks up and moves plates.",
    "hairpin": "A stem closed by a loop: the RNA chain folds back and pairs with itself.",
    "Kd": "Dissociation constant. The ligand concentration at which half of the RNA is bound. Smaller means tighter binding.",
    "labware": "Anything that sits on the deck and holds liquid or tips: plates, reservoirs, tip racks.",
    "Labware Position Check": "A guided routine in which the robot learns the exact position of each piece of labware.",
    "library": "The final DNA sample that goes on the sequencer.",
    "ligand": "A small molecule that binds to an RNA.",
    "Magnetic Block": "A block of magnets on the robot's deck. A plate placed on it has its magnetic beads pulled to the walls of the wells.",
    "loop": "A stretch of unpaired bases that closes a stem.",
    "magnetic beads": "Tiny beads that RNA or DNA sticks to. A magnet holds them while the liquid is removed.",
    "Markdown": "Plain text with a few simple marks, such as # for a heading. Notes written this way open in any program.",
    "methyl group": "One carbon with three hydrogens (CH3). DMS attaches one to a base.",
    "mutation": "A position in a read where the base differs from the known sequence.",
    "mutational profiling": "Reading chemical changes on RNA as mutations in the cDNA.",
    "nt": "Nucleotides. The unit of length for a single strand of RNA or DNA: one nucleotide carries one base.",
    "Obsidian": "A free note-taking program. Its notes are plain Markdown files in a normal folder on your computer, called a vault.",
    "PCR": "Polymerase chain reaction. It copies DNA many times.",
    "PCR duplicate": "One of many reads that all come from the same original molecule, copied by PCR. Duplicates look like extra data but carry no new information.",
    "primer": "A short piece of DNA that tells a copying enzyme where to start.",
    "protection footprint": "A local drop in reactivity where a ligand covers the RNA.",
    "Q5": "The DNA-copying enzyme used in our PCR. It checks its own work, so it makes few mistakes.",
    "Qubit": "An instrument that measures the concentration of DNA or RNA from the light of a dye that binds to it.",
    "Python": "The programming language used for the robot's protocols and for our data analysis.",
    "quench": "To stop a reaction by destroying the reagent.",
    "reactivity": "Reads with a mutation at a position, divided by the reads that cover that position.",
    "read": "The sequence of one DNA molecule, as reported by the sequencer.",
    "repository": "A folder of files tracked by git. Often shortened to repo.",
    "RNase": "An enzyme that cuts RNA. RNases are on skin and on surfaces, which is why RNA work needs gloves and clean tips.",
    "reverse transcription": "Copying RNA into DNA with a reverse transcriptase enzyme. Often written RT.",
    "secondary structure": "Which bases of an RNA are paired with which.",
    "sequence": "The order of the bases in an RNA or DNA, written from the 5' end to the 3' end.",
    "simulate": "To run a robot protocol on a computer with no robot attached. It catches many mistakes before anything moves.",
    "stem": "A stretch of base pairs in a row.",
    "T7 promoter": "A short DNA sequence that T7 RNA polymerase binds to start making RNA.",
    "T7 RNA polymerase": "The enzyme that copies DNA into RNA in the transcription stage. It starts only at a T7 promoter.",
    "Temperature Module": "A block on the robot's deck that holds a plate at a set temperature, for example to keep reagents cold.",
    "template": "The strand that a copying enzyme reads while it builds the new strand.",
    "Testing Mode": "A setting of the robot protocol for first runs. It shortens the long waits, so that the moves can be checked quickly.",
    "TGIRT": "The reverse transcriptase used in our method. Where a base carries a DMS mark, it writes a wrong base and keeps going.",
    "tip rack": "A box that holds 96 pipette tips in the same grid as a 96-well plate, so that the robot can pick them up.",
    "terminal": "A window where you type commands for the computer as text.",
    "thermocycler": "A machine that heats and cools tubes or plates on a programme.",
    "titration": "The same measurement repeated at a series of ligand concentrations.",
    "transcription": "Copying DNA into RNA with an RNA polymerase.",
    "vault": "A folder of notes opened in Obsidian.",
    "water run": "A test run of a robot step with water in place of every reagent.",
    "weighing test": "A check of the robot's pipetting: it dispenses water onto a balance, and the weight shows whether the volume is right."
  };
  function lookup(word) {
    var k, w = word.toLowerCase();
    for (k in H.WORDS) { if (k.toLowerCase() === w) { return [k, H.WORDS[k]]; } }
    return null;
  }
  var pop = null, popFor = null;
  function closePop() {
    if (pop) { pop.remove(); pop = null; }
    if (popFor) { popFor.setAttribute("aria-expanded", "false"); popFor = null; }
  }
  function initTerms() {
    H.all("button.term").forEach(function (b) {
      var found = lookup(b.getAttribute("data-term") || b.textContent.trim());
      if (!found) { return; }
      b.type = "button"; b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (popFor === b) { closePop(); return; }
        closePop();
        pop = H.h("div", { "class": "pop", role: "note" }, "<b>" + found[0] + "</b>" + found[1]);
        document.body.appendChild(pop);
        var r = b.getBoundingClientRect(), w = pop.offsetWidth;
        var left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left));
        pop.style.left = (left + window.scrollX) + "px";
        pop.style.top = (r.bottom + window.scrollY + 8) + "px";
        pop.style.setProperty("--ox", Math.max(12, r.left - left + r.width / 2) + "px");
        popFor = b; b.setAttribute("aria-expanded", "true");
      });
    });
    document.addEventListener("click", closePop);
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { closePop(); } });
    window.addEventListener("resize", closePop);
  }

  /* ---------- the teaching hairpin ---------- */
  /* 16 bases: a stem of 5 base pairs and a loop of 6. Positions count from 0, as in the lab's data. */
  var seq = "GGCACAACAUAGUGCC".split("");
  var pairs = { 0: 15, 1: 14, 2: 13, 3: 12, 4: 11, 15: 0, 14: 1, 13: 2, 12: 3, 11: 4 };
  var pos = [];
  (function () {
    var i, cx = 160, cy = 92, R = 58, a0 = 121, step = 298 / 7, a;
    for (i = 0; i < 5; i++) { pos[i] = { x: 130, y: 302 - i * 40 }; pos[15 - i] = { x: 190, y: 302 - i * 40 }; }
    for (i = 1; i <= 6; i++) { a = (a0 + step * i) * Math.PI / 180; pos[4 + i] = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; }
  })();
  H.hp = {
    seq: seq, pairs: pairs, pos: pos,
    names: { A: "adenine", C: "cytosine", G: "guanine", U: "uracil" },
    isAC: function (i, s) { s = s || seq; return s[i] === "A" || s[i] === "C"; },
    isPaired: function (i) { return pairs[i] !== undefined; },
    /* made-up teaching values. mode is "none", "dms" or "lig" */
    react: function (i, mode) {
      if (!H.hp.isAC(i)) { return null; }
      if (mode === "none") { return 0.002; }
      if (H.hp.isPaired(i)) { return 0.004; }
      if (mode === "lig" && (i === 5 || i === 6)) { return 0.012; }
      return seq[i] === "A" ? 0.05 : 0.035;
    },
    /* the class that colours a base for a reactivity value */
    shade: function (r) { return r === null ? "na" : (r >= 0.03 ? "hi" : (r >= 0.01 ? "mid" : "lo")); }
  };

  /* H.hairpin(svg, o) draws the hairpin once and returns { set, fold }.
     o: { seq: other 16 bases for the same shape, onPick(i), open: start with the stem unfolded }
     set({ cls(i) -> "na" | "lo" | "mid" | "hi" | "sel" | "ok" | "bad" (space separated), marks(i) -> bool, ligand: bool })
     fold(open, animate) folds or unfolds the stem, one base pair after another. */
  H.hairpin = function (svg, o) {
    o = o || {};
    var el = H.el, S = o.seq || seq, i;
    var open = [0, 0, 0, 0, 0];            /* how far each base pair is pulled apart: 0 closed, 1 open */
    if (o.open) { open = [1, 1, 1, 1, 1]; }
    H.clear(svg);
    svg.setAttribute("viewBox", "0 0 320 344");
    svg.classList.add("hp");
    var bb = el("path", { "class": "bb" }); svg.appendChild(bb);
    var pairLines = [];
    for (i = 0; i < 5; i++) { pairLines[i] = el("line", { "class": "pair", y1: pos[i].y, y2: pos[i].y }); svg.appendChild(pairLines[i]); }
    var end5 = el("text", { "class": "end", y: 336, "text-anchor": "middle" }, "5' end");
    var end3 = el("text", { "class": "end", y: 336, "text-anchor": "middle" }, "3' end");
    svg.appendChild(end5); svg.appendChild(end3);
    var lig = el("g", { "class": "ligand" });
    lig.appendChild(el("circle", { cx: 160, cy: 92, r: 22 }));
    lig.appendChild(el("text", { x: 160, y: 96 }, "ligand"));
    svg.appendChild(lig);
    var gs = [];
    S.forEach(function (b, k) {
      var p = pos[k];
      var g = el("g", o.onPick ? { "class": "hit", tabindex: 0, role: "button", "aria-label": "Position " + k + ", base " + b } : {});
      g.appendChild(el("circle", { "class": "base", r: 15 }));
      g.appendChild(el("text", { "class": "ltr", y: 5 }, b));
      var side = H.hp.isPaired(k) ? (k <= 4 ? -25 : 25) : (p.x < 160 ? -25 : 25);
      g.appendChild(el("text", { "class": "idx", x: side, y: 4 }, String(k)));
      var dx = (p.x - 160) / 58, dy = (p.y - 92) / 58 - 1.2, d = Math.sqrt(dx * dx + dy * dy) || 1;
      g.appendChild(el("circle", { "class": "mk", cx: dx / d * 17, cy: dy / d * 17, r: 6.5 }));
      if (o.onPick) { H.press(g, function () { o.onPick(k); }); }
      g.addEventListener("pointerenter", function () { hover(k, g); });
      g.addEventListener("pointerleave", function () { hover(null); });
      svg.appendChild(g); gs.push(g);
    });
    var hoverFns = [];
    function describe(k) {
      var pr = pairs[k];
      return "<b>Position " + k + " · " + S[k] + "</b>" + H.hp.names[S[k]] + ", " + (pr === undefined ? "unpaired, in the loop" : "paired with " + S[pr] + " at position " + pr);
    }
    function hover(k, node) {
      if (o.tips !== false) { if (k === null) { H.tip.hide(); } else { H.tip.show(node.querySelector(".base"), describe(k)); } }
      hoverFns.forEach(function (f) { f(k); });
    }
    function mark(k) { gs.forEach(function (g, j) { g.classList.toggle("peer", j === k); }); }
    function xy(k) {
      var p = pos[k], pr = pairs[k], gap;
      if (pr === undefined) { return p; }
      gap = (58 - Math.min(k, pr) * 9) * open[Math.min(k, pr)];
      return { x: p.x + (k <= 4 ? -gap : gap), y: p.y };
    }
    function layout() {
      var d = "", k, p;
      for (k = 0; k < 16; k++) { p = xy(k); d += (k ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); gs[k].setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")"); }
      bb.setAttribute("d", d);
      for (k = 0; k < 5; k++) {
        pairLines[k].setAttribute("x1", xy(k).x + 17); pairLines[k].setAttribute("x2", xy(15 - k).x - 17);
        pairLines[k].style.opacity = open[k] < 0.04 && !o.hidePairs ? 1 : 0;
      }
      end5.setAttribute("x", xy(0).x - 8); end3.setAttribute("x", xy(15).x + 8);
    }
    layout();
    var raf = 0;
    function fold(wantOpen, animate) {
      cancelAnimationFrame(raf);
      var from = open.slice(), to = wantOpen ? 1 : 0, t0 = null, DUR = 520, GAP = 110;
      if (!animate || H.calm()) { open = [to, to, to, to, to]; layout(); return; }
      function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
      function frame(now) {
        if (t0 === null) { t0 = now; }
        var k, t, done = true;
        for (k = 0; k < 5; k++) {
          /* closing starts next to the loop, opening starts at the two ends */
          t = (now - t0 - (wantOpen ? k : 4 - k) * GAP) / DUR;
          t = Math.max(0, Math.min(1, t)); if (t < 1) { done = false; }
          open[k] = from[k] + (to - from[k]) * ease(t);
        }
        layout();
        if (!done) { raf = requestAnimationFrame(frame); }
      }
      raf = requestAnimationFrame(frame);
    }
    function set(s) {
      var n = 0;
      gs.forEach(function (g, k) {
        var c = (o.onPick ? "hit " : "") + (s.cls ? s.cls(k) || "" : "");
        var on = s.marks ? !!s.marks(k) : false, mk = g.querySelector(".mk");
        mk.style.transitionDelay = on && !g.classList.contains("me") ? (n * 45) + "ms" : "0ms";
        if (on) { n++; c += " me"; }
        g.setAttribute("class", c.trim());
      });
      svg.classList.toggle("has-lig", !!s.ligand);
    }
    return { set: set, fold: fold, mark: mark, onHover: function (f) { hoverFns.push(f); } };
  };

  /* H.bars(svg, { seq, max }) draws one bar per position and returns { set(values) }. A null value is "not measured". */
  H.bars = function (svg, o) {
    o = o || {};
    var el = H.el, S = o.seq || seq, max = o.max || 0.06;
    H.clear(svg); svg.setAttribute("viewBox", "0 0 420 214"); svg.classList.add("bars");
    var x0 = 46, y0 = 166, h = 140, w = 23;
    [0, 0.02, 0.04, 0.06].forEach(function (v) {
      var y = y0 - h * v / max;
      svg.appendChild(el("line", { x1: x0, y1: y, x2: 416, y2: y, "class": "ln" }));
      svg.appendChild(el("text", { x: x0 - 7, y: y + 4, "font-size": 11, "text-anchor": "end" }, v.toFixed(2)));
    });
    svg.appendChild(el("text", { x: 11, y: y0 - h / 2, "font-size": 11.5, transform: "rotate(-90 11 " + (y0 - h / 2) + ")", "text-anchor": "middle" }, "reactivity"));
    var rects = [], cols = [], lets = [], cur = [], hoverFns = [];
    function say(i) {
      var v = cur[i];
      return "<b>Position " + i + " · " + S[i] + "</b>" + (v === null || v === undefined ? "DMS does not report on G and U" : "reactivity " + v.toFixed(3));
    }
    S.forEach(function (b, i) {
      var x = x0 + 5 + i * w;
      var c = el("rect", { x: x - 3, y: y0 - h - 4, width: w, height: h + 40, rx: 4, "class": "col" });
      c.addEventListener("pointerenter", function () { H.tip.show(rects[i], say(i), c); hoverFns.forEach(function (f) { f(i); }); });
      c.addEventListener("pointerleave", function () { H.tip.hide(); hoverFns.forEach(function (f) { f(null); }); });
      svg.appendChild(c); cols.push(c);
      var r = el("rect", { x: x, y: y0 - h, width: w - 6, height: h, rx: 2, "class": "bar", "pointer-events": "none" });
      r.style.transform = "scaleY(0.012)";
      svg.appendChild(r); rects.push(r);
      lets[i] = el("text", { x: x + (w - 6) / 2, y: y0 + 17, "font-size": 12.5, "text-anchor": "middle", "class": "mono t-ink", "pointer-events": "none" }, b);
      svg.appendChild(lets[i]);
      svg.appendChild(el("text", { x: x + (w - 6) / 2, y: y0 + 31, "font-size": 9.5, "text-anchor": "middle" }, String(i)));
    });
    svg.appendChild(el("text", { x: 232, y: 211, "font-size": 11.5, "text-anchor": "middle" }, "position"));
    return {
      mark: function (k) { cols.forEach(function (c, j) { c.classList.toggle("peer", j === k); }); },
      onHover: function (f) { hoverFns.push(f); },
      set: function (vals) {
        cur = vals.slice();
        rects.forEach(function (r, i) {
          var v = vals[i];
          r.setAttribute("class", v === null ? "bar nab" : "bar");
          r.style.transform = "scaleY(" + (v === null ? 0.02 : Math.max(0.02, Math.min(1, v / max))).toFixed(3) + ")";
        });
      }
    };
  };


  /* H.link(a, b): hovering a base in one figure marks the same position in the other. */
  H.link = function (a, b) {
    a.onHover(function (i) { b.mark(i); });
    b.onHover(function (i) { a.mark(i); });
  };

  /* ---------- a small label that follows what the pointer is on ---------- */
  H.tip = (function () {
    var node = null;
    return {
      show: function (target, html, alt) {
        if (!node) { node = H.h("div", { "class": "tip", role: "tooltip" }); document.body.appendChild(node); }
        node.innerHTML = html; node.hidden = false;
        var r = target.getBoundingClientRect(), r2 = alt ? alt.getBoundingClientRect() : r;
        var x = r2.left + r2.width / 2, half = node.offsetWidth / 2;
        x = Math.max(half + 8, Math.min(window.innerWidth - half - 8, x));
        node.style.left = (x + window.scrollX) + "px";
        node.style.top = (Math.min(r.top, r2.top + r2.height) + window.scrollY - 9) + "px";
      },
      hide: function () { if (node) { node.hidden = true; } }
    };
  })();

  /* ---------- light and dark theme ---------- */
  function initTheme() {
    var b = H.$("theme"), root = document.documentElement; if (!b) { return; }
    function paint(dark) {
      if (dark) { root.setAttribute("data-theme", "dark"); } else { root.removeAttribute("data-theme"); }
      b.setAttribute("aria-pressed", dark ? "true" : "false");
      b.setAttribute("aria-label", dark ? "Switch to the light theme" : "Switch to the dark theme");
      b.title = dark ? "Light theme" : "Dark theme";
      b.innerHTML = dark ? H.ICON.sun : H.ICON.moon;
    }
    b.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") !== "dark";
      try { localStorage.setItem("guide_theme", dark ? "dark" : "light"); } catch (e) {}
      if (document.startViewTransition && !H.calm()) { document.startViewTransition(function () { paint(dark); }); } else { paint(dark); }
    });
    paint(root.getAttribute("data-theme") === "dark");
  }

  /* ---------- every figure invites you in ----------
     When a figure first scrolls into view it plays a short demo of its main control (once), and shows a
     small hint. Both go away the moment you use the figure. Opt out with data-demo="off" on the figure;
     change the hint text with data-hint="...". */
  function initInvite() {
    var boxes = H.all(".fig-body, [data-invite]").filter(function (b) { return !b.closest("[data-demo='off']") || b.hasAttribute("data-invite"); });
    if (!boxes.length || !("IntersectionObserver" in window)) { return; }
    function control(box) {
      var c;
      if ((c = box.querySelector("canvas.stage3d")) && !box.querySelector(".seg:not(.quiet)")) { return { kind: "turn", node: c, hint: "Drag to turn it" }; }
      if ((c = box.querySelector(".seg:not(.quiet)"))) { return { kind: "seg", node: c, hint: "Press a button" }; }
      if ((c = box.querySelector("input[type='range']"))) { return { kind: "range", node: c, hint: "Drag the slider" }; }
      if ((c = box.querySelector(".track, .tl, .walk ol"))) { return { kind: "steps", node: c, hint: "Press each step" }; }
      if ((c = box.querySelector(".deckphoto"))) { return { kind: "none", node: c, hint: "Click a slot" }; }
      if ((c = box.querySelector("svg .hit"))) { return { kind: "none", node: c, hint: "Click on the drawing" }; }
      if ((c = box.querySelector(".order, .pick, .btn"))) { return { kind: "none", node: c, hint: "Your turn" }; }
      return null;
    }
    boxes.forEach(function (box) {
      var ctl = control(box); if (!ctl) { return; }
      var used = false, timers = [], hint = null, played = false;
      box.classList.add("invite");
      function stop() { timers.forEach(clearTimeout); timers = []; box.classList.remove("demoing"); }
      function bye() {
        if (used) { return; } used = true; stop(); box.classList.remove("fresh");
        if (hint) { hint.classList.add("bye"); setTimeout(function () { if (hint) { hint.remove(); hint = null; } }, 260); }
      }
      ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
        box.addEventListener(ev, function (e) { if (e.isTrusted !== false) { bye(); } }, { capture: true, passive: true });
      });
      function later(ms, fn) { timers.push(setTimeout(function () { if (!used) { fn(); } }, ms)); }
      function demo() {
        var t = 500, btns, first, i;
        if (H.calm() || box.getAttribute("data-demo") === "off") { return; }
        box.classList.add("demoing");
        if (ctl.kind === "seg" || ctl.kind === "steps") {
          btns = H.all("button", ctl.node);
          first = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || btns[0];
          btns.slice(0, 5).forEach(function (b) { if (b !== first) { later(t, function () { b.click(); }); t += 1250; } });
          later(t + 300, function () { first.click(); stop(); });
        } else if (ctl.kind === "range") {
          var inp = ctl.node, a = parseFloat(inp.value), lo = parseFloat(inp.min), hi = parseFloat(inp.max), b = lo + (hi - lo) * 0.78, t0 = null;
          var run = function (now) {
            if (used) { return; }
            if (t0 === null) { t0 = now; }
            var u = (now - t0) / 3200, w = u < 0.5 ? u * 2 : (1 - u) * 2;
            w = w < 0 ? 0 : (w * w * (3 - 2 * w));
            inp.value = String(a + (b - a) * w);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            if (u < 1) { requestAnimationFrame(run); } else { inp.value = String(a); inp.dispatchEvent(new Event("input", { bubbles: true })); stop(); }
          };
          later(t, function () { requestAnimationFrame(run); });
        }
      }
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting || played) { return; }
        played = true; io.disconnect();
        if (used) { return; }
        box.classList.add("fresh");
        hint = H.h("span", { "class": "hint", "aria-hidden": "true" }, (ctl.kind === "turn" ? H.ICON.turn : H.ICON.hand) + (box.getAttribute("data-hint") || ctl.hint));
        box.appendChild(hint);
        demo();
      }, { threshold: 0.55 });
      io.observe(box);
    });
  }

  /* ---------- the drawing in the header of each section page ---------- */
  function renderArt() {
    var host = H.$("headart"); if (!host) { return; }
    var id = here(), s = '<svg class="art" viewBox="0 0 440 270" aria-hidden="true">', i, x, y, hgt, d;
    if (id === "basics") {
      d = "";
      for (i = 0; i < 16; i++) { d += (i ? "L" : "M") + (pos[i].x * 0.74 + 100).toFixed(1) + " " + (pos[i].y * 0.74 + 8).toFixed(1); }
      s += '<path class="a-line" d="' + d + '"/>';
      for (i = 0; i < 5; i++) { s += '<path class="a-soft" stroke-dasharray="3 4" d="M' + (pos[i].x * 0.74 + 113) + " " + (pos[i].y * 0.74 + 8) + "H" + (pos[15 - i].x * 0.74 + 87) + '"/>'; }
      for (i = 0; i < 16; i++) {
        x = pos[i].x * 0.74 + 100; y = pos[i].y * 0.74 + 8;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11.5" class="' + ([5, 6, 7, 8, 10].indexOf(i) >= 0 ? "a-mark" : "a-fill") + '"/>';
      }
      s += '<text x="300" y="62">loop</text><path class="a-soft" d="M292 58H262"/><text x="300" y="190">stem</text><path class="a-soft" d="M292 186H262"/>';
    } else if (id === "workflow") {
      var names = ["DNA", "RNA", "DNA", "reads", "numbers"];
      s += '<path class="a-soft" d="M40 135H400"/>';
      for (i = 0; i < 5; i++) {
        x = 40 + i * 90;
        s += '<circle cx="' + x + '" cy="135" r="' + (i === 2 ? 17 : 12) + '" class="' + (i === 2 ? "a-mark" : "a-fill") + '"/><text x="' + x + '" y="182" text-anchor="middle">' + names[i] + "</text>";
      }
      s += '<path class="a-line" d="M62 92h46M62 100h46"/><path class="a-line" d="M150 96c6-10 9 10 15 0s9 10 15 0 9 10 15 0"/><path class="a-line" d="M242 92h46M242 100h46"/>';
      s += '<path class="a-line" d="M330 88h50M330 96h38M330 104h46"/>';
      s += '<text x="220" y="62" text-anchor="middle">6 minutes of DMS</text><path class="a-soft" d="M220 70V112"/>';
    } else if (id === "data") {
      s += '<path class="a-soft" d="M36 210H410M36 150H410M36 90H410"/>';
      for (i = 0; i < 16; i++) {
        var r = H.hp.react(i, "dms"); hgt = r === null ? 4 : Math.max(5, r / 0.06 * 150);
        s += '<rect x="' + (44 + i * 23) + '" y="' + (210 - hgt).toFixed(1) + '" width="15" height="' + hgt.toFixed(1) + '" rx="2" class="' + (r === null ? "a-fill" : "a-mark") + '"/>';
        s += '<text x="' + (51.5 + i * 23) + '" y="232" text-anchor="middle">' + seq[i] + "</text>";
      }
      s += '<text x="36" y="52">mutated reads ÷ covering reads</text>';
    } else if (id === "robot") {
      host.innerHTML = '<img src="photos/flex_deck_full.jpg" alt="" width="1600" height="1200">'; return;
    } else if (id === "claude") {
      s += '<rect x="30" y="24" width="380" height="222" rx="14" class="a-fill"/><path class="a-soft" d="M30 62H410"/>';
      s += '<circle cx="54" cy="43" r="5" class="a-soft"/><circle cx="72" cy="43" r="5" class="a-soft"/><circle cx="90" cy="43" r="5" class="a-soft"/>';
      s += '<text x="52" y="94" style="fill:#ffc21a">&gt;</text><text x="70" y="94" style="fill:#eef1f7">explain this script, line by line</text>';
      s += '<text x="52" y="126">reading STATUS.md</text><text x="52" y="150">reading the protocol</text><text x="52" y="174">simulating: no errors</text>';
      s += '<text x="52" y="210" style="fill:#ffc21a">&gt;</text><rect x="70" y="197" width="9" height="17" class="a-ink a-blink"/>';
    } else if (id === "start") {
      for (i = 0; i < 4; i++) {
        y = 50 + i * 50;
        s += '<rect x="70" y="' + y + '" width="26" height="26" rx="6" class="' + (i < 2 ? "a-mark" : "a-fill") + '"/>';
        if (i < 2) { s += '<path d="M76 ' + (y + 13) + "l5 6 10-11" + '" fill="none" stroke="#121622" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'; }
        s += '<path class="' + (i < 2 ? "a-soft" : "a-line") + '" d="M116 ' + (y + 13) + "H" + [330, 290, 350, 270][i] + '"/>';
      }
    } else if (id === "people") {
      s += '<path class="a-soft" stroke-dasharray="3 4" d="M84 150H356M220 92V150"/>';
      [[84, 150, 0], [220, 92, 1], [356, 150, 0]].forEach(function (q) {
        s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="46" class="a-fill"/><circle cx="' + q[0] + '" cy="' + (q[1] - 10) + '" r="14" class="' + (q[2] ? "a-mark" : "a-ink") + '"/>';
        s += '<path class="' + (q[2] ? "a-mark" : "a-ink") + '" d="M' + (q[0] - 25) + " " + (q[1] + 32) + 'a25 22 0 0 1 50 0z"/>';
      });
    } else if (id === "words") {
      ["A", "C", "G", "U"].forEach(function (b, k) {
        x = 76 + k * 96;
        s += '<circle cx="' + x + '" cy="118" r="38" class="' + (k < 2 ? "a-mark" : "a-fill") + '"/><text x="' + x + '" y="131" text-anchor="middle" style="font-size:38px;font-weight:600;fill:' + (k < 2 ? "#121622" : "#eef1f7") + '">' + b + "</text>";
        s += '<text x="' + x + '" y="190" text-anchor="middle">' + H.hp.names[b] + "</text>";
      });
    }
    host.innerHTML = s + "</svg>";
  }

  /* ---------- start ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    renderMast(); initTheme(); renderArt(); renderRail(); renderNext(); renderFoot(); renderNotes(); initTerms();
    setTimeout(initInvite, 60);
  });
})();
