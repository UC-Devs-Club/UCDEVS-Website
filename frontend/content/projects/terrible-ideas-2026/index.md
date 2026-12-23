---
title: Terrible Ideas Hackathon 2026
blurb: A joint UC DEVS and UC ROBO team spent a weekend at UNSW building a robot that launches cans of redbull at someone's face at the slightest sign of tiredness
kind: hackathon
status: complete
date: "2026-10"
event: Terrible Ideas Hackathon, UNSW Sydney, 10–12 October 2026
stack: [Python, MediaPipe, OpenCV, Raspberry Pi, Arduino]
repo: UC-ROBO/Terrible-Ideas-26
collaborators: [uc-robo]
people:
  - name: Naren
  - name: Liam
  - name: Eva
    role: Design
  - name: Prajiet
  - name: Ruhan
    role: Machine Learning Lead
    github: RuhanShafi
  - name: Haocheng
    role: Honorary member
images:
  - src: team.webp
    alt: The UC DEVS and UC ROBO team posing on stage at the Terrible Ideas Hackathon with their robot, beside giant yellow UC letters.
    caption: The team on stage at UNSW, robot front and centre.
    focus: top
  - src: robot.webp
    alt: The robot on a workbench, a four-wheeled plywood and red acrylic chassis with a gaffer-taped foam arm, next to its Raspberry Pi.
    caption: The finished robot, with the Raspberry Pi that runs the fatigue detection.
  - src: build.webp
    alt: A team member tracing a template onto cardboard at a makerspace bench covered in offcuts.
    caption: Prototyping parts in cardboard before cutting the real thing.
featured: true
---

## The weekend

Terrible Ideas is a hackathon where the brief is to build something gloriously impractical. We went to the 2026 event at UNSW Sydney from 10 to 12 October as a joint team from UC DEVS and [UC ROBO](https://www.ucrobo.org/).

## What we built

A robot that keeps an eye on a driver. A Raspberry Pi watches their face through a camera, and MediaPipe tracks hundreds of points on it every frame. From those, the Pi measures how long the eyes stay closed, how often they blink, and whether the driver is yawning or their head is nodding. It then decides whether they're **alert**, **tired** or **drowsy**.

When the driver starts to fade, the Pi tells an Arduino to sound the alarm with LEDs, a buzzer and a stepper motor and most importantly, it launchs a can of Redbull directly to their face. All of it rides on a four-wheeled chassis made of laser-cut plywood, red acrylic and a generous amount of gaffer tape.

## Since the hackathon

The code has since been rebuilt into a cleaner pipeline: camera, face landmarks, features, fatigue decision, outputs. It now has a desktop app, a terminal-only mode and unit tests, and it no longer gets fooled by squinting during a yawn. The source is on GitHub.
