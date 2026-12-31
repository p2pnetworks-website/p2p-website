/* ================= SITE SETTINGS: edit these ================= */
/* General giving link (Tithe.ly). Used by every "Give" button outside the Christmas campaign. */
var P2P_GIVE_URL = "https://give.tithe.ly/?formId=62d46fc9-6864-11ee-90fc-1260ab546d11&locationId=87f72361-3151-468e-bdd4-c25bbc86a2bc&fundId=8c6e1f40-35fa-4193-9dde-ef34cabafb3c";
/* Designated Tithe.ly funds. A link to donate.html?fund=<key>#give opens the giving form with that fund selected. */
var P2P_FUNDS = {
  mena: { id: "2d88882a-c125-4815-a34c-1c904f01ba4d", label: "Middle East & North Africa" },
  translation: { id: "41b4c91b-5496-4493-85d0-93e6826ce6db", label: "Course Translation" },
  trips: { id: "d94e35b4-96be-42c8-9416-c03971ed3bd8", label: "Teaching Trips" },
  advent: { id: "4c8f4551-317c-44b3-9b73-c972ee5bced5", label: "Shepherd\u2019s Gift (Christmas match)" }
};
/* amount is in dollars; Tithe.ly takes cents (amount=2500 is $25.00) */
function p2pGiveUrl(key, amount) {
  var f = P2P_FUNDS[key], u = f ? P2P_GIVE_URL.replace(/fundId=[^&]+/, "fundId=" + f.id) : P2P_GIVE_URL;
  if (amount > 0) u += "&amount=" + Math.round(amount * 100);
  return u;
}
/* site link for a gift: donate.html?fund=…&amount=…#give on the live site, Tithe.ly directly in previews */
function p2pGiveLink(key, amount) {
  if (!P2P_LIVE) return p2pGiveUrl(key, amount);
  var q = []; if (P2P_FUNDS[key]) q.push("fund=" + key); if (amount > 0) q.push("amount=" + amount);
  return "donate.html" + (q.length ? "?" + q.join("&") : "") + "#give";
}
/* Christmas / Shepherd's Gift giving link. Used by match buttons until the match ends. Leave "" to use the general link. */
var P2P_CHRISTMAS_GIVE_URL = "";
/* Christmas match: banner and match buttons switch off after this date. */
var P2P_MATCH_ENDS = new Date("2026-12-31T23:59:59-06:00");
/* Partner and instructor forms email here (via FormSubmit; the first submission sends a one-time confirm email to this address). */
var P2P_FORM_EMAIL = "tad@p2pnetworks.org";
/* Mailchimp: paste the form action URL from Audience > Signup forms > Embedded form,
   e.g. "https://p2pnetworks.us21.list-manage.com/subscribe/post?u=XXXX&id=YYYY".
   Leave off the form's "&f_id=..." part: that form requires a mobile number, which the website doesn't ask for. */
var P2P_MAILCHIMP_URL = "https://P2Pnetworks.us19.list-manage.com/subscribe/post?u=e34475605e1229e1b9bdb66e3&id=1a1f114844";
/* Optional Mailchimp tag IDs per checkbox, so automations can start from a tag, e.g. { "Prayer needs": "12345" }. */
var P2P_MAILCHIMP_TAGS = {};
/* Mailchimp tag ID for "Website", added to everyone who signs up through the site.
   (Mailchimp shows it in the embedded form code as <input type="hidden" name="tags" value="1234567">.) */
var P2P_MAILCHIMP_SITE_TAG = "24266791";
/* Extra Mailchimp tag ID per website form (keyed by the form's data-source), e.g. course requests get "Course Request". */
var P2P_MAILCHIMP_FORM_TAGS = { "Course materials request": "" };
/* Merge tag of the audience's existing "Signup source" text field. Website sign-ups fill it with "Website: <form name>". */
var P2P_MAILCHIMP_SOURCE_FIELD = "MMERGE7";
/* Google Analytics 4: paste the Measurement ID (looks like "G-XXXXXXXXXX") from Admin > Data streams.
   Stats only load on p2pnetworks.org, so test and preview visits aren't counted. */
var P2P_GA4_ID = "G-FGGY7N1V9S";
/* ============================================================= */
var P2P_LIVE = /^https?:$/.test(location.protocol) && !/claude/i.test(location.hostname);
/* visitor stats: loads Google Analytics and records a few key actions (give clicks, forms, map, story) */
function p2pTrack(name, params) { if (window.gtag) window.gtag("event", name, params || {}); }
(function () {
  if (!P2P_GA4_ID || !/(^|\.)p2pnetworks\.org$/i.test(location.hostname)) return;
  var g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(P2P_GA4_ID);
  document.head.appendChild(g);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date()); window.gtag("config", P2P_GA4_ID);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (a && /donate\.html|#give|tithe\.ly/.test(a.getAttribute("href") || "")) p2pTrack("give_click", { link_text: (a.textContent || "").trim().slice(0, 60), page: location.pathname });
  }, true);
})();
var P2P_MATCH_ON = new Date() <= P2P_MATCH_ENDS;
/* after the match ends: hide every [data-match-only] element and the "→ $50 with the match" amounts, show [data-after-match] */
if (!P2P_MATCH_ON) document.documentElement.classList.add("match-over");
function p2pChristmasUrl() { return (new Date() <= P2P_MATCH_ENDS && P2P_CHRISTMAS_GIVE_URL) ? P2P_CHRISTMAS_GIVE_URL : P2P_GIVE_URL; }

