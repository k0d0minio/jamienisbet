---
slug: courseday
title: "The whole day of a golf club, on one page"
summary: "Reception, the restaurant, the pro shop and the floor staff each kept their own view of the day. Courseday puts the programme, the reservations, the breakfasts and the covers on one shared page that every role reads."
client: "Courseday"
year: 2026
services:
  - software
stack:
  - Next.js
  - Supabase
  - Upstash Redis
  - Vercel
outcome: "One shared page for the day, with covers that update as reception edits"
fr:
  title: "Toute la journée d'un club de golf, sur une seule page"
  summary: "L'accueil, le restaurant, le pro shop et l'équipe de salle avaient chacun leur propre vue de la journée. Courseday réunit le programme, les réservations, les petits-déjeuners et les couverts sur une seule page, partagée par tous les rôles."
  outcome: "Une seule page partagée pour la journée, avec des couverts qui se mettent à jour quand l'accueil modifie"
pt:
  title: "O dia inteiro de um clube de golfe, numa só página"
  summary: "A receção, o restaurante, a pro shop e a equipa de sala tinham cada um a sua visão do dia. O Courseday junta o programa, as reservas, os pequenos-almoços e os couverts numa só página, partilhada por todas as funções."
  outcome: "Uma só página partilhada para o dia, com couverts que se atualizam quando a receção edita"
featured: false
order: 6
# INTERNAL NOTES — not published.
# - Facts come from the courseday repo (README), 2026-12-04. Added on J's yes of
#   2026-12-04 (JAM-674).
# - No club names, no number of clubs, no usage figures. Do not add them until
#   they are real and J confirms them.
# CONFIRM — the client name (a club, or Courseday as J's own product) and the URL.
---

## The problem

A golf club's day has many parts: tee times, group events, the restaurant, hotel
breakfasts. Each team kept its own version — a sheet at reception, a book in the
restaurant, a message to the floor staff. When a group grew by four players, the
kitchen was the last to know.

## What I built

**One page for the day.** The programme — tee times, group events and activities,
with times, covers and a point of contact — is on one page that every role reads.

**Reservations and breakfasts in the same place.** Restaurant reservations with
party sizes, time slots and table layouts. Hotel breakfast groups with their
service windows.

**Live covers.** The totals update as reception edits, so the kitchen and the
floor see the same number at the same time.

**A workspace for each club.** Each club has its own subdomain, its own team and
its own branding, with its data kept apart from every other club.

**English and French.** Both languages are built in.

## What it means for them

The day is in one place. Every team works from the same page, so a change at
reception reaches the restaurant without a phone call.
