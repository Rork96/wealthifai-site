// Ukrainian text for the code-drawn case shots. Keys are the English strings; anything missing stays as is.
// Lines that wrap in the picture are split the same way, so each key maps to one line.
export const UK_SHOT: Record<string, string> = {
  // lead qualifier
  'inbox · web form': 'вхідні · форма', 'Mark C. · plumbing': 'Марк Ч. · сантехніка',
  'budget ~$1,500 · next week': 'бюджет ~$1 500 · за тиждень', 'NEW LEAD · HOT': 'НОВА ЗАЯВКА · ГАРЯЧА',
  Name: 'Імʼя', 'Mark C.': 'Марк Ч.', Service: 'Послуга', Plumbing: 'Сантехніка', Budget: 'Бюджет',
  Start: 'Старт', 'Next week': 'За тиждень', Source: 'Джерело', 'Web form': 'Форма',
  'reply drafted · 1 tap': 'відповідь готова · 1 дотик',
  // invoice
  INVOICE: 'РАХУНОК', TOTAL: 'РАЗОМ', VENDOR: 'ПОСТАЧАЛЬНИК', 'NO.': '№', CHECK: 'ПЕРЕВІР',
  'subtotal + tax ≠ total → sent to review': 'сума + податок ≠ разом → на перевірку',
  // docs bot
  'Northside Dental · assistant': 'Northside Dental · асистент', 'Do you take my insurance?': 'Ви берете мою страховку?',
  'Yes, we bill most major plans': 'Так, працюємо з більшістю', 'directly. Bring your card to': 'страхових. Візьміть картку',
  'the first visit.': 'на перший візит.', 'SOURCE · insurance policy §2': 'ДЖЕРЕЛО · правила страховки §2',
  'Can I pay in 3 parts?': 'Можна платити частинами?', 'no match in docs → handed to front desk': 'нема в документах → передано адміністратору',
  // voice
  'Incoming call · 01:24': 'Вхідний дзвінок · 01:24', CALLER: 'КЛІЄНТ', AGENT: 'АГЕНТ',
  'I need a cleaning this week': 'Хочу чистку цього тижня', 'Thu 10:30 or Fri 2:00?': 'Чт 10:30 чи Пт 14:00?',
  'Thursday works': 'Четвер підходить', 'TOOL CALL': 'ВИКЛИК ІНСТРУМЕНТА', 'SMS TO CALLER': 'SMS КЛІЄНТУ',
  'Cleaning, Thu 10:30.': 'Чистка, чт 10:30.', 'Reply C to cancel.': 'Відповідь C скасує.', '+ owner alert in Telegram': '+ сповіщення власнику в Telegram',
  // reviews
  waiting: 'чекав', staff: 'персонал', 'DRAFT REPLY · OWNER FIRST': 'ЧЕРНЕТКА · СПОЧАТКУ ВЛАСНИКУ', APPROVE: 'СХВАЛИТИ',
  // follow-ups
  'MISSED CALL · 2:14 PM': 'ПРОПУЩЕНИЙ · 14:14', 'Sorry we missed you!': 'Вибачте, не встигли!',
  'How can we help? Reply': 'Чим допомогти? Пишіть', 'here any time.': 'сюди будь-коли.', 'sent 2:15 PM': 'надіслано 14:15',
  'Need a quote for': 'Потрібен кошторис', 'a water heater': 'на бойлер', 'CUSTOMER REPLIED': 'КЛІЄНТ ВІДПОВІВ',
  'follow-ups stopped': 'нагадування зупинено', '+1 min': '+1 хв', 'text-back': 'SMS у відповідь', '+2 days': '+2 дні',
  'follow-up': 'нагадування', 'quiet hours': 'тихі години', '9 PM – 8 AM': '21:00 – 8:00', 'stop rule': 'стоп-правило', 'any reply': 'будь-яка відповідь',
  // digest
  'MONDAY DIGEST': 'ЗВІТ ЗА ТИЖДЕНЬ', 'sample week': 'тестовий тиждень', LEADS: 'ЗАЯВКИ', 'MISSED CALLS': 'ПРОПУЩЕНІ',
  'OPEN QUOTES': 'КОШТОРИСИ', 'AVG RATING': 'РЕЙТИНГ', 'LEADS BY DAY': 'ЗАЯВКИ ПО ДНЯХ', 'NEEDS YOU': 'ПОТРЕБУЄ ВАС',
  'Call back 4 missed callers': 'Передзвонити 4 клієнтам', 'Chase 2 quotes over 7 days': 'Нагадати про 2 кошториси',
  'Reply to 1 three-star review': 'Відповісти на відгук 3★',
  // quote
  ESTIMATE: 'КОШТОРИС', 'sample prices': 'тестові ціни', 'Water heater install': 'Монтаж бойлера',
  'After-hours visit': 'Виклик у неробочий час', Travel: 'Виїзд', 'price holds 14 days': 'ціна діє 14 днів',
  'READY TO SEND': 'ГОТОВО ДО ВІДПРАВКИ', 'Hi Anna, your estimate': 'Анно, ваш кошторис', 'is $1,808.80 incl. tax,': '$1 808.80 з податком,',
  'valid 14 days. Reply': 'діє 14 днів. Напишіть', 'YES to book.': 'ТАК, щоб записатись.', 'SEND · 1 TAP': 'НАДІСЛАТИ · 1 ДОТИК',
  // call notes
  'CALL RECAP': 'ПІДСУМОК ДЗВІНКА', DECIDED: 'ВИРІШИЛИ', ACTION: 'ЗАДАЧА', OPEN: 'ВІДКРИТО',
  'Leads go to one sheet': 'Заявки в одну таблицю', 'Paul · first version · Tue': 'Павло · перша версія · вт',
  'Maria · send form access': 'Марія · доступ до форми', 'Which CRM to keep?': 'Яку CRM лишити?',
  'recap email drafted for review': 'лист-підсумок готовий до перевірки',
  // weekly tasks
  Mon: 'Пн', Tue: 'Вт', Wed: 'Ср', 'sheet tabs → grouped by manager': 'вкладки → по менеджерах',
  'YOUR TASKS THIS WEEK': 'ВАШІ ЗАДАЧІ НА ТИЖДЕНЬ', 'Hi Dana, here is your list:': 'Дано, ось ваш список:',
  'Deep clean the back line': 'Генеральне прибирання кухні', 'Check the walk-in temps log': 'Перевірити журнал холодильника',
  'Update the schedule board': 'Оновити дошку графіка', 'Count paper stock': 'Порахувати паперові запаси',
  'Coach new hire on drive-thru': 'Навчити новенького на драйві',
  'sent every Monday · one email per manager': 'щопонеділка · один лист кожному менеджеру',
  // telegram to notion
  '@anna can you swap': '@anna заміниш банер', 'the homepage banner': 'на головній', 'by Friday?': 'до пʼятниці?',
  'task: owner Anna': 'задача: Анна', 'due Friday': 'до пʼятниці', 'TO DO': 'ЗРОБИТИ', DOING: 'В РОБОТІ', DONE: 'ГОТОВО',
  'Swap banner': 'Замінити банер', 'Anna · Fri': 'Анна · пт', 'from chat': 'з чату',
  // intake
  'GET A QUOTE': 'ОТРИМАТИ ЦІНУ', Email: 'Пошта', 'What do you need?': 'Що потрібно?', SEND: 'НАДІСЛАТИ',
  'GOOGLE SHEETS': 'GOOGLE SHEETS', 'row 214 appended': 'додано рядок 214', 'owner alerted': 'власник у курсі',
  EMAIL: 'ПОШТА', 'summary sent': 'підсумок надіслано',
  // resume / copilot
  tailored: 'адаптовано', 'streaming · server-sent events': 'наживо · server-sent events', parsed: 'розібрано',
  'Tailored resume': 'Адаптоване резюме', 'Cover letter': 'Супровідний лист', 'Interview prep': 'Підготовка до співбесіди',
  'writing…': 'пишу…', 'OPEN IN TELEGRAM': 'ВІДКРИТИ В TELEGRAM',
  // fitness
  '21-DAY PROGRAM': 'ПРОГРАМА НА 21 ДЕНЬ', 'DAY 7': 'ДЕНЬ 7', 'Push-ups': 'Віджимання', Squats: 'Присідання',
  Plank: 'Планка', REST: 'ВІДПОЧИНОК', '3 × 40 s': '3 × 40 с',
  // trends
  'SEARCH INTEREST · CANADA': 'ІНТЕРЕС У ПОШУКУ · КАНАДА', illustration: 'ілюстрація', 'short spike': 'короткий сплеск',
  'stable demand': 'стабільний попит', ignore: 'пропустити', 'build for': 'будувати',
  // homelab
  MEMORY: "ПАМʼЯТЬ", Up: 'Працює',
};
