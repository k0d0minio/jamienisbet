---
slug: remi-ai
title: "A nutrition protocol, from the practitioner's desk to the patient's kitchen"
summary: "A nutrition practitioner wanted her method to reach patients between appointments. Remi AI is the platform being built around it: a space for practitioners, a space for patients, and AI that turns a protocol into a week of meals."
client: "Remi AI"
year: 2026
services:
  - software
  - aiInfrastructure
stack:
  - Next.js
  - Turborepo
  - Vercel AI SDK
  - Vercel
outcome: "A practitioner's method turned into a product — one platform, built to the founder's own user stories"
fr:
  title: "Un protocole nutritionnel, du cabinet du praticien à la cuisine du patient"
  summary: "Une praticienne en nutrition voulait que sa méthode accompagne ses patients entre les rendez-vous. Remi AI est la plateforme construite autour d'elle : un espace pour les praticiens, un espace pour les patients, et une IA qui transforme un protocole en une semaine de repas."
  outcome: "La méthode d'une praticienne devenue un produit — une seule plateforme, construite selon les user stories de la fondatrice"
pt:
  title: "Um protocolo de nutrição, do consultório do profissional à cozinha do paciente"
  summary: "Uma profissional de nutrição queria que o seu método acompanhasse os pacientes entre as consultas. O Remi AI é a plataforma construída à volta dele: um espaço para profissionais, um espaço para pacientes, e IA que transforma um protocolo numa semana de refeições."
  outcome: "O método de uma profissional transformado num produto — uma só plataforma, construída segundo as user stories da fundadora"
featured: false
order: 7
# INTERNAL NOTES — not published.
# - Facts come from the remi-ai repo (README, .icm/docs/README.md), 2026-12-04.
#   Added on J's yes of 2026-12-04 (JAM-674).
# - The product is still in build. Copy says "being built" and never "live",
#   "launched" or a patient count. Change it when it ships.
# - The founders are named in the repo. The public copy does not name them.
# - The stack says "Vercel AI SDK", not a model vendor: the repo keeps the AI
#   vendor behind a seam.
---

## The problem

A nutrition practitioner works with a protocol: questions before the first
appointment, calculations, inputs that set the plan. Between appointments, the
patient is alone with it. The founder wanted her method to go home with the
patient — and to work for other practitioners as well.

## What I am building

**A space for practitioners.** Practitioners manage their patients, with roles for
the people in a practice. They set the inputs of each protocol and activate it for
a patient.

**A space for patients.** A patient answers the preparatory questionnaire, follows
the protocol, and gets recipes for seven days — with a suggestion to improve a meal
when it drifts from the plan.

**AI with a clear contract.** Each step that uses AI has its own prompt and its own
contract, kept in one place. The vendors for the database, email and AI sit behind
seams, so a change of vendor is one file, not a rewrite.

**Built to the founder's spec.** The founder wrote the user stories. Each story
becomes one piece of work, tested by the client before it goes further.

## What it is for

A method that lived in consultations becomes a product that a patient can follow
every day, and that other practitioners can adopt.
