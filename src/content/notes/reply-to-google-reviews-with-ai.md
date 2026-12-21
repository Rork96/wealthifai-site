---
title: How to reply to Google reviews with AI and stay human
ogTitle: Reply to Google reviews with AI
description: Let AI draft review replies, keep the owner on every bad one, and post nothing unchecked. Rules by star rating, real examples and Google's own tips.
date: 2026-12-21
tags: [automation, reviews, ai]
cases: [review-replies]
faq:
  - q: Should AI post review replies on its own?
    a: Not for mixed or negative reviews. Let it draft every reply, let a person approve anything below four stars, and post short thank-you replies to happy reviews only after you have checked a few weeks of drafts.
  - q: Does Google have its own AI reply feature?
    a: Google has tested suggested AI replies inside Business Profile. Search Engine Land reported the test in March 2026, with uneven availability by account and country. A separate workflow is still useful if you want your own voice, routing by rating and alerts for urgent reviews.
  - q: How fast should I reply to a bad review?
    a: Soon enough that the customer and future readers see you care, ideally within a day. An automation can alert you within minutes, so the speed depends on how quickly you approve the draft.
  - q: Can I offer a discount in a review reply?
    a: "Google advises against it: it says to be a resource, not an ad, and to avoid using replies to offer deals or promotions. Fix the problem offline instead."
  - q: What should never go into a reply?
    a: The customer's private details, anything about their health or account, blame, and promises you cannot keep. Move the conversation to a phone call or message.
---

Use AI to draft review replies, not to post them unchecked. A good setup reads each new review, works out the rating, tone and what it is about, writes a short reply in the owner's voice, and sends anything below four stars to the owner before it goes live.

## What Google itself recommends

Google's tips for replying to reviews are short: keep replies clear and helpful, keep them brief, do not send a generic thank-you to every review, and be a resource, not an ad. In its words, "avoid using your response to offer deals or promotions." Replies are public, the customer is notified, and they can still change their review afterward. Source: [Google Business Profile help](https://support.google.com/business/answer/3474122?hl=en).

That is a good brief for an AI too. A reply that mentions what the person actually wrote beats a polished paragraph that could fit any business.

## The rules by rating

| Rating | What the automation does | Who approves |
| --- | --- | --- |
| 5 and 4 stars | Drafts a short, specific thank-you that mentions one thing they liked | Owner taps approve, or auto-post after a trial period |
| 3 stars | Drafts a reply that thanks them, owns the problem and says what changes | Owner |
| 1 and 2 stars | Alerts the owner right away, drafts a calm reply that moves it offline | Owner, always |
| Billing, safety or legal words | Flags as urgent, whatever the rating | Owner, always |

## Examples

A 5-star review: "Booked a cleaning on Saturday and they took me right on time. Dr. Lee and the hygienist were super friendly."

> Thank you for the kind words. We will pass them on to Dr. Lee and the team, and we are glad Saturday worked for you. See you at your next visit.

A 3-star review: "The work itself was good, but I waited 40 minutes past my appointment and nobody told me why."

> Thank you for telling us. A 40-minute wait without an explanation is not okay, and we are sorry. We are changing how the front desk lets patients know when the schedule runs late. If you would like to talk it through, please call us and ask for the office manager.

The [review reply demo](/work/review-replies) does this in your browser: paste any review, pick the rating, and see the topics it finds, the draft and who would have to approve it.

## How the workflow fits together

1. A new review appears on your Business Profile.
2. The workflow reads the rating and text, and tags the topics: waiting, staff, price, quality, booking.
3. A language model drafts the reply with your rules: your name for the business, your tone, words to avoid, nothing private.
4. The draft goes to the owner in Telegram or email with approve and edit buttons. Urgent ones are marked.
5. On approval, the reply is posted and logged in a sheet with the date and rating.

Start with drafts only. After a few weeks, you will know which kinds of review you are happy to auto-approve.

## What to keep out of replies

- The customer's name in full, their visit details, anything about health or money.
- Blame, sarcasm or arguing about facts in public.
- Offers, discounts and links. Google asks you not to use replies as ads.
- Promises nobody will keep. If you say something will change, make sure it does.
