/* ============================================================
   Screener engine
   ------------------------------------------------------------
   All three questionnaires live in SCREENERS below as plain data.
   Edit questions there. You should not need to touch the engine.

   A page activates one by including:
     <div id="screener" data-screener="medicare"></div>
   ============================================================ */

/* ---- SETTINGS: edit these three lines ---------------------- */

// Where submissions go. Sign up at formspree.io (free tier is fine),
// create a form, paste its endpoint URL here.
// Leave as "" while testing — answers log to the browser console instead.
var FORM_ENDPOINT = "";

// ZIP prefixes (first 3 digits) you are licensed in.
// Example for Texas: ["733","750","751","752","753","754","755","756","757",
//                     "758","759","760","761","762","763","764","765","766",
//                     "767","768","769","770","772","773","774","775","776",
//                     "777","778","779","780","781","782","783","784","785",
//                     "786","787","788","789","790","791","792","793","794",
//                     "795","796","797","798","799"]
// Leave the array empty to accept every ZIP code.
var LICENSED_ZIP3 = [];

// Your HealthSherpa branded enrollment link, for the ACA outcome page.
var HEALTHSHERPA_LINK = "https://www.healthsherpa.com/";

/* ---- QUESTIONS -------------------------------------------- */

var SCREENERS = {

  medicare: {
    label: "Medicare",
    intro: "Four quick questions. No health questions, and nothing here enrolls you in anything.",
    questions: [
      {
        id: "zip",
        kind: "zip",
        title: "What's your ZIP code?",
        help: "This tells me which plans are available where you live.",
        label: "ZIP code"
      },
      {
        id: "situation",
        kind: "choice",
        title: "Which of these sounds like you?",
        options: [
          { label: "I'm 64, or turning 65 within the next 3 months" },
          { label: "I'm 65 or older" },
          { label: "I'm under 65 and on Medicare because of a disability" },
          { label: "I'm under 65 and not on Medicare", disqualify: "under65" }
        ]
      },
      {
        id: "parts",
        kind: "choice",
        title: "Do you already have Medicare Part A and Part B?",
        help: "If you're not sure, that's a completely normal answer.",
        options: [
          { label: "Yes, both" },
          { label: "Part A only" },
          { label: "Not yet" },
          { label: "I'm not sure" }
        ]
      },
      {
        id: "priority",
        kind: "choice",
        title: "What matters most to you right now?",
        options: [
          { label: "Keeping the doctors I already see" },
          { label: "Lowering what I pay each month" },
          { label: "Better prescription coverage" },
          { label: "Extras like dental, vision, or hearing" },
          { label: "I'd like someone to explain the differences" }
        ]
      }
    ],
    consent: "I'd like to be contacted about Medicare plan options. I understand that submitting this form does not enroll me in any plan."
  },

  health: {
    label: "Health insurance",
    intro: "Five quick questions, then I'll point you to real plans and prices for your county.",
    questions: [
      {
        id: "zip",
        kind: "zip",
        title: "What's your ZIP code?",
        help: "Marketplace plans and prices are set county by county.",
        label: "ZIP code"
      },
      {
        id: "household",
        kind: "choice",
        title: "How many people need coverage?",
        options: [
          { label: "Just me" },
          { label: "Two of us" },
          { label: "Three or four" },
          { label: "Five or more" }
        ]
      },
      {
        id: "current",
        kind: "choice",
        title: "Does anyone in your household have coverage now?",
        options: [
          { label: "Coverage through a job" },
          { label: "Medicaid or CHIP" },
          { label: "Medicare", disqualify: "medicare" },
          { label: "No coverage right now" }
        ]
      },
      {
        id: "income",
        kind: "choice",
        title: "Roughly what do you expect your household to earn this year?",
        help: "An estimate is fine. Subsidies are based on projected income, and we can adjust it later.",
        options: [
          { label: "Under $20,000" },
          { label: "$20,000 to $40,000" },
          { label: "$40,000 to $75,000" },
          { label: "$75,000 to $125,000" },
          { label: "Over $125,000" },
          { label: "I'd rather talk about it" }
        ]
      },
      {
        id: "timing",
        kind: "choice",
        title: "Has anything changed for you recently?",
        help: "Outside of Open Enrollment, certain life events let you enroll any time of year.",
        options: [
          { label: "It's Open Enrollment right now" },
          { label: "I lost my coverage" },
          { label: "I moved" },
          { label: "I got married or divorced" },
          { label: "I had or adopted a baby" },
          { label: "Nothing has changed", disqualify: "timing" }
        ]
      }
    ],
    consent: "I'd like to be contacted about marketplace health coverage."
  },

  life: {
    label: "Life and final expense",
    intro: "Four quick questions. Health questions come later, on the carrier's own application.",
    questions: [
      {
        id: "state",
        kind: "state",
        title: "What state do you live in?",
        label: "State"
      },
      {
        id: "age",
        kind: "choice",
        title: "What's your age?",
        options: [
          { label: "Under 50" },
          { label: "50 to 64" },
          { label: "65 to 74" },
          { label: "75 to 85" },
          { label: "Over 85", disqualify: "age" }
        ]
      },
      {
        id: "purpose",
        kind: "choice",
        title: "What would this coverage be for?",
        options: [
          { label: "Funeral and final expenses" },
          { label: "Replacing my income for my family" },
          { label: "Paying off a mortgage" },
          { label: "Leaving something behind" },
          { label: "I'm not sure yet" }
        ]
      },
      {
        id: "amount",
        kind: "choice",
        title: "Roughly how much coverage are you thinking about?",
        options: [
          { label: "Under $25,000" },
          { label: "$25,000 to $100,000" },
          { label: "$100,000 to $500,000" },
          { label: "Over $500,000" },
          { label: "I don't know yet" }
        ]
      }
    ],
    consent: "I'd like to be contacted about life insurance options."
  }
};

