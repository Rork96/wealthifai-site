---
title: Why I rebuilt a Telegram automation on the official Bot API
description: A prototype that read chats through a user account got blocked. Here is what replaced it and why it is the safer default.
date: 2026-12-19
tags: [telegram, automation, n8n]
service: chat-to-tasks
cases: [telegram-to-notion]
---

For a client project I needed to turn messages from several Telegram work chats into tasks in Notion.

## The first attempt

The prototype logged in as a regular user account and pulled messages by keyword through the client API. It worked for a while, then Telegram blocked the account. Automating a personal account is fragile: to the platform, scripted activity on a user account can look like abuse.

## The rebuild

- A bot added to the selected chats receives messages through **webhooks** from the official Bot API.
- **n8n** handles the flow: parse the message, decide if it is a task, route it.
- **Supabase** stores every task as the source of truth.
- The **Notion API** shows tasks in the board the team already uses.

## The takeaway

If a business process depends on a chat platform, build on the API the platform officially supports. It is slightly less flexible, but it does not disappear overnight.
