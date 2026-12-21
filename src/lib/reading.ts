// Reading time for a markdown body: words / 220, at least 1 minute.
export const readingMinutes = (body = '') => Math.max(1, Math.round(body.replace(/[#*_`>\[\]()|-]/g, ' ').split(/\s+/).filter(Boolean).length / 220));
