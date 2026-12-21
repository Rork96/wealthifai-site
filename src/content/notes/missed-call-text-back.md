---
title: "Missed-call text-back: how it works and how to set it up"
ogTitle: Missed-call text-back, set up right
description: A text goes out within a minute of every call you miss, and stops when the person replies. What to send, the rules to build in, and the Canadian law angle.
date: 2026-12-21
tags: [automation, phone, follow-ups]
service: lead-qualification
cases: [follow-up-sequences, ai-phone-receptionist]
faq:
  - q: Does missed-call text-back replace answering the phone?
    a: No. The call was still missed. A text-back gets a second chance at the people who would not leave a voicemail. If calls matter a lot to you, put an answering service or a voice agent in front and keep the text as the safety net.
  - q: Can I send it from my existing business number?
    a: Usually yes, if your phone provider supports texting on that number or lets you host it with an SMS provider. A landline that cannot send texts needs a provider that adds texting to it. Avoid a separate number when you can, because people trust a text from the number they just dialed.
  - q: Is it legal to text someone who just called me in Canada?
    a: "A reply to someone who contacted you is generally treated differently from marketing, but CASL covers commercial text messages. Name your business, keep the first text about their call, include a way to opt out in anything promotional, and check the CRTC's guidance. This is general information, not legal advice."
  - q: How many follow-up texts should it send?
    a: One right away and at most one or two later, spaced out and only inside business hours. The whole sequence stops the moment the person replies, books or calls back.
  - q: What should I track?
    a: Three numbers. How many calls were missed, how many people replied to the text, and how many of those became booked jobs. If the reply rate is near zero, rewrite the first message before adding more steps.
---

Missed-call text-back sends a short text to every caller you did not answer, usually within a minute, from the number they dialed. Most people will not leave a voicemail, but many will answer a text. Done well, it is one plain message, a clear next step and a rule that stops everything once the person replies.

## How it works

1. A call comes in and nobody picks up. Your phone system or SMS provider sees the missed call.
2. An automation checks a few things first: is this a mobile number that can get texts, did this number already get a text today, is it a known spam caller.
3. It sends one message from your business number, named and short.
4. Any reply lands where you already work: your phone, a shared inbox, Telegram or your CRM, with the caller's number attached.
5. If there is no reply, at most one or two follow-ups go out later, inside business hours.
6. The moment the person replies, books or calls back, the sequence stops.

You can try this logic in the [follow-up demo](/work/follow-up-sequences): pick "Missed call", choose when the customer replies, and watch the later messages cancel.

## What the first text should say

Name the business, say you saw the call, and give one next step. No emoji, no discount, no link shortener.

> Hi, this is Chen Plumbing. Sorry we missed your call. What can we help with? Reply here, or book a time: chenplumbing.example/book

For calls after hours, say when you will be back:

> Hi, this is Northside Dental. We are closed right now and back at 8 AM. Reply with what you need and we will get back to you first thing.

If you handle emergencies, put the emergency number in the first text so nobody waits on a reply.

## Rules worth building in

- **One text per number per day.** Repeat callers should not get the same message three times.
- **Skip numbers that already reached you.** If the person called back and got through, or texted you already, do not send the apology.
- **Quiet hours.** Follow-ups only go out during your business hours, in the caller's time zone.
- **Stop on reply.** Any reply ends the sequence and hands the conversation to a person.
- **Landlines.** A line-type lookup can skip numbers that cannot receive texts.
- **Log it.** Every missed call, text and reply goes into one sheet or CRM, so you can see what worked.

## Rules for Canada and the US

In Canada, CASL applies to commercial messages sent by text. The CRTC says you must identify yourself and include an unsubscribe mechanism in commercial electronic messages, and unsubscribe requests must be handled within 10 business days. A first reply about the person's own call is different from a promotion, but keep it about their call, name your business, and keep promotional follow-ups for people who agreed to them. Read the [CRTC's CASL FAQ](https://crtc.gc.ca/eng/com500/faq500.htm) for the details. This is general information, not legal advice.

In the US, business texting from regular local numbers usually needs carrier registration (A2P 10DLC). Your SMS provider handles the forms, and it can take a few days, so start it before launch.

## Three ways to set it up

| Option | Good for | Watch for |
| --- | --- | --- |
| A feature in your phone app | One person, few calls | Often manual, no log, no stop-on-reply |
| A ready-made app | Fast start | A monthly fee per number, limited rules |
| Your own workflow (SMS provider + n8n or similar) | Custom rules, logging into your own sheet or CRM, Telegram alerts | Needs a build and someone to look after it |

The third option is the one I build: the missed-call event goes into a workflow that checks the rules above, sends the text, alerts the owner in Telegram and writes everything to a sheet. It runs on sample calls first, then on your number.

## When it is not enough

A text-back recovers some missed calls. It does not answer the phone. If most of your work arrives by phone and a missed call means a lost job, an AI receptionist that picks up, answers simple questions and books the appointment covers the gap, with the text as backup. The [AI phone receptionist case](/work/ai-phone-receptionist) shows how that works.