/* ---- ENGINE: you shouldn't need to edit below this line ---- */

var STATES = ["Alabama","Alaska","Arizona","Arkansas","California","Colorado",
  "Connecticut","Delaware","District of Columbia","Florida","Georgia","Hawaii",
  "Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine",
  "Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri",
  "Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico",
  "New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon",
  "Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee",
  "Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin",
  "Wyoming"];

(function () {
  var mount = document.getElementById("screener");
  if (!mount) return;

  var key = mount.getAttribute("data-screener");
  var config = SCREENERS[key];
  if (!config) return;

  var step = 0;
  var answers = { line: config.label };
  var total = config.questions.length + 1; // questions plus the contact step

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function leave(url) { window.location.href = url; }

  function progressBar() {
    var pct = Math.round((step / total) * 100);
    return '<div class="progress">' +
      '<span>Question ' + (step + 1) + ' of ' + total + '</span>' +
      '<span class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></span>' +
      '</div>';
  }

  function backButton() {
    return step > 0
      ? '<button type="button" class="btn btn-quiet" data-back>Go back</button>'
      : '';
  }

  function render() {
    if (step < config.questions.length) {
      renderQuestion(config.questions[step]);
    } else {
      renderContact();
    }
    var first = mount.querySelector("input, select, button");
    if (first && step > 0) first.focus();
  }

  function renderQuestion(q) {
    var html = '<div class="step">' + progressBar() +
      '<h2 class="q-title">' + esc(q.title) + '</h2>' +
      (q.help ? '<p class="q-help">' + esc(q.help) + '</p>' : '');

    if (q.kind === "choice") {
      html += '<fieldset class="options"><legend>' + esc(q.title) + '</legend>';
      q.options.forEach(function (opt, i) {
        html += '<label class="option">' +
          '<input type="radio" name="' + esc(q.id) + '" value="' + esc(opt.label) + '" data-idx="' + i + '">' +
          '<span>' + esc(opt.label) + '</span></label>';
      });
      html += '</fieldset>';
    } else if (q.kind === "zip") {
      html += '<div class="field"><label for="f-zip">' + esc(q.label) + '</label>' +
        '<input type="text" id="f-zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5"></div>';
    } else if (q.kind === "state") {
      html += '<div class="field"><label for="f-state">' + esc(q.label) + '</label>' +
        '<select id="f-state" name="state"><option value="">Choose your state</option>';
      STATES.forEach(function (s) { html += '<option>' + esc(s) + '</option>'; });
      html += '</select></div>';
    }

    html += '<p class="error" role="alert" data-error></p>' +
      '<div class="screener-nav">' +
      '<button type="button" class="btn" data-next>Continue</button>' +
      backButton() + '</div></div>';

    mount.innerHTML = html;

    // Choosing an option advances immediately. Fewer taps, less to explain.
    mount.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.addEventListener("change", function () { advance(q); });
    });
    mount.querySelector("[data-next]").addEventListener("click", function () { advance(q); });
    var back = mount.querySelector("[data-back]");
    if (back) back.addEventListener("click", function () { step--; render(); });
  }

  function advance(q) {
    var err = mount.querySelector("[data-error]");
    err.textContent = "";

    if (q.kind === "choice") {
      var picked = mount.querySelector('input[name="' + q.id + '"]:checked');
      if (!picked) { err.textContent = "Please choose one of the options above."; return; }
      answers[q.id] = picked.value;
      var opt = q.options[Number(picked.getAttribute("data-idx"))];
      if (opt.disqualify) { leave("not-a-fit.html?why=" + encodeURIComponent(opt.disqualify)); return; }

    } else if (q.kind === "zip") {
      var zip = mount.querySelector("#f-zip").value.trim();
      if (!/^\d{5}$/.test(zip)) { err.textContent = "Please enter a 5-digit ZIP code."; return; }
      if (LICENSED_ZIP3.length && LICENSED_ZIP3.indexOf(zip.slice(0, 3)) === -1) {
        leave("not-a-fit.html?why=area"); return;
      }
      answers.zip = zip;

    } else if (q.kind === "state") {
      var st = mount.querySelector("#f-state").value;
      if (!st) { err.textContent = "Please choose your state."; return; }
      answers.state = st;
    }

    step++;
    render();
  }

  function renderContact() {
    mount.innerHTML = '<div class="step">' + progressBar() +
      '<h2 class="q-title">Last one. How should I reach you?</h2>' +
      '<p class="q-help">I answer my own phone. If I miss you, I call back the same day.</p>' +
      '<div class="field"><label for="f-name">First name</label>' +
      '<input type="text" id="f-name" autocomplete="given-name"></div>' +
      '<div class="field"><label for="f-phone">Phone number</label>' +
      '<input type="tel" id="f-phone" autocomplete="tel" inputmode="tel"></div>' +
      '<div class="field"><label for="f-email">Email <span style="font-weight:400">(optional)</span></label>' +
      '<input type="email" id="f-email" autocomplete="email"></div>' +
      '<div class="field"><label for="f-time">Best time to call</label>' +
      '<select id="f-time"><option>Morning</option><option>Afternoon</option>' +
      '<option>Evening</option><option>Any time</option></select></div>' +
      '<label class="consent"><input type="checkbox" id="f-consent">' +
      '<span>' + esc(config.consent) + '</span></label>' +
      '<p class="error" role="alert" data-error></p>' +
      '<div class="screener-nav"><button type="button" class="btn" data-send>Send this to me</button>' +
      backButton() + '</div>' +
      '<p class="fine" style="margin-top:1.5rem">I will never ask for your Social Security number, ' +
      'Medicare number, or bank details by web form or email.</p></div>';

    mount.querySelector("[data-send]").addEventListener("click", submit);
    mount.querySelector("[data-back]").addEventListener("click", function () { step--; render(); });
  }

  function submit() {
    var err = mount.querySelector("[data-error]");
    var name = mount.querySelector("#f-name").value.trim();
    var phone = mount.querySelector("#f-phone").value.trim();
    var digits = phone.replace(/\D/g, "");

    if (!name) { err.textContent = "Please enter your first name."; return; }
    if (digits.length < 10) { err.textContent = "Please enter a 10-digit phone number."; return; }
    if (!mount.querySelector("#f-consent").checked) {
      err.textContent = "Please check the box so I know it's okay to contact you.";
      return;
    }
    err.textContent = "";

    answers.name = name;
    answers.phone = phone;
    answers.email = mount.querySelector("#f-email").value.trim();
    answers.bestTime = mount.querySelector("#f-time").value;

    var btn = mount.querySelector("[data-send]");
    btn.textContent = "Sending…";
    btn.disabled = true;

    var done = function () { leave("thanks.html?line=" + encodeURIComponent(key)); };

    if (!FORM_ENDPOINT) {
      console.log("No FORM_ENDPOINT set. Answers were:", answers);
      done();
      return;
    }

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(answers)
    }).then(done).catch(function () {
      btn.textContent = "Send this to me";
      btn.disabled = false;
      err.textContent = "That didn't go through. Please call me instead and I'll take it down by phone.";
    });
  }

  render();
})();
