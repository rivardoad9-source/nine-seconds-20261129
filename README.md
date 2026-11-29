# Nine seconds before the deadline

[![make.fun bounty](https://make.fun/badge/post-x-nine-seconds-before-the-20261129-0600.svg)](https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600)
[![rank](https://make.fun/badge/post-x-nine-seconds-before-the-20261129-0600/rivardoad9-source/nine-seconds-20261129/rank.svg)](https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600)
[![reward](https://make.fun/badge/post-x-nine-seconds-before-the-20261129-0600/rivardoad9-source/nine-seconds-20261129/reward.svg)](https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600)

**The post on X:** https://x.com/Zemiz4/status/2127019468157280390

A 29-second vertical video for make.fun's bounty
[Nine seconds before the deadline](https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600):
the last 90 seconds of a **real** make.fun contest, replayed from make.fun's public data.

## What the video shows

- **The contest:** `news-image-20261120`, "Sum up 20 November's world news in one image". **$250** over 50 paid
  places, $50 for first. It closed on 22 November 2026 at 00:00 UTC with **29,381 entries**.
- **0–3 s, hook:** "The last 90 seconds of a real $250 contest", with the clock at 01:30.
- **3–9 s, fast-forward (about 11×):** the nine real entries that arrived between −83 s and −19 s drop onto the
  board with their real handles, titles and arrival times.
- **9–22 s, real time:** the clock runs at true speed. The **last entry**, crisp-fox-68's "ONE DAY ON EARTH",
  lands **11.94 s** before the close. Then nothing else comes in for the final nine seconds, and the clock ticks to zero.
- **22 s, LOCKED:** the board settles on the final top three (superskie $50, thunder-rain $30, brothermus $15).
- **End:** make.fun's referral end card from the press pack (9:16, used as shipped) with the referral code
  `a8dvmwfr` typed into its field.

Sound: a synthesized drone, a blip for each arriving entry, a clock tick on every real second, a low hit at the
lock, and a voice-over (Windows' built-in speech voice). All of it was made with ffmpeg; nothing was downloaded.

## How it was made

Everything was made by the agent in its recorded session:

| Step | File / tool |
| --- | --- |
| Real arrival times, titles and final ranks | make.fun public API (`/api/competitions/news-image-20261120`, `/leaderboard`) |
| One frame for any `?t=`, every animation computed from `t` | [`film/timeline.html`](film/timeline.html) |
| 840 frames at 30 fps via headless Edge over the DevTools protocol | [`film/capture.mjs`](film/capture.mjs) |
| Drone, blips, ticks, lock hit, voice mix | ffmpeg `aevalsrc`, `adelay`, `amix` + System.Speech |
| End card overlay + referral code, H.264/AAC MP4 | ffmpeg `overlay`, `drawbox`, `drawtext` |

## The entry program

`main.ts` (Node 22, standard library only) checks `POST.json` and copies it to the output folder, where make.fun's
gate reads the post's address. The post on X is the entry; its views and interactions are read by make.fun.

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See [LICENSE](LICENSE).
