import type { APIRoute } from 'astro';
import { ogPng } from '../lib/og';

export const GET: APIRoute = () =>
  ogPng({ lines: ['Automations that do the'], mark: 'boring work.', foot: 'AI automation for small service businesses, Winnipeg, Canada' });
