# Project 3 — prompt chain tool, final video

A 3–5 minute persona walkthrough. Target length **4:00**; the beat sheet below
runs about 4:10 at a normal reading pace, which leaves room to breathe.

---

## 0. Before you press record — one blocker

**The Supabase project is unreachable.** `ekkpefnoxntdosrlpfmw.supabase.co` now
returns NXDOMAIN from every resolver, which is what a **paused free-tier
project** looks like from the outside. All three apps are affected: the public
app currently renders "No topic is scheduled yet", and neither admin app can
sign anybody in.

Fix it first, at <https://supabase.com/dashboard> — the project will be listed
as paused, with a **Restore project** button. Restoring keeps all the data and
takes a few minutes. Nothing in this script can be filmed until it is back.

Then check these three in order:

1. `https://daily-quip-chains.vercel.app/login` signs you in and lands on the
   chain list (not on the public app — that was the redirect-URL problem).
2. The **Image → captions** chain still has its three steps.
3. One run finishes. The first run after a restore is the slowest.

---

## 1. The persona — this is also what you submit as the written answer

> **Priya Raman, prompt editor at Daily Quip.** She is staff, not a developer:
> she owns how the app's captions sound and has superadmin access to the
> internal tools, but she does not ship code. Her job is to keep the jokes
> specific and in-voice, which means editing the prompts behind them.

Rename her if you like — just keep the role, because the rubric asks for "an
authorized prompt-chain creator or tester."

**Her goal in this video:** get the *Image → captions* chain to stop writing
captions that would fit any photo, and start writing captions about the photo
in front of it.

**Her original problem:** the prompts that write Daily Quip's captions used to
live in the codebase. She could not change a word without filing a ticket, she
could not see what the model was actually sent, and when she did get a change
made she had no way to tell whether it helped — only a vague sense that this
week's captions read better than last week's.

---

## 2. What to have open before you hit record

| Tab | URL |
| --- | --- |
| 1 | `https://daily-quip-chains.vercel.app/login` — **signed out**, so the wall is the first thing on screen |
| 2 | the **older** commit deployment (see §5) — also signed out |
| 3 | the photo you will upload, saved and ready in the file picker |

Use a photo with a lot of specific junk in it — a laundry room, a desk the
night before a deadline, a dorm kitchen sink. The whole point of the edit you
make on camera is that the captions start naming things in the picture, and
that only lands if there are things to name.

Set the theme to **System** before you start. Close the Claude window and any
terminal. 1080p, no bookmarks bar.

---

## 3. The beat sheet

### 0:00–0:30 · Who she is, and what is in her way

*On screen: the login page, signed out.*

> "I'm Priya Raman, and I'm the prompt editor at Daily Quip — I own how our
> captions sound. I'm staff, not an engineer. Which used to mean that the
> prompts writing our jokes lived in a file I wasn't allowed to touch. I'd
> email a change, wait for a deploy, and then have no idea whether it worked,
> because all I ever saw was the finished caption — never what the model was
> actually asked.
>
> This is the tool that fixed the first half of that. Note that it starts here:
> signed out. There's nothing to see until I prove who I am, and that's
> deliberate — these prompts are the product."

### 0:30–1:00 · In, and into the chain

*Sign in with Google. Land on the chain list. Open **Image → captions**.*

> "I'm in as a superadmin, which is the only kind of account this tool accepts.
> Here's every chain we run. The ones at the top are pipelines — they execute
> step by step. *Image → captions* is the one I spend my week in: it takes a
> photo, describes it, works out what's funny about it, then writes five
> captions. Three steps, and each one reads the one before it.
>
> I can add a step, edit one, change which model answers it, or move it — this
> picker renumbers the whole chain server-side, so the positions never collide."

*Briefly: open the `→ n` picker on step 2, move it to 3, then move it back.*

### 1:00–1:40 · A real run

*Back on the chain page, upload the photo, press **Run 3 steps**.*

> "So: today's photo. This is our laundry room at eleven at night, and I want
> five captions out of it."

*Land on the receipt. Scroll through the three steps.*

> "Every step is kept — which model answered, how long it took, and this is the
> part I care about most: the exact prompt that got sent, with the placeholders
> already filled in. That's step one's description sitting inside step three's
> prompt. I've never been able to see that before."

*Read two of the five captions aloud.*

> "And here's my problem. These are... fine. They're competent jokes about
> doing laundry. But any photo of any laundry room would have got the same five
> captions. Nothing in there is about *this* room."

### 1:40–2:10 · She edits the prompt herself

*Open step 3 (**Write five captions**) in the editor. In the template, change
the line*

```
- specific and observational, not a generic joke
```

*to*

```
- every caption must name something actually visible in this photo
- at least two should sound like something overheard in the room
```

*Save.*

> "So I'll fix it. One line out, two lines in — and I'm making this change
> myself, in about fifteen seconds, with no ticket and no deploy. The editor
> closes itself once the save lands; that's a small thing that came out of
> feedback, and when you're editing four steps in a row you feel it."

### 2:10–3:00 · The upgrade

*On the run receipt, scroll to **Iterate on this** and press **Re-run this
same input**.*

> "Here's what's new this week, and it's the whole reason I can actually do my
> job now. *Re-run this same input.* It takes the photo I already uploaded and
> sends it back through the chain as it stands now — I don't re-upload
> anything, I don't retype anything. The input is held still so the only thing
> that moved is my edit."

*It lands on the comparison page. Point at things in this order.*

