---
title: How face anti-spoofing works
date: 2026-12-27
summary: A face recognition system knows whose face it sees, but not whether that face is really there. Here is how the missing check works, and why it is hard.
cover: replay
---

Hold a photo of someone in front of a face recognition camera, and the system may do exactly what it was built to do. It finds a face, compares it with the ones it knows, and reports a match. The match is even correct. The problem is that nobody is there.

Face anti-spoofing, also called liveness detection or presentation attack detection, is the check that closes this gap. It asks a different question. Not “whose face is this?” but “is this a real, live person?”

## What the camera might be looking at

An attacker does not need to change the software. They only need something to show the camera.

{{figure face-anti-spoofing 1}}

These attacks differ in effort. A printed photo costs almost nothing. A replayed video adds movement, so a simple “please blink” test may not be enough. A mask has real depth, which defeats checks that only look for a flat surface.

## Two kinds of clue

A copy of a face is never quite the same as the face. The differences show up in two places.

{{figure face-anti-spoofing 2}}

**Clues in space** are found inside a single picture. Paper has a print pattern. A screen has a grid of pixels, and it can reflect the light around it. Skin has neither. A model can learn to notice these fine textures, even when a person looking at the picture would not.

**Clues in time** appear only when you compare one frame with the next. A living face is never completely still: the eyes blink, the head turns, and the near parts of the face move differently from the far parts. A photo moves as one stiff piece.

Each kind has a weakness. Fine texture can disappear when the camera is poor or the image is compressed. Movement can be copied by a good video. This is why I am interested in using both together, and it is the subject of [my doctoral research](/research/face-anti-spoofing/).

## Why it is still hard

If a model can learn these clues, why is the problem not solved?

The main reason is that a model learns the attacks it has been shown. Train it on one set of cameras, printers and rooms, and it can do very well on more pictures of the same kind. Move it to a new camera or a new kind of attack, and its accuracy can drop sharply.

This came up again and again when I [reviewed the research on secure face payment](/publications/). I also saw it in my own experiments. I compared six detectors on five public databases, and none of them worked reliably on every database it had not seen before. The [code and full results are on GitHub](https://github.com/HaswinPratama/wld-face-pad-benchmark).

So when someone reports a very low error rate, it is worth asking: was the model tested on the same kind of data it was trained on?

## Two ways to be wrong

There is one more difficulty. An anti-spoofing system can fail in two directions.

{{figure secure-face-payment 2}}

You can always make the check stricter, so that fewer fakes get through. But then more real people are turned away, perhaps because the light is bad or their camera is old. For a payment system both mistakes matter. The first costs someone money. The second makes people give up on the system.

## In short

- Face recognition tells you **who**. Anti-spoofing tells you whether that person is **really there**. A secure system needs both.
- Fakes give themselves away in fine detail and in movement.
- The hard part is not catching the attacks you know. It is catching the ones you have not seen yet.

If you would like to go further, see how these checks fit into [paying with your face](/research/secure-face-payment/), or read about a different threat, [deepfakes](/research/deepfake-detection/), where the video itself is changed.
