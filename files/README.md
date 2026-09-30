# Your site — setup

Nine pages, one stylesheet, one script. No build step, no framework, no
dependencies. Open `index.html` in a browser right now and it works.

```
index.html        Homepage
medicare.html     Medicare + screener
health.html       ACA + screener
life.html         Life & final expense + screener
about.html        About you
contact.html      Contact
not-a-fit.html    Where disqualified people land (noindex)
thanks.html       Where qualified people land (noindex)
privacy.html      Placeholder — needs review before publishing
style.css         All styling
screener.js       All three questionnaires, as editable data
```

---

## Step 1: find and replace

Do these in order, across every `.html` file. Counts are how many hits to expect.

| Find | Replace with | Hits |
|---|---|---|
| `+15555550100` | your number, digits only, e.g. `+15125551234` | 38 |
| `(555) 555-0100` | your number as you want it displayed | 38 |
| `you@yourdomain.com` | your real email | 20 |
| `[YOUR NAME]` | your name | 40 |
| `[STATES]` | e.g. `Texas and Oklahoma` | 17 |
| `[NUMBER]` | your NPN, and the two TPMO counts | 15 |
| `[STREET ADDRESS]` | your office address | 10 |
| `[CITY, STATE ZIP]` | e.g. `Austin, TX 78704` | 10 |
| `[AGENCY NAME]` | your agency, or delete | 9 |
| `[Monday to Friday...]` | your real hours | 8 |
| `[CITY, STATE]` | e.g. `Austin, Texas` | 6 |
| `[CARRIERS]` | the carriers you're appointed with | 3 |
| `[CITY]`, `[REGION]`, `[X]`, `[DATES]`, `[DATE]`, `[PHONE]` | the obvious thing | 1–2 each |

Careful with the two `+15555550100` formats — one is the `tel:` link that
actually dials, the other is the visible text. Both need changing or the phone
number on screen won't match the number it calls.

The `[NUMBER]` hits are two different things: your NPN, and the two counts in the
TPMO disclaimer ("we represent X organizations which offer Y products"). Get
those counts from your carrier compliance contact.

---

## Step 2: three settings in `screener.js`

At the top of the file:

```js
var FORM_ENDPOINT = "";     // where submissions go
var LICENSED_ZIP3 = [];     // ZIP prefixes you're licensed in
var HEALTHSHERPA_LINK = ""; // your branded enrollment link
```

**FORM_ENDPOINT** — sign up at formspree.io, create a form, paste its endpoint
URL. Free tier handles 50 submissions a month, which is plenty to start. Leave it
empty while testing and answers log to the browser console instead of sending.

Do not build your own storage for this. You're collecting names, phones, ZIPs,
and income ranges, and a hosted endpoint keeps that out of your hands.

**LICENSED_ZIP3** — the first three digits of ZIP codes in your licensed states.
There's a commented-out Texas example in the file. Leave the array empty and
every ZIP is accepted, which is fine if you'd rather sort out geography on the
phone.

**HEALTHSHERPA_LINK** — also paste this into the `href` on line with
`Browse plans and prices` in `thanks.html`.

---

## Step 3: edit the questions

All three questionnaires are plain data in the `SCREENERS` object in
`screener.js`. To change a question, change the text. To add an option, add a
line. You should never need to touch the engine below the `---- ENGINE ----`
comment.

To disqualify on an answer, add `disqualify: "code"` to that option:

```js
{ label: "I'm under 65 and not on Medicare", disqualify: "under65" }
```

Then add matching copy to the `REASONS` object in `not-a-fit.html` so that
person sees an explanation written for their situation rather than the generic
one. The five existing codes are `area`, `under65`, `medicare`, `timing`, `age`.

---

## Step 4: publish

Cloudflare Pages, free, and you don't need a build command:

1. Push this folder to a GitHub repo
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo
3. Build command: leave empty. Output directory: `/`
4. Add your domain under Custom domains. SSL is automatic.

Netlify works identically if you prefer it — drag the folder onto
app.netlify.com/drop and it's live in about ten seconds, no repo needed. Good for
testing, though you'll want the git connection eventually so edits deploy
themselves.

---

## Step 5: before you go live

- [ ] Send `medicare.html` copy and the Medicare questions to carrier compliance.
      Wait for written sign-off. Lead-generation pages routinely need carrier
      submission, and the TPMO disclaimer wording changes between plan years —
      don't trust the version in this file without checking.
- [ ] Replace `privacy.html` with something an attorney or your compliance
      contact has reviewed.
- [ ] Test all three screeners on your actual phone. Walk every branch,
      including each disqualify path, and confirm the phone number dials.
- [ ] Confirm a submission actually arrives in your email from Formspree.
- [ ] Claim your Google Business Profile and add the URL. It will drive more
      calls than the site does.

---

## Notes on what's built in

**Accessibility.** Body text is Atkinson Hyperlegible, designed by the Braille
Institute for low-vision readers, at 19px. Every tap target is at least 56px.
Keyboard focus is visible. Screener errors announce to screen readers via
`role="alert"`. This is the main design constraint given who your Medicare
visitors are — resist shrinking the type.

**No health questions anywhere.** That's deliberate and it's what keeps you out
of PHI territory and off HIPAA-tier tooling. If you add a question about
conditions or medications, that changes and you'll need a signed BAA with
whoever stores the data. Don't.

**The screener advances on tap.** Choosing a radio option moves to the next
question immediately — no Continue press needed. Fewer taps, less to explain on
the phone. The Continue button stays for the typed and dropdown questions.

**Life and final expense never appear on the Medicare page.** Keep it that way.
CMS restricts cross-selling non-health products in Medicare sales interactions,
and the three funnels are built to stay separate.