> "And it drops me straight into the comparison. Earlier run on the left, the
> one I just made on the right. **Identical input** — it's telling me the
> experiment was clean.
>
> Step one, same prompt. Step two, same prompt. Step three: **prompt changed,
> two lines** — and there it is. Red is the line I took out, green is what I
> put in. I'm not reading two long prompts and playing spot-the-difference;
> it's showing me the difference.
>
> And then the thing I'm actually here for — the two sets of captions, side by
> side, from the same photo. Left: generic laundry jokes. Right: *[read one
> that names something in the photo]*. That's the edit working, and I can see
> it working."

### 3:00–3:40 · Before and after, on the old version

*Switch to tab 2 — the older commit deployment. Sign in, open the same chain
and a run.*

> "This is the same app from last week's commit, and this is the part of my
> week that's gone. Look at this run — no *re-run*, no *compare*. To do what I
> just did, I'd retype my input from memory, which already breaks the
> comparison; wait for a new run; then open both receipts in two tabs and
> flick between them, reading two walls of prompt text to find the one line I
> changed, and holding ten captions in my head to decide whether five of them
> got better.
>
> I did that for two weeks. Twice I talked myself into keeping an edit that
> hadn't actually changed anything, because 'it feels sharper' is not
> evidence."

*Switch back to tab 1, on the comparison.*

> "This is evidence."

### 3:40–4:10 · PM feedback, and the close

*Glance at the media gallery (`View media`), then the theme toggle, then sign
out.*

> "Two bits of feedback got me here. [**→ your PM's actual words**] The first
> was about the access wall: don't loosen it. So everything new this week went
> in behind exactly the same superadmin check — the re-run button, the
> comparison, all of it — and you watched the app refuse to show me anything
> until I signed in.
>
> The second was that a tool for editing prompts has to show the prompt, not
> just the result. That's where the step receipt came from, and the comparison
> is that same idea pushed one step further: don't just show me what was sent,
> show me what changed.
>
> Light, dark, or follow the system — my call, which matters when I'm reading
> prompt diffs at midnight. And when I sign out, it's a wall again.
>
> I'm Priya, and I can finally tell whether my edits are working."

---

## 4. The PM feedback beat — say the true version

The rubric wants **concrete** feedback and the revision it caused. The two
slots in the 3:40 beat are written to be filled with whatever your PM actually
said. If what you got was "everything looked good," then say that and point at
what it confirmed — a confirmation is feedback, and the honest version scores
better than an invented complaint:

> "The feedback on last week's version was that it was right as it stood — the
> access wall, the step receipts, the theme modes, keep all of it. So I didn't
> touch any of it. Which left the one thing nobody had asked about yet: the
> tool could show me what a prompt sent, but it still couldn't tell me whether
> changing that prompt helped. That's the gap I asked for this week, and that's
> the comparison view."

That is true, it is specific, and it connects the feedback to the revision —
which is what the 15 points are for. Do **not** invent a quote.

If you also want a second, smaller example to name: the step editor used to
stay open after every save, so adding three steps meant dismissing three forms.
That came out of using it and is fixed in commit `d75218d`.

---

## 5. The two Vercel URLs you need

| Role in the video | Commit | What it is |
| --- | --- | --- |
| **after** — submit this one | `0d7f35f` | Re-run + compare. Pushed just now. |
| **before** — tab 2 | `d75218d` | Everything except re-run and compare. |

Getting a commit-specific URL:

1. <https://vercel.com> → the **daily-quip-chains** project → **Deployments**.
2. Find the row for the commit. The newest is `Re-run an input and compare two
   runs step for step`.
3. Click the row, then copy the URL at the top of the deployment page — the
   long one with a hash in it, like
   `daily-quip-chains-abc123xyz-yourname.vercel.app`. Not the short
   `daily-quip-chains.vercel.app`, which always points at the latest.

**One catch on the "before" URL.** The environment variables were added to the
project *after* `d75218d` first deployed, and a Next build inlines the public
ones at build time. So the original `d75218d` deployment is dead — it will
500 or fail to sign in. Use the **redeploy** of `d75218d`, the one you made
after adding the variables; in the Deployments list it is the later row that
still shows the `Close the step editor once the save lands` commit. Open it
signed-out in Incognito and confirm it reaches a login page before you record.

If no working `d75218d` deployment exists, redeploy it: click its row → the
`⋯` menu → **Redeploy**.

---

## 6. Submission checklist

- [ ] Supabase project restored, and one run completes end to end
- [ ] YouTube upload set to **Unlisted** (or Loom link set to viewable by
      anyone) — verify it in an Incognito window, signed out
- [ ] Video is between 3:00 and 5:00
- [ ] Commit-specific URL for `0d7f35f`, and it is the version in the video
- [ ] That URL opens signed-out in Incognito and shows the login wall, not an
      error — Deployment Protection stays off
- [ ] Persona identification pasted in: the paragraph in §1
- [ ] Your PM can actually sign in. They will need a Google account with
      `profiles.is_superadmin = true`; if the PM is meant to click around,
      that row has to exist for them.

## 7. Recording notes

- Stay in character from the first word to the last. The 30 points for the
  walkthrough are partly for not breaking character, and the easiest break is
  saying "so here I've implemented…" — Priya didn't implement anything, she
  asked for it.
- Don't narrate the schema, the SQL functions or the diff algorithm. Priya
  doesn't know them and doesn't care.
- Let the run take as long as it takes. Dead air while three model calls land
  is more convincing than a cut, and the pending button says what is happening.
- If a run fails on camera, keep going — the failure lands on a receipt that
  shows which step died and on what. That is the tool working.