(function () {
  /* ---------- Shepherd's Gift match banner (all pages) ---------- */
  var hdr = document.getElementById("siteHeader");
  if (hdr && new Date() <= P2P_MATCH_ENDS && !document.querySelector(".match-bar")) {
    var bar = document.createElement("div");
    bar.className = "match-bar";
    bar.innerHTML = '<div class="wrap"><span class="lbl">The Shepherd\u2019s Gift</span><span>Every Christmas gift is doubled by a $50,000 match.</span><a href="donate.html?fund=advent&amount=25#give">Double your gift \u2192</a></div>';
    hdr.parentNode.insertBefore(bar, hdr);
  }
  /* during the match, the gift-level buttons on the Give page (which show the doubled amounts) go to the Christmas fund */
  if (P2P_MATCH_ON) [].forEach.call(document.querySelectorAll(".level-btn"), function (a) {
    a.setAttribute("href", a.getAttribute("href").replace("donate.html?", "donate.html?fund=advent&"));
  });
  /* Give buttons in the header and footer open the Ways to Give page; "give online" links use P2P_GIVE_URL */
  /* Every giving link goes to the general Tithe.ly form; givers pick the fund there.
     On the live site the form is embedded on the Give page (donate.html#give), so givers stay on p2pnetworks.org.
     In the claude.ai preview, outside forms can't be embedded, so links open Tithe.ly in a new tab. */
  var onGivePage = !!document.getElementById("giveEmbed");
  /* plain links to the Give page (written as donate.html, /donate or the old /donate/ address) */
  [].forEach.call(document.querySelectorAll("a[href]"), function (a) {
    var h = a.getAttribute("href");
    if (!/^(https?:\/\/(www\.)?p2pnetworks\.org)?\/?donate(\.html|\/)?(#.*)?$/.test(h)) return;
    if (a.closest("#giveEmbed")) { a.href = P2P_GIVE_URL; return; }
    if (P2P_LIVE) { a.href = onGivePage ? "#give" : "donate.html#give"; a.removeAttribute("target"); a.removeAttribute("rel"); }
    else { a.href = P2P_GIVE_URL; a.target = "_blank"; a.rel = "noopener"; }
  });
  var fundKey = (location.search.match(/[?&]fund=([a-z]+)/) || [])[1];
  var giveAmt = +((location.search.match(/[?&]amount=(\d+)/) || [])[1] || 0);
  /* links to donate.html?fund=…&amount=… : straight to Tithe.ly in previews; on the Give page, reload the form in place */
  [].forEach.call(document.querySelectorAll("a[href]"), function (a) {
    if (!/^\/?donate(\.html)?\?/.test(a.getAttribute("href"))) return;
    var h = a.getAttribute("href"), k = (h.match(/fund=([a-z]+)/) || [])[1], am = +((h.match(/amount=(\d+)/) || [])[1] || 0);
    if (!P2P_LIVE) { a.href = p2pGiveUrl(k, am); a.target = "_blank"; a.rel = "noopener"; return; }
    if (onGivePage) a.addEventListener("click", function (e) {
      var fr = document.querySelector("#giveEmbed iframe"); if (!fr) return;
      e.preventDefault(); fr.src = p2pGiveUrl(k, am);
      try { history.replaceState(null, "", h); } catch (x) {}
      document.getElementById("give").scrollIntoView({ behavior: "smooth" });
    });
  });
  if (onGivePage && P2P_FUNDS[fundKey]) {
    var gh = document.getElementById("give-h");
    if (gh) gh.insertAdjacentHTML("afterend", '<p class="fund-note">Your gift will go to the <b>' + P2P_FUNDS[fundKey].label + '</b> fund.</p>');
  }
  if (onGivePage && P2P_LIVE) {
    var gf = document.createElement("iframe");
    gf.src = p2pGiveUrl(fundKey, giveAmt); gf.title = "Give to Pastor to Pastor Training Networks";
    gf.setAttribute("allow", "payment"); gf.loading = "lazy";
    var box = document.getElementById("giveEmbed"); box.innerHTML = ""; box.appendChild(gf);
    var fb = document.createElement("p"); fb.className = "fine";
    fb.innerHTML = 'Form not showing? <a href="' + p2pGiveUrl(fundKey, giveAmt) + '" target="_blank" rel="noopener">Open it in a new tab</a>.';
    box.parentNode.appendChild(fb);
  }
  /* partner page: #church or #teach preselects the matching box */
  var pre = { "#church": "p-i1", "#teach": "p-i2" }[location.hash];
  if (pre && document.getElementById(pre)) document.getElementById(pre).checked = true;

  /* ---------- mobile menu ---------- */
  var header = document.getElementById("siteHeader");
  var toggle = document.getElementById("menuToggle");
  if (toggle && header) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- giving journey ---------- */
  var chipsEl = document.getElementById("storyChips");
  if (chipsEl) {
    var WP = "/wp-content/uploads/";
    var DONATE = P2P_LIVE ? "donate.html#give" : p2pChristmasUrl();
    var stories = [
      { id: "haiti", name: "Bazner", place: "Haiti", source: "Spring 2026 report", img: "images/haiti-graduates.jpg",
        head: "Five church planters from one class",
        body: "After the missions and church planting course, five students from a single Haitian class were sent out to plant churches. Three new churches are already meeting in Colora, Botoncy and Croix Fer, with two more on the way. Coordinator Bazner Dor sent photos of the baptisms.",
        quote: "The courses transform lives and impact ministries\u2026 Your effort isn\u2019t in vain.", by: "Bazner Dor, P2P coordinator in Haiti",
        bridge: "One class in Haiti became five church plants. The next class is ready to start." },
      { id: "edward", name: "Edward", place: "South Sudan", source: "Winter 2025 report", img: "images/classroom.jpg",
        head: "Days on the road to sit in one classroom",
        body: "Edward was one of dozens of pastors from Uganda, Sudan and South Sudan who traveled for days to the Kampala cohort, some from refugee camps. One busload overturned on the way; they crawled out and kept coming. Every pastor went home with a backpack of books they could never buy on their own.",
        quote: "I came with dark glasses on my eyes, but now they are clear.", by: "Edward, Kampala cohort",
        bridge: "Pastors like Edward are on a waiting list for the next conference in Uganda." },
      { id: "manuel", name: "Manuel", place: "El Salvador", source: "Spring 2026 report", img: "images/manuel-graduation.jpg", pos: "center 8%",
        head: "From a stagnant church to five church plants",
        body: "Manuel Pacheco was one of five pastors in P2P's very first class in San Salvador. His church was inward and lifeless. He trained his congregation with P2P, and today they run ministries across their community, have planted five churches with more on the way, and Manuel helps launch P2P in other countries.",
        quote: "", by: "",
        bridge: "Manuel's story started with one class. The next Manuel is sitting in a cohort today." },
      { id: "osmund", name: "Osmund", place: "Honduras", source: "Spring 2026 report", img: "images/osmund.jpg", pos: "8% center",
        head: "Three churches among an unreached people",
        body: "After taking P2P's missions course, Pastor Osmund of Horconcitos trained his own church members. Together they went into the mountains and started three churches among an unreached people group, something no one in his denomination had done in 30 years.",
        quote: "None of us in our denomination has ever started a church.", by: "Pastor Osmund, Horconcitos",
        bridge: "One course gave Osmund's church the confidence to go. Your gift sends the next course." },
      { id: "will", name: "Will", place: "Nicaragua", source: "Spring 2026 report", img: "images/wilmer-books.jpg", pos: "center 62%",
        head: "One program became twelve",
        body: "Will Aviles asked P2P to start a program in his hometown. In about 18 months he launched 11 more, each with 60 to 70 pastors and leaders, taught by instructors he raised up from the graduates. He now serves as P2P's assistant Latin America coordinator.",
        quote: "", by: "",
        bridge: "Leaders like Will turn one program into a regional movement." },
      { id: "bernardo", name: "Bernardo", place: "Colombia", source: "December 2026 report", img: "images/bernardo-cohort.jpg", pos: "56% center",
        head: "From six groups to sixteen, and across the border",
        body: "Coordinators Bernardo and Mildred Gonz\u00e1lez are committed to one thing: multiplication. With six P2P cohorts already running from Cartagena to Cali, including one in an indigenous community, they are launching new programs across Colombia in 2027, from Barranquilla to the Amazon region, plus a women's group in Medell\u00edn. Through one pastor's network, three more schools are on the way. And they aren't stopping at the border: their next incubator is in Venezuela.",
        quote: "", by: "",
        bridge: "Coordinators like Bernardo and Mildred turn one program into a movement. Your gift fuels the next sixteen." }
    ];
    var gifts = [
      { id: "g25", amt: "$25", dbl: "$50", label: "Training resources for a pastor",
        what: "Helps provide training resources for a pastor: the manuals and books that let them learn, then teach others." },
      { id: "g100", amt: "$100", dbl: "$200", label: "A national coordinator for a month",
        what: "Supports a national coordinator for one month, the local leader who gathers pastors and launches new cohorts." },
      { id: "g500", amt: "$500", dbl: "$1,000", label: "Help 21 pastors attend training",
        what: "Helps cover travel, meals and lodging for 21 pastors at a training event." },
      { id: "g1200", amt: "$1,200", dbl: "$2,400", label: "A coordinator for a full year",
        what: "Provides a full year of support for a national coordinator." }
    ];
    var state = { story: "haiti", gift: "g500" };
    try { var saved = JSON.parse(localStorage.getItem("p2pJourney2") || "null"); if (saved) state = saved; } catch (e) {}

    var giftEl = document.getElementById("giftList");
    stories.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.id = s.id;
      b.textContent = s.name + " · " + s.place;
      b.addEventListener("click", function () { state.story = s.id; render(); });
      chipsEl.appendChild(b);
    });
    gifts.forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "gift"; b.dataset.id = g.id;
      var amt = document.createElement("b"); amt.textContent = g.amt;
      if (P2P_MATCH_ON) { var dbl = document.createElement("span"); dbl.className = "dbl"; dbl.textContent = "\u2192 " + g.dbl + " with the match"; amt.appendChild(dbl); }
      var lab = document.createElement("span"); lab.textContent = g.label;
      b.appendChild(amt); b.appendChild(lab);
      b.addEventListener("click", function () { state.gift = g.id; render(); });
      giftEl.appendChild(b);
    });

    function render() {
      var s = stories.filter(function (x) { return x.id === state.story; })[0] || stories[0];
      var g = gifts.filter(function (x) { return x.id === state.gift; })[0] || gifts[2];
      [].forEach.call(chipsEl.children, function (b) { b.setAttribute("aria-pressed", b.dataset.id === s.id ? "true" : "false"); });
      [].forEach.call(giftEl.children, function (b) { b.setAttribute("aria-pressed", b.dataset.id === g.id ? "true" : "false"); });
      document.getElementById("storyPhoto").style.backgroundImage = "url(" + s.img + ")" + (s.img.indexOf("images/") === 0 ? "" : ", url(" + s.fallback + ")");
      document.getElementById("storyPhoto").style.backgroundPosition = s.pos || "";
      document.getElementById("storyPlace").textContent = s.place;
      document.getElementById("storyMeta").textContent = s.place + " · " + s.source;
      document.getElementById("storyHead").textContent = s.head;
      document.getElementById("storyBody").textContent = s.body;
      var q = document.getElementById("storyQuote");
      if (s.quote) {
        q.textContent = "“" + s.quote + "”";
        var c = document.createElement("cite"); c.textContent = s.by; q.appendChild(c);
        q.hidden = false;
      } else { q.hidden = true; }
      document.getElementById("impactAmt").textContent = P2P_MATCH_ON ? "Your " + g.amt + " becomes " + g.dbl : "Your " + g.amt + " gift";
      document.getElementById("impactWhat").textContent = g.what;
      document.getElementById("impactBridge").textContent = s.bridge;
      var btn = document.getElementById("impactBtn");
      btn.textContent = "Give " + g.amt;
      btn.href = p2pGiveLink(P2P_MATCH_ON ? "advent" : null, +g.amt.replace(/[^\d]/g, ""));
      if (!P2P_LIVE) { btn.target = "_blank"; btn.rel = "noopener"; }
      try { localStorage.setItem("p2pJourney2", JSON.stringify(state)); } catch (e) {}
    }
    render();
  }

  /* ---------- forms ----------
     data-mailchimp: subscribes to the Mailchimp audience (P2P_MAILCHIMP_URL).
     data-endpoint="email": emails the answers to P2P_FORM_EMAIL; if the form has a checked "updates" box it also subscribes to Mailchimp.
     In the claude.ai preview nothing is sent: the form validates and shows its thank-you with a preview note. */
  var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
  function values(form) {
    var o = {};
    [].forEach.call(form.elements, function (f) {
      if (!f.name || f.type === "file" || f.type === "submit") return;
      if ((f.type === "checkbox" || f.type === "radio") && !f.checked) return;
      o[f.name] = o[f.name] ? o[f.name] + ", " + f.value : f.value;
    });
    return o;
  }
  function toMailchimp(v, source) {
    return new Promise(function (resolve, reject) {
      if (!P2P_MAILCHIMP_URL) return reject(new Error("Mailchimp URL not set"));
      var tags = (v.interests || v.interest || "").split(", ").map(function (x) { return P2P_MAILCHIMP_TAGS[x]; }).filter(Boolean);
      if (P2P_MAILCHIMP_FORM_TAGS[source]) tags.unshift(P2P_MAILCHIMP_FORM_TAGS[source]);
      if (P2P_MAILCHIMP_SITE_TAG) tags.unshift(P2P_MAILCHIMP_SITE_TAG);
      /* SOURCE = which website form they used (an optional "Signup source" audience field with merge tag SOURCE). */
      var q = { EMAIL: v.email, FNAME: v.first_name || "", LNAME: v.last_name || "", PHONE: v.phone || "" };
      if (P2P_MAILCHIMP_SOURCE_FIELD) q[P2P_MAILCHIMP_SOURCE_FIELD] = "Website: " + (source || location.pathname) + (v.course ? " (" + v.course + ")" : "");
      /* text messages: only with the consent box checked; Mailchimp's SMS field wants +1XXXXXXXXXX */
      if (v.sms && v.phone) {
        var d = v.phone.replace(/[^\d+]/g, "");
        if (/^\d{10}$/.test(d)) d = "+1" + d; else if (/^1\d{10}$/.test(d)) d = "+" + d;
        q.SMSPHONE = d; q["SMSPHONE[country]"] = "US"; q["mc-SMSPHONE-ack"] = "true";
      }
      if (tags.length) q.tags = tags.join(",");
      send(q, true);
      function send(q, retry) {
        var cb = "p2pmc" + Date.now() + Math.floor(Math.random() * 1e4);
        var url = P2P_MAILCHIMP_URL.replace("/post?", "/post-json?") + "&" + Object.keys(q).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(q[k]); }).join("&") + "&c=" + cb;
        var sc = document.createElement("script");
        window[cb] = function (r) {
          delete window[cb]; sc.remove();
          if (r.result === "success" || /already subscribed/i.test(r.msg || "")) return resolve();
          /* if Mailchimp rejects an extra field (source, phone), try once more with just name and email so nobody is lost */
          if (retry) { var basic = { EMAIL: q.EMAIL, FNAME: q.FNAME, LNAME: q.LNAME }; if (q.tags) basic.tags = q.tags; return send(basic, false); }
          reject(new Error(r.msg));
        };
        sc.onerror = function () { delete window[cb]; reject(new Error("network")); };
        sc.src = url; document.body.appendChild(sc);
      }
    });
  }
  /* Website forms are received by Netlify Forms (see Netlify > Forms); Netlify emails each submission to the addresses set there. */
  function toEmail(v, subject, form) {
    var p = new URLSearchParams();
    p.append("form-name", (form && form.getAttribute("name")) || "p2p-contact");
    Object.keys(v).forEach(function (k) { p.append(k, Array.isArray(v[k]) ? v[k].join(", ") : v[k]); });
    if (subject) p.append("subject", subject);
    return fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: p.toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); });
  }
  [].forEach.call(document.querySelectorAll("div[data-form]"), function (wrap) {
    var form = wrap.querySelector("form");
    if (!form) return;
    var err = form.querySelector(".err");
    var thanks = wrap.querySelector(".thanks");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      err.hidden = true;
      var msg = "";
      if (form.dataset.checks && !form.querySelector('input[name="' + form.dataset.checks + '"]:checked'))
        msg = form.dataset.checks === "interest" ? "Choose church partnership, teaching, or both." : "Choose at least one thing you'd like to receive.";
      (form.dataset.required || "").split(",").forEach(function (n) {
        var f = form.elements[n];
        if (!msg && f && !String(f.value).trim()) {
          var label = f.closest("label");
          msg = "Please fill in “" + (label ? label.childNodes[0].textContent.trim() : n) + ".”";
          f.focus();
        }
      });
      if (!msg && form.dataset.email && !emailOk(form.elements[form.dataset.email].value.trim()))
        msg = "Please enter a valid email address, like name@example.com.";
      if (!msg && /(^|,)phone(,|$)/.test(form.dataset.required || "") && form.elements.phone.value.replace(/\D/g, "").length < 7) {
        msg = "Please enter a phone number we can reach you at, including the country code."; form.elements.phone.focus();
      }
      if (!msg && form.elements.sms && form.elements.sms.checked && (form.elements.phone.value.replace(/\D/g, "").length < 10)) {
        msg = "Add your mobile number to get texts, or uncheck the text box."; form.elements.phone.focus();
      }
      if (msg) { err.textContent = msg; err.hidden = false; return; }
      var v = values(form);
      if (v._honey) return;

      var btn = form.querySelector("button[type=submit]");
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = "Sending…";
      var done = function () {
        var first = form.elements.first_name;
        if (first && first.value.trim()) thanks.querySelector("h2").textContent = "Thank you, " + first.value.trim() + ".";
        if (!P2P_LIVE) { var n = document.createElement("p"); n.className = "fine"; n.textContent = "Preview only: nothing was sent. This form sends once the site is live on p2pnetworks.org."; thanks.appendChild(n); }
        form.hidden = true;
        var head = wrap.querySelector(":scope > h2"); var sub = wrap.querySelector(":scope > .sub");
        if (head) head.hidden = true; if (sub) sub.hidden = true;
        thanks.hidden = false;
        if (form.dataset.reveal) thanks.scrollIntoView({ behavior: "smooth", block: "center" });
        p2pTrack(wrap.hasAttribute("data-mailchimp") ? "sign_up" : "form_submit", { page: location.pathname });
      };
      if (!P2P_LIVE) { done(); return; }
      var jobs = [];
      if (wrap.hasAttribute("data-mailchimp")) {
        /* Until Mailchimp is connected, sign-ups are emailed instead so none are lost. */
        jobs.push(P2P_MAILCHIMP_URL ? toMailchimp(v, wrap.dataset.source) : toEmail(v, "New updates & prayer sign-up from the website", form));
      }
      if (wrap.dataset.endpoint === "email") {
        jobs.push(toEmail(v, form.elements._subject && form.elements._subject.value, form));
        if (v.updates && P2P_MAILCHIMP_URL) jobs.push(toMailchimp(v, wrap.dataset.source).catch(function () {}));
      }
      /* Course requests: after the request reaches Netlify Forms (and Jason), show the downloads password and unlock this device. */
      if (form.dataset.reveal) {
        jobs = [jobs[0].then(function () {
          var p = new URLSearchParams();
          Object.keys(v).forEach(function (k) { p.append(k, v[k]); });
          return fetch("/api/request-access", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: p.toString(), credentials: "same-origin" })
            .then(function (r) { return r.json(); })
            .then(function (r) {
              if (!r || !r.ok || !r.password) return;
              var box = thanks.querySelector(".pw-reveal");
              box.querySelector(".pw-value").textContent = r.password;
              box.hidden = false;
              thanks.querySelector(".pw-fallback").hidden = true;
              box.querySelector(".pw-copy").addEventListener("click", function () {
                var b = this;
                (navigator.clipboard ? navigator.clipboard.writeText(r.password) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () {});
              });
              p2pTrack("course_access_granted", { course: v.course || "" });
            })
            .catch(function () { /* the request still went through; Jason follows up by email */ });
        })].concat(jobs.slice(1));
      }
      Promise.all(jobs).then(done).catch(function () {
        btn.disabled = false; btn.textContent = label;
        err.textContent = "That didn't go through. Check your connection and try again, or email tad@p2pnetworks.org.";
        err.hidden = false;
      });
    });
  });

  /* ---------- copy buttons ---------- */
  [].forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
    b.addEventListener("click", function () {
      var text = b.dataset.copy;
      var ok = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, function () { select(); });
      else select();
      function select() { var c = b.previousElementSibling; var r = document.createRange(); r.selectNodeContents(c); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    });
  });
})();

