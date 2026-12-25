---
title: This website
blurb: The horse you rode in on... The club's own website, built in the open and listed as a project mostly so it can show off its GitHub stats.
kind: club-project
status: active
date: "2026-10"
stack: [Next.js, React, TypeScript, Tailwind CSS, Express, Docker]
repo: UC-Devs-Club/UCDEVS-Website
people:
  - name: Ruhan
    role: Lead developer
    github: RuhanShafi
images:
  - src: home.webp
    alt: The UC DEVS home page, with a large "Hello, Canberra." headline, a terminal boot log on the left and a lime "Join UC DEVS" button.
    caption: The home page, where most visits start.
    focus: top
  - src: this-page.webp
    alt: A screenshot of this project page, titled "This website", with the home page screenshot in its gallery.
    caption: This page, before it had this picture.
    focus: top
---

## You are here

This is the page about the website you are reading it on. It's listed as a project mostly so the GitHub numbers underneath have somewhere to live: the commit grid, languages and contributors come straight from the repository and refresh every few hours.

## Technical Breakdown

- A **Next.js** frontend. Every project on this site, this one included, is a Markdown file in the repository. A build script turns each one into a page, a card and a set of resized images.
- An **Express** backend that keeps the club's events, synced from Discord, so the Events page fills itself.
- A terminal in the navigation bar. Type `help` to see what it knows, or `cat projects/ucdevs-website` to read this page in one line. Don't bother with `sudo`.

## Help build it

The code is open. Found a bug, or a typo in this paragraph? Open an issue or a pull request on GitHub, and see the [Join page](/join) for other ways to get involved.
