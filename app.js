(function () {
  "use strict";

  var CURVES = {
    "30d": [100.6, 101.8, 102.7, 103.3, 103.6, 103.7, 103.7, 103.9, 104.2, 104.6, 104.7, 104.2, 102.8, 100.9, 99.1, 98.6, 99.9, 102.4, 105.3, 107.9, 109.9, 111.4, 112.3, 112.9, 113.3, 113.7, 114.1, 114.7, 115.4, 116.1, 116.6, 116.9],
    "90d": [102, 103, 103.5, 103.5, 103.2, 102.7, 102.5, 102.6, 102.9, 103.5, 104, 104.3, 104.4, 104.4, 104.5, 105, 105.9, 107.1, 108.5, 109.8, 110.5, 110.6, 110, 108.9, 107.4, 106, 104.7, 103.8, 103.2, 103, 103.2, 103.7, 104.7, 106.2, 108.1, 110.3, 112.8, 115.1, 117.1, 118.5, 119.5, 120.1, 120.5, 121, 121.7, 122.5, 123.3, 123.9],
    "1y": [100.5, 102.1, 103.2, 103.8, 103.9, 103.7, 103.6, 103.7, 104, 104.5, 104.9, 104.9, 104.6, 104.1, 103.7, 103.8, 104.4, 105.6, 107.1, 108.5, 109.5, 110, 110, 109.8, 109.6, 109.5, 109.3, 109, 108.1, 106.6, 104.5, 102.2, 100, 98.5, 97.8, 97.9, 98.7, 99.7, 101, 102.3, 103.8, 105.7, 108, 110.7, 113.6, 116.2, 118.2, 119.4, 119.9, 120, 120, 120.2, 120.8, 121.6, 122.5, 123.1, 123.5, 123.7, 124, 124.6, 125.6, 127.1, 128.7, 130.2]
  };

  var RANGE_LABEL = { "30d": "30D", "90d": "90D", "1y": "1Y" };

  var SERVICES = {
    bot: {
      label: "Trading Bot",
      phases: [
        ["Discovery", "Symbols, session times, broker or exchange, and the loss limits that must hold."],
        ["Build", "Order logic, sizing, and the controls that stop the bot when a limit is hit."],
        ["Validation", "Tester or demo-run notes, including costs and the cases where it should stand down."],
        ["Handoff", "Source, parameters, and a short operating note for the person who will run it."]
      ],
      levels: {
        lean: ["One symbol and one setup", "Hard stop and a daily loss cap", "MT4/MT5 Expert Advisor or a single-exchange bot", "Compile and run notes"],
        standard: ["Entry and exit filters", "Position sizing beyond a fixed lot", "Parameter panel and a decision log", "Demo checklist before any live use"],
        advanced: ["Multi-symbol schedule", "Portfolio-level exposure check", "Signal or webhook bridge", "Fault view for missed orders and disconnects"]
      }
    },
    backtest: {
      label: "Strategy Backtest",
      phases: [
        ["Discovery", "The hypothesis, the market, and the cost assumptions written down before the test."],
        ["Build", "The test harness, the sample, and the split between in-sample and out-of-sample."],
        ["Validation", "What would falsify the idea, and the limits of the sample."],
        ["Handoff", "A memo and the files a second person can rerun."]
      ],
      levels: {
        lean: ["One written hypothesis", "One historical sample", "Commission assumption stated up front", "Result note with limitations"],
        standard: ["In-sample and out-of-sample split", "Small parameter sweep", "Slippage assumption", "What would falsify the idea"],
        advanced: ["Walk-forward pass", "More than one instrument", "Regime slices for trend, quiet, and shock", "Research memo a second person can rerun"]
      }
    },
    ios: {
      label: "iOS App",
      phases: [
        ["Discovery", "The job of the app, the screens that earn a place, and the data you already have."],
        ["Build", "SwiftUI flow, states, and the one integration this slice includes."],
        ["Validation", "A pass on empty, loading, and error states, plus a device install."],
        ["Handoff", "Source, build notes, and the TestFlight or submission checklist for this slice."]
      ],
      levels: {
        lean: ["SwiftUI flow of 3 to 4 screens", "Sample data on device", "Empty, loading, and error states", "TestFlight notes for an internal install"],
        standard: ["One API integration", "Navigation and basic persistence", "Input validation", "Build settings documented"],
        advanced: ["Wallet or trading API integration", "Keychain-backed session sketch", "Push-notification plan", "App Store submission checklist"]
      }
    },
    web: {
      label: "Web Dashboard",
      phases: [
        ["Discovery", "Who uses the desk, what they decide, and which feed is in scope."],
        ["Build", "The shell, the main view, and the data adapter for this slice."],
        ["Validation", "Responsive check, empty states, and a staging look with sample or sandbox data."],
        ["Handoff", "Deploy notes and a short rollback step."]
      ],
      levels: {
        lean: ["Responsive shell", "Sample charts and tables", "Clear hierarchy for the main task", "Static deploy"],
        standard: ["One live data adapter", "Filters and a date range", "Auth gate sketch", "Staging deploy"],
        advanced: ["Risk and position widgets", "Polling or streaming update", "Role-based views", "Production deploy and a rollback note"]
      }
    }
  };

  var TIMELINES = {
    sprint: { label: "2 weeks", rank: 1 },
    standard: { label: "4–6 weeks", rank: 2 },
    extended: { label: "8–12 weeks", rank: 3 },
    program: { label: "12+ weeks", rank: 3 }
  };

  var COMPLEXITY = {
    lean: { label: "Lean", rank: 1 },
    standard: { label: "Standard", rank: 2 },
    advanced: { label: "Advanced", rank: 3 }
  };

  var LEVELS = ["lean", "standard", "advanced"];
  var scopeState = { service: "bot", timeline: "standard", complexity: "standard" };
  var preparedSnapshot = "";

  function itemsThrough(service, rank) {
    return LEVELS.slice(0, rank).reduce(function (list, name) {
      return list.concat(service.levels[name]);
    }, []);
  }

  function itemsFrom(service, startRank) {
    return LEVELS.slice(startRank).reduce(function (list, name) {
      return list.concat(service.levels[name]);
    }, []);
  }

  function scopeModel() {
    var service = SERVICES[scopeState.service];
    var timeline = TIMELINES[scopeState.timeline];
    var complexity = COMPLEXITY[scopeState.complexity];
    var delivered = Math.min(complexity.rank, timeline.rank);
    var inScope = itemsThrough(service, delivered);
    var follow = [];
    var followTitle = "Outside this slice";
    var note;

    if (complexity.rank > timeline.rank) {
      follow = itemsFrom(service, delivered);
      followTitle = "Follow-on to reach " + complexity.label;
      note = complexity.label + " complexity does not fit a " + timeline.label + " window. The slice below is what fits. The rest is follow-on work.";
    } else if (timeline.rank > complexity.rank) {
      follow = itemsFrom(service, complexity.rank);
      followTitle = "Optional if you use the longer window";
      note = "This " + timeline.label + " window can hold a " + complexity.label.toLowerCase() + " " + service.label + " slice, with room left over.";
    } else {
      note = "The " + timeline.label + " window matches a " + complexity.label.toLowerCase() + " " + service.label + " slice.";
    }

    if (scopeState.timeline === "program" && complexity.rank <= timeline.rank) {
      note += " A 12+ week program also leaves room for a staged rollout and a second review.";
    }

    var lines = [
      "NayanTech scope note",
      "Service: " + service.label,
      "Complexity: " + complexity.label,
      "Timeline: " + timeline.label,
      "",
      note,
      "",
      "In this slice:"
    ];
    inScope.forEach(function (item) {
      lines.push("- " + item);
    });
    lines.push("", followTitle + ":");
    if (follow.length === 0) {
      lines.push("- Nothing sits outside this slice.");
    } else {
      follow.forEach(function (item) {
        lines.push("- " + item);
      });
    }
    lines.push("", "Phases:");
    service.phases.forEach(function (phase, index) {
      lines.push((index + 1) + ". " + phase[0] + " — " + phase[1]);
    });
    lines.push("", "Planning aid only. NayanTech confirms scope in conversation. This is not a quote, a contract, or a performance estimate.");

    return {
      title: service.label + " · " + complexity.label + " · " + timeline.label,
      note: note,
      inScope: inScope,
      followTitle: followTitle,
      follow: follow,
      phases: service.phases,
      plain: lines.join("\n")
    };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderScope() {
    var model = scopeModel();
    var output = document.getElementById("scope-output");
    output.replaceChildren();
    output.appendChild(el("h3", "", model.title));
    output.appendChild(el("p", "scope-note", model.note));

    output.appendChild(el("h4", "", "In this slice"));
    var inList = el("ul", "scope-list");
    model.inScope.forEach(function (item) {
      inList.appendChild(el("li", "", item));
    });
    output.appendChild(inList);

    output.appendChild(el("h4", "", model.followTitle));
    var followList = el("ul", "scope-list");
    if (model.follow.length === 0) {
      followList.appendChild(el("li", "", "Nothing sits outside this slice."));
    } else {
      model.follow.forEach(function (item) {
        followList.appendChild(el("li", "", item));
      });
    }
    output.appendChild(followList);

    output.appendChild(el("h4", "", "Phases"));
    var phases = el("ol", "phase-list");
    model.phases.forEach(function (phase) {
      var item = el("li");
      item.appendChild(el("strong", "", phase[0]));
      item.appendChild(document.createTextNode(phase[1]));
      phases.appendChild(item);
    });
    output.appendChild(phases);

    document.getElementById("scope-status").textContent = "Scope updated for " + model.title + ".";
    return model;
  }

  function pressOnly(selector, attr, value) {
    document.querySelectorAll(selector).forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute(attr) === value ? "true" : "false");
    });
  }

  function initEstimator() {
    var controls = document.getElementById("estimator-controls");
    controls.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.service) {
        scopeState.service = button.dataset.service;
        pressOnly("[data-service]", "data-service", scopeState.service);
      }
      if (button.dataset.timeline) {
        scopeState.timeline = button.dataset.timeline;
        pressOnly("[data-timeline]", "data-timeline", scopeState.timeline);
      }
      if (button.dataset.complexity) {
        scopeState.complexity = button.dataset.complexity;
        pressOnly("[data-complexity]", "data-complexity", scopeState.complexity);
      }
      renderScope();
    });

    document.getElementById("use-summary").addEventListener("click", function () {
      var model = scopeModel();
      var message = document.getElementById("inquiry-message");
      var select = document.getElementById("inquiry-service");
      var generated = message.dataset.generated === "1";
      if (!message.value.trim() || generated) {
        message.value = model.plain;
        message.dataset.generated = "1";
      } else if (message.value.indexOf("NayanTech scope note") === -1) {
        message.value = message.value.replace(/\s+$/, "") + "\n\n" + model.plain;
      }
      if (select.querySelector('option[value="' + scopeState.service + '"]')) {
        select.value = scopeState.service;
      }
      document.getElementById("contact").scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(function () {
        (message.value.trim() ? message : document.getElementById("inquiry-name")).focus();
      }, 350);
    });

    document.getElementById("inquiry-message").addEventListener("input", function (event) {
      event.currentTarget.dataset.generated = "0";
    });

    renderScope();
  }

  function initExplorer() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[role='tab']"));
    var panels = Array.prototype.slice.call(document.querySelectorAll(".service-panel"));
    var filter = document.getElementById("capability-filter");
    var count = document.getElementById("filter-count");

    function currentFilter() {
      var selected = document.querySelector("[role='tab'][aria-selected='true']");
      return selected ? selected.dataset.filter : "all";
    }

    function apply() {
      var mode = currentFilter();
      var query = filter.value.trim().toLowerCase();
      var shown = 0;
      panels.forEach(function (panel) {
        var groupOn = mode === "all" || panel.dataset.group === mode;
        panel.hidden = !groupOn;
        var visible = 0;
        panel.querySelectorAll(".cap-card").forEach(function (card) {
          var hay = card.textContent.toLowerCase();
          var match = !query || hay.indexOf(query) !== -1;
          var show = groupOn && match;
          card.hidden = !show;
          if (show) visible += 1;
        });
        var empty = panel.querySelector(".filter-empty");
        empty.hidden = !groupOn || visible > 0 || !query;
        if (!empty.hidden) {
          var name = panel.dataset.group === "trading" ? "trading" : "app building";
          empty.textContent = 'No ' + name + ' capabilities match "' + query + '".';
        }
        shown += visible;
      });
      if (!query && mode === "all") count.textContent = shown + " capabilities";
      else if (!query) count.textContent = shown + (mode === "trading" ? " trading capabilities" : " app building capabilities");
      else count.textContent = shown + (shown === 1 ? " match" : " matches");
    }

    function selectTab(tab) {
      tabs.forEach(function (item) {
        var on = item === tab;
        item.setAttribute("aria-selected", on ? "true" : "false");
        item.tabIndex = on ? 0 : -1;
      });
      apply();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        selectTab(tab);
      });
      tab.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        var next = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
        selectTab(tabs[next]);
        tabs[next].focus();
      });
    });

    filter.addEventListener("input", apply);
    filter.addEventListener("search", apply);
    apply();
  }

  function dipPercent(points) {
    var peak = points[0];
    var maxDd = 0;
    points.forEach(function (value) {
      peak = Math.max(peak, value);
      maxDd = Math.max(maxDd, (peak - value) / peak);
    });
    return Math.round(maxDd * 1000) / 10;
  }

  function formatIndex(value) {
    return (Math.round(value * 10) / 10).toFixed(1);
  }

  function initChart() {
    var chart = document.getElementById("equity-chart");
    var line = document.getElementById("equity-line");
    var area = document.getElementById("equity-area");
    var cursor = document.getElementById("equity-cursor");
    var dot = document.getElementById("equity-dot");
    var readout = document.getElementById("scrub-readout");
    var announcement = document.getElementById("range-announcement");
    var state = { key: "90d", points: CURVES["90d"], coords: [], index: 0 };

    function project(points) {
      var width = 640;
      var height = 240;
      var pad = 18;
      var min = Math.min.apply(null, points);
      var max = Math.max.apply(null, points);
      var span = Math.max(0.1, max - min);
      var lo = min - span * 0.18;
      var hi = max + span * 0.18;
      return points.map(function (value, index) {
        var x = pad + (index / (points.length - 1)) * (width - pad * 2);
        var y = pad + (1 - (value - lo) / (hi - lo)) * (height - pad * 2);
        return [x, y];
      });
    }

    function show(index) {
      var point = state.coords[index];
      var value = state.points[index];
      state.index = index;
      cursor.setAttribute("x1", point[0].toFixed(1));
      cursor.setAttribute("x2", point[0].toFixed(1));
      dot.setAttribute("cx", point[0].toFixed(1));
      dot.setAttribute("cy", point[1].toFixed(1));
      readout.textContent = "Sample point " + (index + 1) + " of " + state.points.length + " · demo index " + formatIndex(value);
    }

    function render(key, announce) {
      state.key = key;
      state.points = CURVES[key];
      state.coords = project(state.points);
      var commands = state.coords.map(function (point, index) {
        return (index === 0 ? "M" : "L") + point[0].toFixed(1) + " " + point[1].toFixed(1);
      }).join(" ");
      var last = state.coords[state.coords.length - 1];
      var first = state.coords[0];
      line.setAttribute("d", commands);
      area.setAttribute("d", commands + " L" + last[0].toFixed(1) + " 222 L" + first[0].toFixed(1) + " 222 Z");
      document.getElementById("stat-end").textContent = formatIndex(state.points[state.points.length - 1]);
      document.getElementById("stat-dip").textContent = dipPercent(state.points).toFixed(1) + "%";
      document.getElementById("stat-points").textContent = String(state.points.length);
      document.querySelectorAll("[data-range]").forEach(function (button) {
        button.setAttribute("aria-pressed", button.dataset.range === key ? "true" : "false");
      });
      show(state.points.length - 1);
      if (announce) {
        announcement.textContent = "Showing the " + RANGE_LABEL[key] + " illustrative sample. Demo index " + formatIndex(state.points[state.points.length - 1]) + ".";
      }
    }

    function indexFromEvent(event) {
      var svgPoint = chart.createSVGPoint();
      svgPoint.x = event.clientX;
      svgPoint.y = event.clientY;
      var local = svgPoint.matrixTransform(chart.getScreenCTM().inverse());
      var nearest = 0;
      var best = Infinity;
      state.coords.forEach(function (point, index) {
        var distance = Math.abs(point[0] - local.x);
        if (distance < best) {
          best = distance;
          nearest = index;
        }
      });
      return nearest;
    }

    document.querySelectorAll("[data-range]").forEach(function (button) {
      button.addEventListener("click", function () {
        render(button.dataset.range, true);
      });
    });

    chart.addEventListener("pointermove", function (event) {
      show(indexFromEvent(event));
    });
    chart.addEventListener("pointerdown", function (event) {
      chart.setPointerCapture(event.pointerId);
      show(indexFromEvent(event));
    });
    chart.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      var next = state.index + (event.key === "ArrowRight" ? 1 : -1);
      show(Math.max(0, Math.min(state.points.length - 1, next)));
    });

    render("90d", false);
  }

  function showPanel(buttons, panels, attr, value) {
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute(attr) === value ? "true" : "false");
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute(attr) !== value;
    });
  }

  function initDevices() {
    var ios = document.getElementById("device-ios");
    var web = document.getElementById("device-web");
    document.getElementById("toggle-ios").addEventListener("click", function () {
      ios.hidden = false;
      web.hidden = true;
      document.getElementById("toggle-ios").setAttribute("aria-pressed", "true");
      document.getElementById("toggle-web").setAttribute("aria-pressed", "false");
    });
    document.getElementById("toggle-web").addEventListener("click", function () {
      ios.hidden = true;
      web.hidden = false;
      document.getElementById("toggle-ios").setAttribute("aria-pressed", "false");
      document.getElementById("toggle-web").setAttribute("aria-pressed", "true");
    });

    var iosButtons = Array.prototype.slice.call(document.querySelectorAll("[data-ios]"));
    var iosPanels = Array.prototype.slice.call(document.querySelectorAll("[data-ios-panel]"));
    iosButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        showPanel(iosButtons, iosPanels, "data-ios", button.dataset.ios);
        iosPanels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-ios-panel") !== button.dataset.ios;
        });
      });
    });

    var webButtons = Array.prototype.slice.call(document.querySelectorAll("[data-web]"));
    var webPanels = Array.prototype.slice.call(document.querySelectorAll("[data-web-panel]"));
    webButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        webButtons.forEach(function (item) {
          item.setAttribute("aria-pressed", item === button ? "true" : "false");
        });
        webPanels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-web-panel") !== button.dataset.web;
        });
      });
    });
  }

  function inquiryText() {
    var name = document.getElementById("inquiry-name").value.trim();
    var email = document.getElementById("inquiry-email").value.trim();
    var phone = document.getElementById("inquiry-phone").value.trim();
    var select = document.getElementById("inquiry-service");
    var interest = select.options[select.selectedIndex].text;
    var message = document.getElementById("inquiry-message").value.trim();
    return [
      "NayanTech inquiry",
      "",
      "Name: " + name,
      "Email: " + email,
      "Phone: " + (phone || "(not provided)"),
      "Interest: " + interest,
      "",
      "Message:",
      message,
      "",
      "Studio: Via Del Campo 28 r, Genova, Italy",
      "Phone: 3509999448"
    ].join("\n");
  }

  function setError(id, message) {
    var input = document.getElementById(id);
    var error = document.getElementById(id.replace("inquiry-", "") + "-error");
    if (id === "inquiry-name") error = document.getElementById("name-error");
    if (id === "inquiry-email") error = document.getElementById("email-error");
    if (id === "inquiry-phone") error = document.getElementById("phone-error");
    if (id === "inquiry-service") error = document.getElementById("service-error");
    if (id === "inquiry-message") error = document.getElementById("message-error");
    error.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    if (message) input.setAttribute("aria-describedby", error.id);
  }

  function validateInquiry() {
    var name = document.getElementById("inquiry-name").value.trim();
    var email = document.getElementById("inquiry-email").value.trim();
    var phone = document.getElementById("inquiry-phone").value.trim();
    var service = document.getElementById("inquiry-service").value;
    var message = document.getElementById("inquiry-message").value.trim();
    var first = null;

    function check(id, ok, text) {
      setError(id, ok ? "" : text);
      if (!ok && !first) first = document.getElementById(id);
    }

    check("inquiry-name", name.length >= 2, "Enter your name.");
    check("inquiry-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), "Enter a valid email address.");
    var phoneOk = true;
    if (phone) {
      phoneOk = /^[0-9+().\-\s]+$/.test(phone) && phone.replace(/\D/g, "").length >= 6;
    }
    check("inquiry-phone", phoneOk, "Enter a phone number with at least 6 digits, or leave it blank.");
    check("inquiry-service", Boolean(service), "Select a service.");
    check("inquiry-message", message.length >= 12, "Add a few sentences so we know what you need.");
    if (first) first.focus();
    return !first;
  }

  function initInquiry() {
    var form = document.getElementById("inquiry-form");
    var result = document.getElementById("inquiry-result");
    var summary = document.getElementById("inquiry-summary");
    var stale = document.getElementById("inquiry-stale");
    var copyButton = document.getElementById("copy-inquiry");
    var whatsapp = document.getElementById("whatsapp-inquiry");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateInquiry()) return;
      var text = inquiryText();
      preparedSnapshot = text;
      summary.textContent = text;
      whatsapp.href = "https://wa.me/393509999448?text=" + encodeURIComponent(text);
      stale.hidden = true;
      result.hidden = false;
      document.getElementById("inquiry-heading").focus();
    });

    form.addEventListener("input", function () {
      if (preparedSnapshot) stale.hidden = false;
    });

    copyButton.addEventListener("click", function () {
      var text = summary.textContent || "";
      var done = function (ok) {
        copyButton.textContent = ok ? "Copied" : "Select the summary and copy";
        window.setTimeout(function () {
          copyButton.textContent = "Copy summary";
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          done(true);
        }).catch(function () {
          done(fallbackCopy(text));
        });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  function fallbackCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  function initNav() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          if (link.getAttribute("href") === "#" + entry.target.id) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0.01 });
    links.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) observer.observe(section);
    });
  }

  initExplorer();
  initChart();
  initDevices();
  initEstimator();
  initInquiry();
  initNav();
})();