/* ---------- training map ---------- */
(function () {
  var data = window.P2P_MAP, svg = document.getElementById("p2pMap");
  if (!data || !svg) return;
  var NS = "http://www.w3.org/2000/svg", C = data.countries, keys = Object.keys(C);
  var DONATE = P2P_LIVE ? "donate.html#give" : P2P_GIVE_URL;
  var view = [0, 0, data.W, data.H], sel = null, tip = document.getElementById("mapTip"), frame = document.getElementById("mapFrame");
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  svg.setAttribute("viewBox", view.join(" "));
  svg.appendChild(el("path", { d: data.base, class: "land" }));
  var gC = el("g", {}), gD = el("g", {}), ring = el("circle", { class: "ring", r: 4 });
  svg.appendChild(gC); svg.appendChild(gD);
  var shapes = {}, dots = {}, hits = {};
  keys.forEach(function (k) {
    var c = C[k], cls = c.status === "upcoming" ? "soon" : "on";
    var p = el("path", { d: c.d, class: "ctry " + cls, tabindex: "-1" });
    var d = el("circle", { cx: c.c[0], cy: c.c[1], r: 3, class: "dot " + cls });
    var h = el("circle", { cx: c.c[0], cy: c.c[1], r: 9, class: "hit" });
    [p, d, h].forEach(function (n) {
      n.addEventListener("click", function () { select(k); });
      n.addEventListener("mousemove", function (e) { showTip(e, c.name); });
      n.addEventListener("mouseleave", function () { tip.hidden = true; });
    });
    gC.appendChild(p); gD.appendChild(d); gD.appendChild(h);
    shapes[k] = p; dots[k] = d; hits[k] = h;
  });
  gD.appendChild(ring);
  function showTip(e, name) {
    var r = frame.getBoundingClientRect();
    tip.textContent = name; tip.hidden = false;
    tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px";
  }
  /* region zoom: fit the region's markers, keep 2:1 */
  function fit(region) {
    if (region === "world") return [0, 0, data.W, data.H];
    var pts = keys.filter(function (k) { return C[k].region === region; }).map(function (k) { return C[k].c; });
    var x0 = Math.min.apply(0, pts.map(function (p) { return p[0]; })), x1 = Math.max.apply(0, pts.map(function (p) { return p[0]; }));
    var y0 = Math.min.apply(0, pts.map(function (p) { return p[1]; })), y1 = Math.max.apply(0, pts.map(function (p) { return p[1]; }));
    var w = Math.max(x1 - x0, 60) + 90, h = Math.max(y1 - y0, 40) + 70;
    if (w / h < 2) w = h * 2; else h = w / 2;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return [cx - w / 2, cy - h / 2, w, h];
  }
  var anim;
  function zoomTo(target) {
    cancelAnimationFrame(anim);
    var from = view.slice(), t0 = performance.now(), dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    (function step(t) {
      var p = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - p, 3);
      view = from.map(function (v, i) { return v + (target[i] - v) * e; });
      svg.setAttribute("viewBox", view.join(" "));
      var s = view[2] / data.W;
      keys.forEach(function (k) { dots[k].setAttribute("r", (k === sel ? 4.2 : 3) * s); hits[k].setAttribute("r", 10 * s); dots[k].setAttribute("stroke-width", 1 * s); });
      ring.setAttribute("r", 4.2 * s); ring.setAttribute("stroke-width", 1.4 * s);
      if (p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  var tabs = document.querySelectorAll(".map-tab");
  [].forEach.call(tabs, function (b) {
    b.addEventListener("click", function () {
      [].forEach.call(tabs, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      zoomTo(fit(b.dataset.region));
    });
  });
  /* country picker: a grouped dropdown that stays in sync with the map */
  var pick = document.getElementById("mapSelect");
  var REG = { latam: "Latin America", africa: "Africa", asia: "Asia" };
  var GROUPS = ["Latin America", "Africa", "Asia", "Other", "Coming soon"];
  var byGroup = {};
  keys.forEach(function (k) {
    var g = C[k].status === "upcoming" ? "Coming soon" : (REG[C[k].region] || "Other");
    (byGroup[g] = byGroup[g] || []).push(k);
  });
  var ph = document.createElement("option"); ph.value = ""; ph.textContent = "Choose a country"; ph.disabled = true; pick.appendChild(ph);
  GROUPS.forEach(function (g) {
    if (!byGroup[g]) return;
    var og = document.createElement("optgroup"); og.label = g;
    byGroup[g].sort(function (a, b) { return C[a].name.localeCompare(C[b].name); }).forEach(function (k) {
      var o = document.createElement("option"); o.value = k; o.textContent = C[k].name; og.appendChild(o);
    });
    pick.appendChild(og);
  });
  function setTab(region) {
    [].forEach.call(tabs, function (x) { x.setAttribute("aria-pressed", x.dataset.region === region ? "true" : "false"); });
  }
  function choose(k) {
    p2pTrack("map_country", { country: C[k].name });
    var region = REG[C[k].region] ? C[k].region : "world";
    setTab(region); zoomTo(k === "MENA" ? [440, 110, 300, 150] : fit(region)); select(k);
  }
  pick.addEventListener("change", function () { if (pick.value) choose(pick.value); });
  /* headline count + "launching soon" chips, built from the map data */
  var countEl = document.getElementById("mapCount");
  if (countEl) {
    var live = keys.filter(function (k) { return C[k].status !== "upcoming"; }).length;
    var SOON_ORDER = ["MENA"];
    var soonKeys = keys.filter(function (k) { return C[k].status === "upcoming"; }).sort(function (a, b) {
      var ia = SOON_ORDER.indexOf(a), ib = SOON_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || C[a].name.localeCompare(C[b].name);
    });
    var html = '<span class="mc-live"><b>' + live + ' countries</b> served</span>';
    if (soonKeys.length) {
      html += '<span class="mc-soon"><b>Launching soon:</b>';
      soonKeys.forEach(function (k) { html += '<button type="button" class="mc-chip" data-k="' + k + '">' + (k === "MENA" ? "Middle East &amp; North Africa" : C[k].name.replace(/ \(.*\)/, "")) + "</button>"; });
      html += "</span>";
    }
    countEl.innerHTML = html;
    [].forEach.call(countEl.querySelectorAll(".mc-chip"), function (b) {
      b.addEventListener("click", function () { choose(b.getAttribute("data-k")); document.getElementById("mapFrame").scrollIntoView({ behavior: "smooth", block: "nearest" }); });
    });
  }
  var card = document.getElementById("mapCard");
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function select(k) {
    sel = k; var c = C[k], soon = c.status === "upcoming";
    keys.forEach(function (x) {
      shapes[x].classList.toggle("sel", x === k); dots[x].classList.toggle("sel", x === k);
    });
    pick.value = k;
    var s = view[2] / data.W;
    keys.forEach(function (x) { dots[x].setAttribute("r", (x === k ? 4.2 : 3) * s); });
    ring.setAttribute("cx", c.c[0]); ring.setAttribute("cy", c.c[1]); ring.setAttribute("r", 4.2 * s); ring.setAttribute("stroke-width", 1.4 * s);
    gD.appendChild(ring);
    var evgN = parseFloat(c.evg), h = "";
    h += '<span class="chip-s' + (soon ? " soon" : "") + '">' + (soon ? "Coming soon" : "Training pastors") + "</span>";
    h += "<h3>" + esc(c.name) + "</h3>";
    if (c.since) h += '<div class="since">P2P’s first country · since ' + esc(c.since) + "</div>";
    h += '<p class="note">' + esc(c.note) + "</p>";
    if (c.pop) {
      h += "<h4>The need · Joshua Project</h4><dl>";
      h += "<dt>Population</dt><dd>" + esc(c.pop) + "</dd>";
      h += "<dt>People groups</dt><dd>" + esc(c.pg) + "</dd>";
      if (c.upg) h += "<dt>Unreached groups</dt><dd>" + esc(c.upg) + "</dd>";
      h += "<dt>Primary religion</dt><dd>" + esc(c.rel) + "</dd></dl>";
      h += '<div class="evg"><small>Evangelical: ' + esc(c.evg) + "</small>";
      if (!isNaN(evgN)) h += '<div class="track"><div class="fill" style="width:' + Math.min(100, evgN * 2) + '%"></div></div>';
      h += "</div>";
    }
    var place = c.short || c.name.replace(/ \(.*\)/, "");
    var href = c.fund ? (P2P_LIVE ? "donate.html?fund=" + c.fund + "#give" : p2pGiveUrl(c.fund)) : DONATE;
    h += '<div class="links"><a class="btn btn-orange" href="' + href + '"' + (P2P_LIVE ? "" : ' target="_blank" rel="noopener"') + '>' + (c.cta ? esc(c.cta) : soon ? "Help launch training in " + esc(place) : "Train a pastor in " + esc(place)) + "</a>";
    if (c.jp) h += '<a class="jp" href="https://joshuaproject.net/countries/' + c.jp + '" target="_blank" rel="noopener">See ' + esc(c.name) + " on Joshua Project →</a>";
    h += "</div>";
    card.innerHTML = h;
  }
  select("SV");
})();

/* ---------- Addition / Multiplication / Movement illustration ---------- */
(function () {
  var svg = document.getElementById("mvSvg");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var YEARS = 5, PER = 12;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var C = { hub: "#ffffff", co: "#e8701a", co2: "#f4b27c", line: "#a9c2be", fz: "#a9c2be" };
  var MODES = {
    add: {
      title: "Addition",
      desc: "One instructor teaches one cohort at a time. Pastors are trained, but not to train other pastors, so growth stops whenever the instructor stops.",
      count: function (y) { return PER * y; },
      who: function () { return "1 instructor"; }
    },
    mult: {
      title: "Multiplication",
      desc: "One field leader trains several cohorts continuously and encourages pastors to train others, but doesn't equip and release them to do it. More pastors are reached, but everything still runs through one leader.",
      count: function (y) { return PER * 4 * y; },
      who: function () { return "1 field leader"; }
    },
    move: {
      title: "Movement",
      desc: "Pastors are trained to train pastors. They are equipped, released and encouraged to train other pastors to train pastors, and the movement takes on an organic life of its own. This is what P2P exists to fuel.",
      count: function (y) { var c = 0; for (var g = 0; g < y; g++) c += Math.pow(3, g); return PER * c; },
      who: function (y) { var c = 0; for (var g = 1; g < y; g++) c += Math.pow(3, g); return c ? c + " pastor-trainers" : "1 P2P trainer"; }
    }
  };
  /* steady pseudo-random so the drawing looks organic but never jumps around */
  var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  function el(tag, a, parent) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); (parent || svg).appendChild(e); return e; }
  function curve(x1, y1, x2, y2, bend) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    return "M" + x1.toFixed(1) + " " + y1.toFixed(1) + " Q" + (mx - dy * bend).toFixed(1) + " " + (my + dx * bend).toFixed(1) + " " + x2.toFixed(1) + " " + y2.toFixed(1);
  }
  function cohort(x, y, r, year, color, ring) {
    var g = el("g", { "class": "n", "data-y": year });
    if (ring) el("circle", { cx: x, cy: y, r: r + 3.5, fill: "none", stroke: "#fff", "stroke-width": 1.4, opacity: 0.85 }, g);
    el("circle", { cx: x, cy: y, r: r, fill: color }, g);
    return g;
  }
  function link(d, year, cls, extra) { var a = { d: d, fill: "none", stroke: C.line, "stroke-width": 1.4, "class": "l" + (cls ? " " + cls : ""), "data-y": year }; for (var k in extra) a[k] = extra[k]; return el("path", a); }
  function hub(x, y, label, inside) {
    var g = el("g", { "class": "n on", "data-y": 0 });
    el("circle", { cx: x, cy: y, r: inside ? 24 : 20, fill: C.hub }, g);
    el("circle", { cx: x, cy: y, r: inside ? 30 : 26, fill: "none", stroke: "#fff", "stroke-opacity": 0.3 }, g);
    var t = el("text", { x: x, y: inside ? y + 5 : y + 44, "class": "hubtxt" }, g);
    if (inside) t.setAttribute("style", "fill:#0f3c42;font-size:14px");
    t.textContent = label; return g;
  }

  function draw(mode) {
    svg.innerHTML = ""; seed = 7;
    if (mode === "add") {
      var hx = 95, hy = 230;
      for (var y = 1; y <= YEARS; y++) {
        var x = 225 + (y - 1) * 128, yy = hy + [-90, 70, -60, 90, -80][y - 1];
        link("M" + hx + " " + hy + " L" + x + " " + yy, y, "", { "stroke-width": 1.6 });
        cohort(x, yy, 18, y, C.co);
        var t = el("text", { x: x, y: yy + 42, "class": "hubtxt n", "data-y": y }); t.textContent = "Year " + y;
      }
      hub(hx, hy, "Instructor");
    } else if (mode === "mult") {
      var cx = 400, cy = 228;
      for (var y2 = 1; y2 <= YEARS; y2++) {
        for (var k = 0; k < 4; k++) {
          var ang = (k * 90 + y2 * 27 + 20) * Math.PI / 180, rad = 34 + y2 * 37;
          var x2 = cx + Math.cos(ang) * rad * 1.75, y3 = cy + Math.sin(ang) * rad;
          link(curve(cx, cy, x2, y3, 0.08), y2);
          cohort(x2, y3, 9, y2, C.co);
          if ((k + y2) % 3 === 0) {
            var fx = x2 + Math.cos(ang + 0.5) * 34, fy = y3 + Math.sin(ang + 0.5) * 22;
            link(curve(x2, y3, fx, fy, 0.2), y2, "fz", { "stroke-dasharray": "3 4", stroke: C.fz });
            el("circle", { cx: fx, cy: fy, r: 4.5, fill: "none", stroke: C.fz, "stroke-dasharray": "2 2", "class": "n fz", "data-y": y2 });
          }
        }
      }
      hub(cx, cy, "Field leader");
    } else {
      var ox = 400, oy = 232, R = [0, 52, 108, 160, 205], RS = [13, 10, 7.5, 6, 4.8];
      var gen = [{ x: ox, y: oy, a0: -Math.PI, a1: Math.PI }];
      /* year 1: the first cohort sits beside the P2P trainer */
      var first = { x: ox + 72, y: oy - 6, a0: -Math.PI, a1: Math.PI };
      link(curve(ox, oy, first.x, first.y, 0.2), 1);
      var nodes = [[first]];
      for (var g = 1; g < YEARS; g++) {
        var next = [];
        nodes[g - 1].forEach(function (p) {
          var span = (p.a1 - p.a0) / 3;
          for (var c = 0; c < 3; c++) {
            var a0 = p.a0 + span * c, a1 = a0 + span, a = (a0 + a1) / 2 + (rnd() - 0.5) * span * 0.5;
            var r = R[g] + (rnd() - 0.5) * 18;
            var n = { x: ox + Math.cos(a) * r * 1.6, y: oy + Math.sin(a) * r * 1.02, a0: a0, a1: a1 };
            link(curve(p.x, p.y, n.x, n.y, (rnd() - 0.5) * 0.5), g + 1, "", { stroke: g < 2 ? C.line : "#f4b27c", "stroke-width": g > 2 ? 1 : 1.4 });
            next.push(n);
          }
        });
        nodes.push(next);
      }
      nodes.forEach(function (list, g) {
        list.forEach(function (n) { cohort(n.x, n.y, RS[g], g + 1, g === 0 ? C.co : (g % 2 ? C.co2 : C.co), g < YEARS - 1); });
      });
      hub(ox, oy, "P2P", true);
    }
  }

  /* Story mode: plays Addition -> Multiplication -> Movement with a caption each year.
     Captions are keyed by year; a caption stays up until the next one. {n} = pastors trained that year. */
  var CAPS = {
    add:  { 1: "One instructor teaches one cohort of 12 pastors.", 3: "One cohort at a time. No one is training others.", 5: "5 years: {n} pastors. When the instructor stops, it stops." },
    mult: { 1: "One field leader runs four cohorts at once.", 3: "Pastors are told to train others, but not equipped (dotted circles).", 5: "5 years: {n} pastors, all through one leader." },
    move: { 1: "P2P trains one cohort to train pastors. A slower start.", 2: "They're equipped and sent. Three new cohorts begin.", 3: "Trainers training trainers. New cohorts start on their own.", 4: "The movement takes on a life of its own.", 5: "5 years: {n} pastors, and still growing without us." }
  };
  var ORDER = ["add", "mult", "move"];
  var STEP = { add: 1100, mult: 1100, move: 1900 };   /* ms per year */
  var HOLD = { add: 1600, mult: 1600, move: 2600 };   /* pause on year 5 before moving on */
  var mode = "add", year = 1, timer = null, playing = false, ended = false, inView = false, started = false;
  var playBtn = document.getElementById("mvPlay"), ico = document.getElementById("mvPlayIco");
  var capY = document.getElementById("mvCapY"), capT = document.getElementById("mvCapT"), cap = document.getElementById("mvCap");
  var endBox = document.getElementById("mvEnd"), tabs = document.querySelectorAll(".mv-tab");
  function fmt(n) { return n.toLocaleString("en-US"); }
  function caption() {
    if (ended) {
      capY.textContent = "Same five years";
      capT.textContent = "Addition " + fmt(MODES.add.count(YEARS)) + " · Multiplication " + fmt(MODES.mult.count(YEARS)) + " · Movement " + fmt(MODES.move.count(YEARS)) + ". P2P exists to fuel movements.";
      return;
    }
    var c = CAPS[mode], y = year; while (y > 1 && !c[y]) y--;
    var txt = c[y].replace("{n}", fmt(MODES[mode].count(year)));
    if (capT.textContent !== txt) { cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in"); }
    capY.textContent = "Year " + year; capT.textContent = txt;
  }
  function progress() {
    var mi = ORDER.indexOf(mode);
    [].forEach.call(tabs, function (t, i) {
      var p = ended || i < mi ? 1 : i > mi ? 0 : year / YEARS;
      t.querySelector(".mv-fill").style.transform = "scaleX(" + p + ")";
      t.setAttribute("aria-selected", i === mi && !ended ? "true" : "false");
      t.classList.toggle("done", p === 1);
    });
  }
  function render() {
    [].forEach.call(svg.querySelectorAll("[data-y]"), function (e) { e.classList.toggle("on", +e.getAttribute("data-y") <= year); });
    var m = MODES[mode];
    document.getElementById("mvTitle").textContent = ended ? "Five years, side by side" : m.title;
    document.getElementById("mvCount").textContent = fmt(m.count(year));
    document.getElementById("mvWho").textContent = m.who(year);
    var max = Math.max(MODES.add.count(year), MODES.mult.count(year), MODES.move.count(year));
    [].forEach.call(document.querySelectorAll(".mv-bar"), function (b) {
      var v = MODES[b.getAttribute("data-m")].count(year);
      b.querySelector("b").style.width = (v / max * 100) + "%";
      b.querySelector("em").textContent = fmt(v);
      b.classList.toggle("cur", ended ? b.getAttribute("data-m") === "move" : b.getAttribute("data-m") === mode);
    });
    caption(); progress();
    endBox.hidden = !ended; playBtn.hidden = ended;
  }
  function setIcon() {
    var paused = !playing || ended;
    ico.setAttribute("d", paused ? "M7 4l13 8-13 8z" : "M6 4h4v16H6zM14 4h4v16h-4z");
    playBtn.setAttribute("aria-label", ended ? "Watch again" : paused ? "Play" : "Pause");
  }
  function show(m) {
    mode = m; year = 1; ended = false;
    var lg = document.querySelector(".mv-legend"); if (lg) lg.setAttribute("data-mode", m);
    draw(m); render();
  }
  function tick() {
    clearTimeout(timer);
    if (!playing) return;
    if (year < YEARS) {
      timer = setTimeout(function () { year++; render(); tick(); }, STEP[mode]);
    } else {
      timer = setTimeout(function () {
        var i = ORDER.indexOf(mode);
        if (i < ORDER.length - 1) { show(ORDER[i + 1]); tick(); }
        else { ended = true; playing = false; render(); setIcon(); p2pTrack("story_complete"); }
      }, HOLD[mode]);
    }
  }
  function play() { if (ended) { show("add"); } playing = true; setIcon(); tick(); }
  function pause() { playing = false; clearTimeout(timer); setIcon(); }
  playBtn.addEventListener("click", function () { if (playing) { pause(); started = true; } else { started = true; play(); } });
  document.getElementById("mvReplay").addEventListener("click", function () { show("add"); started = true; play(); });
  [].forEach.call(tabs, function (t) {
    t.addEventListener("click", function () {
      started = true; show(t.getAttribute("data-mode"));
      if (reduce) { year = YEARS; render(); } else play();
    });
  });
  document.querySelector(".mv-tabs").addEventListener("keydown", function (e) {
    var i = ORDER.indexOf(mode);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      var n = ORDER[(i + (e.key === "ArrowRight" ? 1 : 2)) % 3];
      document.querySelector('.mv-tab[data-mode="' + n + '"]').click();
      document.querySelector('.mv-tab[data-mode="' + n + '"]').focus(); e.preventDefault();
    }
  });
  show("add");
  if (reduce || !("IntersectionObserver" in window)) {
    /* no autoplay: show each model's finished picture; tabs switch between them */
    year = YEARS; render(); setIcon();
  } else {
    setIcon();
    /* start when it scrolls into view; pause while it's off screen so no one misses the ending */
    var io = new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting;
      if (inView && !started) { started = true; play(); }
      else if (!inView && playing) { pause(); started = true; svg.dataset.resume = "1"; }
      else if (inView && svg.dataset.resume) { delete svg.dataset.resume; play(); }
    }, { threshold: 0.45 });
    io.observe(svg);
  }
})();

/* ---------- FAQ: search, and open a question linked by #id ---------- */
(function () {
  var box = document.getElementById("faqSearch");
  if (!box) return;
  var items = [].slice.call(document.querySelectorAll(".faq"));
  var groups = [].slice.call(document.querySelectorAll(".faq-group"));
  var empty = document.getElementById("faqEmpty");
  box.addEventListener("input", function () {
    var q = box.value.trim().toLowerCase(), shown = 0;
    items.forEach(function (d) {
      var hit = !q || d.textContent.toLowerCase().indexOf(q) !== -1;
      d.hidden = !hit; if (hit) shown++;
      if (q && hit) d.open = true;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector(".faq:not([hidden])"); });
    empty.hidden = shown > 0;
  });
  function openHash() {
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && t.classList.contains("faq")) { t.open = true; t.scrollIntoView({ block: "start" }); }
  }
  openHash(); window.addEventListener("hashchange", openHash);
})();
