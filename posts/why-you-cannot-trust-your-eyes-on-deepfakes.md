---
title: Why you cannot trust your eyes on deepfakes
date: 2026-12-29
summary: People are close to guessing when they judge whether a video is real, and detection software struggles too. Here is what gives a deepfake away, and what to do when you are not sure.
cover: blend
---

In early 2024, someone in the finance team of the engineering company Arup joined a video call. The chief financial officer seemed to be there, along with other colleagues. After the call, the employee sent out about 200 million Hong Kong dollars, roughly 25 million US dollars. The people on the call were [reported to be deepfakes](https://www.cfodive.com/news/scammers-siphon-25m-engineering-firm-arup-via-ai-deepfake-cfo/716501/).

It is easy to think, “I would have noticed.” The evidence says you probably should not count on it.

## How good are people at this?

A [2024 review](https://doi.org/10.1016/j.chbr.2024.100538) combined the results of 56 studies in which people tried to tell real media from fake. On average they were right about 56% of the time. Tossing a coin would give you 50%, and the difference was too small to rule out chance.

The usual advice is to look for strange hands, odd blinking or a blurry edge around the face. These signs are real, but they are faults of particular tools. When the tools improve, the faults disappear, and the advice quietly goes out of date.

## A deepfake is not a mask

In my [first post](/blog/how-face-anti-spoofing-works/) I wrote about people holding a photo, a screen or a mask up to a camera. A deepfake is a different kind of attack, because it happens in a different place.

{{figure deepfake-detection 1}}

A printed photo has to fool the camera. A deepfake changes the video itself. This matters in practice: a check that looks for paper and screens may have nothing to find in an altered video.

## What a detector looks for

Software can examine details that people miss. Broadly, there are two places to look.

{{figure deepfake-detection 2}}

**Within one frame**, a swapped face has to be blended into the original picture. The join can leave small differences in colour, light or sharpness.

**Across frames**, the face has to stay consistent. If each frame is altered slightly differently, small features can shift or flicker in ways a real face would not.

## So can we leave it to software?

Not yet. Researchers collected deepfakes that were really shared online in 2024 and [tested existing detectors on them](https://arxiv.org/abs/2503.02857). Detectors that did well on older research datasets did far worse here. Many of the freely available ones were close to random guessing.

The reason will sound familiar if you read my first post. A detector learns the fakes it has been shown. New tools make new kinds of fakes, with different faults, and the old lessons stop working.

There is some good news in the same study. Detectors improved when they were trained further on the newer examples. Detection is not hopeless, but it is not something you build once and forget.

## What you can do

If your eyes and your software can both be wrong, do not let the video decide on its own.

- **Check through another channel.** If a video call asks for money or a password, hang up and call the person on a number you already have.
- **Be careful with urgency and secrecy.** “Do it now” and “tell nobody” are signs of a scam, however real the face looks.
- **Agree on a rule in advance.** At work, large payments can need a second person to approve them. At home, a family can choose a code word.
- **Look for the source.** Before you share a surprising clip, see whether a source you trust has published it too.

None of these depend on spotting a fake, so they will still work when the fakes get better.

## In short

- People are only slightly better than a coin toss at spotting deepfakes, if they are better at all.
- Detectors help, but they need to keep learning as the fakes change.
- For anything important, confirm it another way.

To see these ideas as diagrams, visit my page on [deepfake detection](/research/deepfake-detection/).
