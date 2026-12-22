import type { BusinessType, BusinessTypeId, QuestionCopy, QuestionKey } from '../types/audit';

export const WHATSAPP_NUMBER = '2349056529919';
export const WHATSAPP_DISPLAY = '+234 905 652 9919';
export const PORTFOLIO_URL = 'https://dev-shalom-my-portfolio.vercel.app';
export const PORTFOLIO_DISPLAY = 'dev-shalom-my-portfolio.vercel.app';

export const QUESTION_ORDER: QuestionKey[] = [
  'records',
  'payments',
  'intake',
  'followups',
  'stock',
  'access',
  'reporting',
  'rush',
];

export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: 'school',
    label: 'School',
    shortLabel: 'School',
    description: 'Admissions, fees, results, attendance, and parent updates.',
    pricingNote: 'From NGN 800,000',
  },
  {
    id: 'clinic',
    label: 'Hospital / clinic',
    shortLabel: 'Hospital / clinic',
    description: 'Patient files, appointments, lab logs, bills, and pharmacy stock.',
    pricingNote: 'NGN 450,000 to 800,000',
  },
  {
    id: 'hotel',
    label: 'Hotel',
    shortLabel: 'Hotel',
    description: 'Room bookings, check-ins, daily revenue, bar, and housekeeping.',
    pricingNote: 'NGN 450,000 to 800,000',
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy / store',
    shortLabel: 'Pharmacy / store',
    description: 'Sales, shelf stock, expiry tracking, supplier orders, and debtors.',
    pricingNote: 'NGN 450,000 to 800,000',
  },
  {
    id: 'logistics',
    label: 'Logistics',
    shortLabel: 'Logistics',
    description: 'Waybills, dispatch riders, cash on delivery, and client tracking.',
    pricingNote: 'NGN 450,000 to 800,000',
  },
  {
    id: 'other',
    label: 'Another business',
    shortLabel: 'Business',
    description: 'Orders, customer records, invoicing, staff roles, and stock.',
    pricingNote: 'NGN 450,000 to 800,000',
  },
];

export const QUESTIONS_BY_TYPE: Record<BusinessTypeId, QuestionCopy[]> = {
  school: [
    {
      key: 'records',
      topicLabel: 'Records',
      prompt: 'How are student records, parent contacts, and past term history kept?',
      options: [
        {
          score: 0,
          label: 'Mostly paper files and notebooks',
          detail: 'Stored in office cabinets, folders, or class registers.',
        },
        {
          score: 1,
          label: 'Mixed paper and scattered spreadsheets',
          detail: 'Some classes use Excel, others keep paper lists.',
        },
        {
          score: 2,
          label: 'Digital files saved on one office computer',
          detail: 'Hard to search quickly or access across staff.',
        },
        {
          score: 3,
          label: 'One searchable school database with backups',
          detail: 'Every student file, contact, and term record sits in one place.',
        },
      ],
      leakTitle: 'Scattered student and parent records',
      leakCost:
        'Staff waste hours searching old registers when parents ask for transcripts, fee history, or emergency numbers. Lost files also weaken continuity when a bursar or teacher leaves.',
      firstFix:
        'Move every student profile, class history, and parent contact into one searchable record ledger with automatic backup.',
    },
    {
      key: 'payments',
      topicLabel: 'Payments',
      prompt: 'How do you track school fees, part payments, and receipts?',
      options: [
        {
          score: 0,
          label: 'Paper receipt books and checking bank alerts manually',
          detail: 'Parents send transfer screenshots on WhatsApp.',
        },
        {
          score: 1,
          label: 'Receipt books plus a spreadsheet updated later',
          detail: 'Totals only match after manual reconciliation.',
        },
        {
          score: 2,
          label: 'Mostly digital logs, but part payments need checking',
          detail: 'Balances are sometimes confirmed by calling the bursar.',
        },
        {
          score: 3,
          label: 'Every payment updates the student balance immediately',
          detail: 'Receipts, part payments, and debtors are clear in real time.',
        },
      ],
      leakTitle: 'Unreconciled fees and hidden balances',
      leakCost:
        'Unmatched bank alerts, duplicate screenshots, and manual balance sheets make it easy for fees to slip through uncollected or get credited to the wrong student.',
      firstFix:
        'Tie every cash, POS, and transfer payment directly to a student account with instant receipts and a live debtor list.',
    },
    {
      key: 'intake',
      topicLabel: 'Admissions',
      prompt: 'How do new admission enquiries and form requests come in?',
      options: [
        {
          score: 0,
          label: 'Walk-ins, phone calls, and personal WhatsApp chats',
          detail: 'Enquiries live in different phones and notebooks.',
        },
        {
          score: 1,
          label: 'Paper forms handed out at the gate or front desk',
          detail: 'No single list of parents who took a form.',
        },
        {
          score: 2,
          label: 'One WhatsApp line or email, copied into a sheet later',
          detail: 'Follow-through depends on how busy the admin desk is.',
        },
        {
          score: 3,
          label: 'One admissions register from first enquiry to enrolment',
          detail: 'Every applicant has a clear status and assigned staff member.',
        },
      ],
      leakTitle: 'Lost admission enquiries',
      leakCost:
        'Interested parents often go quiet when their message sits buried in chats or a paper form has no follow-up record. Each missed enquiry is a potential student who enrols elsewhere.',
      firstFix:
        'Capture every enquiry and admission form in one intake list with status stages from enquiry to enrolled.',
    },
    {
      key: 'followups',
      topicLabel: 'Follow-ups',
      prompt: 'How do you remind parents about outstanding fees, events, or attendance?',
      options: [
        {
          score: 0,
          label: 'Printed slips sent home with students',
          detail: 'Slips often go unread or get lost in school bags.',
        },
        {
          score: 1,
          label: 'Manual WhatsApp broadcasts and individual phone calls',
          detail: 'Admin repeats the same message to dozens of parents.',
        },
        {
          score: 2,
          label: 'Templates sent from a shared list when someone remembers',
          detail: 'Useful, though reminders are still inconsistent.',
        },
        {
          score: 3,
          label: 'Tracked follow-up queue with clear history per parent',
          detail: 'You know who was reminded, when, and what they promised.',
        },
      ],
      leakTitle: 'Inconsistent fee and parent follow-ups',
      leakCost:
        'Delayed or forgotten reminders stretch cash flow across the term and create awkward last-minute pressure during exams.',
      firstFix:
        'Build a simple reminder queue linked to fee balances and attendance so staff send timely updates without chasing chats.',
    },
    {
      key: 'stock',
      topicLabel: 'Inventory',
      prompt: 'How do you track uniforms, textbooks, lab items, and school supplies?',
      options: [
        {
          score: 0,
          label: 'Eye-balling the store room when things run low',
          detail: 'No written count of what went out or who took it.',
        },
        {
          score: 1,
          label: 'A store notebook updated when staff remember',
          detail: 'Counts rarely match what is actually on the shelf.',
        },
        {
          score: 2,
          label: 'A spreadsheet updated weekly or monthly',
          detail: 'Stock shortages can still surprise you at resumption.',
        },
        {
          score: 3,
          label: 'Live stock counts tied to every uniform or book issued',
          detail: 'You see remaining stock and reorder needs early.',
        },
      ],
      leakTitle: 'Untracked uniforms, books, and supplies',
      leakCost:
        'Unrecorded handouts and surprise stockouts tie up working capital and cause frustration for parents during resumption week.',
      firstFix:
        'Log every uniform, book, and supply issuance against the student record with automatic low-stock visibility.',
    },
    {
      key: 'access',
      topicLabel: 'Staff access',
      prompt: 'How is staff access to school data controlled?',
      options: [
        {
          score: 0,
          label: 'Shared notebooks, open folders, or one shared password',
          detail: 'Anyone at the desk can see or edit sensitive records.',
        },
        {
          score: 1,
          label: 'One computer login shared by multiple staff',
          detail: 'You cannot tell who edited a fee or result entry.',
        },
        {
          score: 2,
          label: 'Separate accounts for some staff, shared for others',
          detail: 'Permissions are not tightly matched to job roles.',
        },
        {
          score: 3,
          label: 'Role-based logins with a trail of who changed what',
          detail: 'Teachers, bursar, and proprietor each see only what they need.',
        },
      ],
      leakTitle: 'Shared access with no accountability trail',
      leakCost:
        'Without individual logins and role limits, mistakes and deliberate changes to fee entries or results are hard to trace back to a specific person.',
      firstFix:
        'Give each staff member their own login with role-based permissions and a clear log of key edits.',
    },
    {
      key: 'reporting',
      topicLabel: 'Reporting',
      prompt: 'If you ask right now, can you see today’s fee collections in one place?',
      options: [
        {
          score: 0,
          label: 'No, I have to ask staff and wait for end-of-week totals',
          detail: 'Requires adding up paper stubs and bank alerts.',
        },
        {
          score: 1,
          label: 'It takes a few hours of checking chats and sheets',
          detail: 'Numbers often change after double-checking.',
        },
        {
          score: 2,
          label: 'Mostly yes, once the bursar finishes closing for the day',
          detail: 'Still relies on manual daily entry before I can view it.',
        },
        {
          score: 3,
          label: 'Yes, I can open one screen and see today’s figures immediately',
          detail: 'Collections, pending fees, and enrolments stay current.',
        },
      ],
      leakTitle: 'Delayed visibility into daily money',
      leakCost:
        'Waiting days for a clear total slows down decisions on salaries, supplies, and term planning, and lets small discrepancies grow unnoticed.',
      firstFix:
        'Create a single owner dashboard showing today’s collections, total paid this term, pending balances, and recent receipts.',
    },
    {
      key: 'rush',
      topicLabel: 'Rush periods',
      prompt: 'What breaks first during resumption week or exam result season?',
      options: [
        {
          score: 0,
          label: 'Queues, missing payment proofs, and late result sheets',
          detail: 'Staff stay late fixing errors manually.',
        },
        {
          score: 1,
          label: 'Two or three bottlenecks delay parents for days',
          detail: 'The same bursar or admin desk handles everything.',
        },
        {
          score: 2,
          label: 'Work slows down noticeably, though records stay intact',
          detail: 'Still needs extra hands to catch up.',
        },
        {
          score: 3,
          label: 'Operations stay calm because records and fees flow smoothly',
          detail: 'Peak week feels busier, not chaotic.',
        },
      ],
      leakTitle: 'Peak-week operational bottlenecks',
      leakCost:
        'Chaos during resumption and result weeks drains staff energy, delays fee clearances, and lowers parent confidence in how well the school is run.',
      firstFix:
        'Standardise admissions, fee clearance, and result publishing into one repeatable workflow that handles volume without manual re-typing.',
    },
  ],

  clinic: [
    {
      key: 'records',
      topicLabel: 'Records',
      prompt: 'How are patient folders, visit history, and lab notes stored?',
      options: [
        {
          score: 0,
          label: 'Paper cards and physical folders in cabinets',
          detail: 'Reception searches manually when a patient returns.',
        },
        {
          score: 1,
          label: 'Paper folders with some billing notes in Excel',
          detail: 'Clinical and payment histories sit separately.',
        },
        {
          score: 2,
          label: 'Digital files saved locally on one front-desk computer',
          detail: 'Doctors and pharmacy cannot pull them up together.',
        },
        {
          score: 3,
          label: 'One searchable patient record system with backups',
          detail: 'Demographics, visits, notes, and bills connect cleanly.',
        },
      ],
      leakTitle: 'Slow, fragmented patient records',
      leakCost:
        'Misplaced folders slow down consultations, frustrate returning patients, and create risk when allergies or past visits are not immediately visible.',
      firstFix:
        'Create one indexed patient ledger linking card numbers, visit notes, lab orders, and prescriptions with daily backups.',
    },
    {
      key: 'payments',
      topicLabel: 'Payments',
      prompt: 'How do you track consultation fees, lab charges, and pharmacy bills?',
      options: [
        {
          score: 0,
          label: 'Separate paper receipts and manual bank alert checks',
          detail: 'Reception, lab, and pharmacy reconcile separately.',
        },
        {
          score: 1,
          label: 'Receipt booklets plus a notebook closed at night',
          detail: 'Easy to miss unbilled tests or partial payments.',
        },
        {
          score: 2,
          label: 'Mostly logged digitally, but HMO or credit balances lag',
          detail: 'Receivables take manual follow-up to confirm.',
        },
        {
          score: 3,
          label: 'One connected bill per visit from reception to pharmacy',
          detail: 'Cash, POS, transfer, and HMO claims stay matched.',
        },
      ],
      leakTitle: 'Unbilled visits and payment leaks',
      leakCost:
        'When reception, lab, and pharmacy use separate slips, completed tests and dispensed items go unbilled and transfer confirmations stall at closing time.',
      firstFix:
        'Combine every department charge onto a single patient bill before release, with clear payment mode tracking.',
    },
    {
      key: 'intake',
      topicLabel: 'Bookings',
      prompt: 'How do appointments and walk-in patient registrations come in?',
      options: [
        {
          score: 0,
          label: 'Walk-ins, phone calls, and personal staff WhatsApp chats',
          detail: 'Double bookings and long wait times happen often.',
        },
        {
          score: 1,
          label: 'A paper appointment book at the reception desk',
          detail: 'Only visible to the person holding the book.',
        },
        {
          score: 2,
          label: 'One clinic line copied into a sheet when staff have time',
          detail: 'Walk-ins and booked visits are still managed separately.',
        },
        {
          score: 3,
          label: 'One live queue covering appointments and walk-ins',
          detail: 'Reception and doctors see who is waiting and why.',
        },
      ],
      leakTitle: 'Unorganised booking and queue intake',
      leakCost:
        'Scattered appointment messages cause missed slots, avoidable waiting room crowding, and patients walking out when wait times feel unclear.',
      firstFix:
        'Replace scattered chats and notebooks with one intake queue showing booked slots, walk-ins, and doctor availability.',
    },
    {
      key: 'followups',
      topicLabel: 'Follow-ups',
      prompt: 'How do you handle review reminders, lab results, and balance follow-ups?',
      options: [
        {
          score: 0,
          label: 'Patients are simply told verbally to come back',
          detail: 'No system flags who missed their review date.',
        },
        {
          score: 1,
          label: 'Nurses or reception call manually when they notice a card',
          detail: 'Often forgotten on busy clinic days.',
        },
        {
          score: 2,
          label: 'A list of upcoming reviews kept in a sheet or chat',
          detail: 'Helpful, though follow-up outcomes are not tracked.',
        },
        {
          score: 3,
          label: 'A structured reminder list linked to each patient record',
          detail: 'Staff see overdue reviews and pending results daily.',
        },
      ],
      leakTitle: 'Missed patient reviews and follow-ups',
      leakCost:
        'Without a tracked follow-up list, returning patients drift away after one visit and unpaid credit bills stay outstanding longer than necessary.',
      firstFix:
        'Attach follow-up dates directly to patient visits so reception sees a clear daily call and message list.',
    },
    {
      key: 'stock',
      topicLabel: 'Inventory',
      prompt: 'How do you monitor drugs, consumables, and expiry dates?',
      options: [
        {
          score: 0,
          label: 'Checking shelves visually when an item runs out',
          detail: 'Expired stock is only spotted during clean-ups.',
        },
        {
          score: 1,
          label: 'Stock cards or a notebook updated occasionally',
          detail: 'Usage does not always match remaining packs.',
        },
        {
          score: 2,
          label: 'A spreadsheet reviewed weekly or monthly',
          detail: 'Fast-moving items can still stock out unexpectedly.',
        },
        {
          score: 3,
          label: 'Live stock levels with batch and expiry alerts',
          detail: 'Dispensing updates shelf counts automatically.',
        },
      ],
      leakTitle: 'Blind spots in drug stock and expiries',
      leakCost:
        'Stockouts send patients to outside pharmacies, while untracked expiry dates and unrecorded dispensing quietly erode clinic margins.',
      firstFix:
        'Track batch numbers, expiry dates, and dispensing deductions in one pharmacy stock register with reorder warnings.',
    },
    {
      key: 'access',
      topicLabel: 'Staff access',
      prompt: 'How do you control who can view or edit patient and billing records?',
      options: [
        {
          score: 0,
          label: 'Open cabinets or one shared desk login for everyone',
          detail: 'No separation between clinical notes and cash logs.',
        },
        {
          score: 1,
          label: 'One shared password used by front desk and accounts',
          detail: 'Hard to tell who modified a bill or deleted an entry.',
        },
        {
          score: 2,
          label: 'Some separate logins, though access is broader than needed',
          detail: 'Staff can view records outside their role.',
        },
        {
          score: 3,
          label: 'Individual role-based logins with full change history',
          detail: 'Doctors, nurses, lab, and cashiers see only their scope.',
        },
      ],
      leakTitle: 'Unrestricted access to sensitive records',
      leakCost:
        'Shared logins expose private patient information and make billing adjustments or missing cash records difficult to audit honestly.',
      firstFix:
        'Set up individual staff logins with role limits and an activity log for bill voids and price edits.',
    },
    {
      key: 'reporting',
      topicLabel: 'Reporting',
      prompt: 'Can you see today’s total revenue across reception, lab, and pharmacy in one place?',
      options: [
        {
          score: 0,
          label: 'No, each unit reports separately at the end of the week',
          detail: 'Totals must be merged by hand.',
        },
        {
          score: 1,
          label: 'It takes hours of tallying slips and transfer alerts',
          detail: 'Daily figures often miss late-night shifts.',
        },
        {
          score: 2,
          label: 'Yes, once the cashier finishes typing up the day',
          detail: 'Not live while clinic hours are still running.',
        },
        {
          score: 3,
          label: 'Yes, one dashboard shows today’s takings by department',
          detail: 'Cash, transfer, POS, and pending bills stay up to date.',
        },
      ],
      leakTitle: 'No single view of daily clinic takings',
      leakCost:
        'Separating reception, lab, and pharmacy numbers makes it difficult to spot shift gaps, slow departments, or overdue HMO money until weeks later.',
      firstFix:
        'Bring all three department payment logs into one daily owner summary separated by cash, POS, transfer, and credit.',
    },
    {
      key: 'rush',
      topicLabel: 'Rush periods',
      prompt: 'What breaks first during morning peaks or heavy outpatient days?',
      options: [
        {
          score: 0,
          label: 'Missing folders, long queues, and delayed test handoffs',
          detail: 'Staff juggle paper slips and impatient visitors.',
        },
        {
          score: 1,
          label: 'One desk becomes a bottleneck for both bills and files',
          detail: 'Check-out stalls when transfers are unverified.',
        },
        {
          score: 2,
          label: 'Service slows down, though details usually get captured',
          detail: 'Closing the day still takes extra time.',
        },
        {
          score: 3,
          label: 'Flow stays steady from check-in to pharmacy pickup',
          detail: 'Every unit sees its queue clearly without shouting.',
        },
      ],
      leakTitle: 'Front-desk and handoff bottlenecks',
      leakCost:
        'Peak-hour friction wears down doctors and nurses, lengthens patient waiting times, and increases the chance of billing or file errors.',
      firstFix:
        'Connect reception check-in, doctor queue, lab requests, and pharmacy billing into one shared workflow.',
    },
  ],

  hotel: [
    {
      key: 'records',
      topicLabel: 'Records',
      prompt: 'How are guest details, IDs, and repeat stay histories stored?',
      options: [
        {
          score: 0,
          label: 'Paper registration cards and a desk ledger book',
          detail: 'Past stays are rarely searched again.',
        },
        {
          score: 1,
          label: 'Paper cards plus scattered Excel sheets by month',
          detail: 'Corporate and repeat guest info lives in different places.',
        },
        {
          score: 2,
          label: 'Saved on one front-desk computer without offsite backup',
          detail: 'Hard to check quickly when away from the desk.',
        },
        {
          score: 3,
          label: 'One searchable guest database with automatic backup',
          detail: 'Stay history, contacts, and preferences stay together.',
        },
      ],
      leakTitle: 'Lost guest history and scattered desk logs',
      leakCost:
        'Keeping guest records in paper books slows down check-in, hides repeat customer value, and puts records at risk if the desk book is damaged.',
      firstFix:
        'Move guest profiles, stay history, and corporate accounts into one searchable register with backups.',
    },
    {
      key: 'payments',
      topicLabel: 'Payments',
      prompt: 'How do you track room payments, deposits, extensions, and bar tabs?',
      options: [
        {
          score: 0,
          label: 'Handwritten receipts and checking bank alerts on a phone',
          detail: 'Bar and restaurant charges sit on separate paper dockets.',
        },
        {
          score: 1,
          label: 'Receipt book plus a shift sheet filled out at handover',
          detail: 'Room extensions and late check-outs get missed easily.',
        },
        {
          score: 2,
          label: 'Digital room sheet, though bar tabs are added manually',
          detail: 'Checkout requires calling multiple desks.',
        },
        {
          score: 3,
          label: 'Every room charge, deposit, and extension sits on one folio',
          detail: 'Balances are settled cleanly at check-in or checkout.',
        },
      ],
      leakTitle: 'Leaking room extensions and separate tabs',
      leakCost:
        'Split dockets between front desk, bar, and kitchen make it easy for extra nights, late check-outs, or unpaid tabs to disappear at shift handover.',
      firstFix:
        'Attach room nights, extensions, deposits, and outlet bills to one guest folio with clear shift totals.',
    },
    {
      key: 'intake',
      topicLabel: 'Bookings',
      prompt: 'How do room reservations come in across phone, WhatsApp, and walk-ins?',
      options: [
        {
          score: 0,
          label: 'Personal phones, WhatsApp chats, and verbal notes',
          detail: 'Double bookings happen when two staff take inquiries.',
        },
        {
          score: 1,
          label: 'A paper booking diary kept at reception',
          detail: 'Managers cannot see room availability remotely.',
        },
        {
          score: 2,
          label: 'A shared spreadsheet updated manually after each call',
          detail: 'Walk-ins can still clash with unrecorded phone holds.',
        },
        {
          score: 3,
          label: 'One live room calendar showing confirmed and held rooms',
          detail: 'Every reservation updates availability immediately.',
        },
      ],
      leakTitle: 'Disconnected reservation channels',
      leakCost:
        'Scattered booking chats lead to double bookings, empty rooms held by unconfirmed guests, and missed corporate bookings when nobody replies fast.',
      firstFix:
        'Run all phone, WhatsApp, and walk-in bookings through one live room calendar with deposit tracking.',
    },
    {
      key: 'followups',
      topicLabel: 'Follow-ups',
      prompt: 'How do you confirm pending deposits, arrivals, and corporate invoices?',
      options: [
        {
          score: 0,
          label: 'Staff only remember when the guest calls or walks in',
          detail: 'No reminder list for tentative holds.',
        },
        {
          score: 1,
          label: 'Manual WhatsApp follow-ups from different staff phones',
          detail: 'Hard to tell who confirmed a booking.',
        },
        {
          score: 2,
          label: 'A desk handover note listing expected arrivals',
          detail: 'Corporate unpaid balances still get chased late.',
        },
        {
          score: 3,
          label: 'A clear daily list of pending deposits, arrivals, and invoices',
          detail: 'Unpaid holds expire or get confirmed on time.',
        },
      ],
      leakTitle: 'Unconfirmed holds and slow corporate collections',
      leakCost:
        'Tentative rooms left unchecked stop paying guests from booking, while forgotten corporate invoices delay cash needed for diesel and staff costs.',
      firstFix:
        'Track tentative holds, arrival confirmations, and corporate payment due dates on one daily handover view.',
    },
    {
      key: 'stock',
      topicLabel: 'Inventory',
      prompt: 'How do you track bar drinks, kitchen items, diesel, and room supplies?',
      options: [
        {
          score: 0,
          label: 'Buying replacements only when someone notices a shortage',
          detail: 'No record connecting bar sales to bottles remaining.',
        },
        {
          score: 1,
          label: 'A store book updated without comparing to actual sales',
          detail: 'Shrinkage only surfaces at month end.',
        },
        {
          score: 2,
          label: 'Weekly stock counts logged in a spreadsheet',
          detail: 'Slow to spot sudden spikes in usage or losses.',
        },
        {
          score: 3,
          label: 'Stock tied to sales and shift issues with variance checks',
          detail: 'High-cost items are tracked daily without guesswork.',
        },
      ],
      leakTitle: 'Untracked bar, kitchen, and store usage',
      leakCost:
        'Without matching store issues to sales, missing drinks, untracked diesel usage, and emergency restock buys quietly drain monthly profit.',
      firstFix:
        'Log store issues and bar sales in one register so opening and closing stock match what was actually sold.',
    },
    {
      key: 'access',
      topicLabel: 'Staff access',
      prompt: 'How are shift handovers, discounts, and voided entries controlled?',
      options: [
        {
          score: 0,
          label: 'Anyone at the desk can alter rates or cancel receipts',
          detail: 'No individual login or approval record.',
        },
        {
          score: 1,
          label: 'One shared login used across morning and night shifts',
          detail: 'Difficult to verify which shift made a change.',
        },
        {
          score: 2,
          label: 'Separate accounts exist, but discounts need manual checks',
          detail: 'Manager only sees changes after asking.',
        },
        {
          score: 3,
          label: 'Individual logins with tracked voids, discounts, and handovers',
          detail: 'Every rate override leaves a timestamp and name.',
        },
      ],
      leakTitle: 'Unlogged rate changes and shift gaps',
      leakCost:
        'When any shift can reduce a room rate or void a receipt without a name attached, silent revenue leaks become almost impossible to prove.',
      firstFix:
        'Require individual shift logins and flag every discount, refund, or complimentary night for owner review.',
    },
    {
      key: 'reporting',
      topicLabel: 'Reporting',
      prompt: 'Can you see today’s occupancy, room sales, and bar totals from your phone?',
      options: [
        {
          score: 0,
          label: 'No, I have to visit or call the desk for a verbal update',
          detail: 'Numbers vary between shifts.',
        },
        {
          score: 1,
          label: 'I receive photos of handwritten handover sheets',
          detail: 'Hard to compare weeks or spot shortfalls.',
        },
        {
          score: 2,
          label: 'I get a spreadsheet summary at the end of the next day',
          detail: 'Always looking backward rather than live.',
        },
        {
          score: 3,
          label: 'Yes, one screen shows occupancy, today’s money, and pending tabs',
          detail: 'Clear view even when you are not on site.',
        },
      ],
      leakTitle: 'No live remote view of occupancy and cash',
      leakCost:
        'Relying on phone calls or photos of paper sheets keeps you guessing about true occupancy, late check-outs, and exact cash expected per shift.',
      firstFix:
        'Provide one owner view displaying occupied rooms, today’s room and bar sales, and unpaid guest balances.',
    },
    {
      key: 'rush',
      topicLabel: 'Rush periods',
      prompt: 'What breaks first on busy weekends, holidays, or conference days?',
      options: [
        {
          score: 0,
          label: 'Double bookings, delayed room prep, and confused billing',
          detail: 'Check-in queues build up fast.',
        },
        {
          score: 1,
          label: 'Housekeeping and reception fall out of sync on ready rooms',
          detail: 'Guests wait while staff walk around checking rooms.',
        },
        {
          score: 2,
          label: 'Checkout gets slower, though records stay mostly accurate',
          detail: 'Handover totals still need extra checks.',
        },
        {
          score: 3,
          label: 'Rooms, housekeeping, and billing stay coordinated under load',
          detail: 'High occupancy runs smoothly.',
        },
      ],
      leakTitle: 'Weekend check-in and housekeeping confusion',
      leakCost:
        'Peak weekend breakdowns produce avoidable refunds, tense guests, and missed upsells when rooms take too long to turn around.',
      firstFix:
        'Keep room status (clean, occupied, reserved, dirty) synced live between reception and housekeeping.',
    },
  ],

  pharmacy: [
    {
      key: 'records',
      topicLabel: 'Records',
      prompt: 'How are product lists, supplier details, and credit customer records kept?',
      options: [
        {
          score: 0,
          label: 'Paper exercise books and handwritten price tags',
          detail: 'Prices and supplier history sit in people’s heads.',
        },
        {
          score: 1,
          label: 'Paper books with a few Excel sheets updated occasionally',
          detail: 'Different records show different prices.',
        },
        {
          score: 2,
          label: 'Stored on one shop PC with no reliable backup',
          detail: 'A computer fault could wipe sales and debtor records.',
        },
        {
          score: 3,
          label: 'One searchable catalogue, supplier, and customer ledger',
          detail: 'Current prices, purchases, and credit history stay backed up.',
        },
      ],
      leakTitle: 'Fragmented prices and debtor records',
      leakCost:
        'Outdated price sheets cause undercharging when supplier costs rise, and loose credit books turn good customer relationships into unpaid debts.',
      firstFix:
        'Centralise product pricing, supplier invoices, and credit customer accounts in one backed-up ledger.',
    },
    {
      key: 'payments',
      topicLabel: 'Payments',
      prompt: 'How do you record counter sales, transfers, POS payments, and credit balances?',
      options: [
        {
          score: 0,
          label: 'Writing sales in a counter book and matching bank alerts at night',
          detail: 'Busy hours leave some sales unwritten.',
        },
        {
          score: 1,
          label: 'Receipt book plus manual cash count at closing',
          detail: 'Shortages are hard to trace to a specific transaction.',
        },
        {
          score: 2,
          label: 'Mostly logged digitally, but transfer checks slow the counter',
          detail: 'Credit part payments still sit in a side notebook.',
        },
        {
          score: 3,
          label: 'Every sale is logged by payment mode with instant debtor tracking',
          detail: 'Cash, POS, transfer, and credit match at closing.',
        },
      ],
      leakTitle: 'Unlogged counter sales and transfer mismatches',
      leakCost:
        'Missed entries during busy periods and unverified transfer alerts create unexplained cash shortages that add up quietly every month.',
      firstFix:
        'Record every sale immediately with its payment method and log credit purchases directly against the customer balance.',
    },
    {
      key: 'intake',
      topicLabel: 'Orders',
      prompt: 'How do phone orders, WhatsApp prescriptions, and wholesale requests come in?',
      options: [
        {
          score: 0,
          label: 'Scattered WhatsApp chats, voice notes, and calls to staff',
          detail: 'Some orders are forgotten during counter rush.',
        },
        {
          score: 1,
          label: 'Written on loose paper slips near the counter',
          detail: 'No clear status for packed, paid, or delivered.',
        },
        {
          score: 2,
          label: 'One business line copied into a list later in the day',
          detail: 'Customers still have to call back to confirm stock.',
        },
        {
          score: 3,
          label: 'One order board tracking pending, packed, paid, and dispatched',
          detail: 'No customer order slips through the cracks.',
        },
      ],
      leakTitle: 'Dropped WhatsApp and phone orders',
      leakCost:
        'When messages arrive faster than staff can reply, buyers simply order from the next store or pharmacy that confirms availability first.',
      firstFix:
        'Log every remote order into one shared order queue with clear fulfilment and payment states.',
    },
    {
      key: 'followups',
      topicLabel: 'Follow-ups',
      prompt: 'How do you handle refill reminders, overdue debtors, and restock requests?',
      options: [
        {
          score: 0,
          label: 'No system, customers remember on their own',
          detail: 'Overdue debts are chased only when cash feels tight.',
        },
        {
          score: 1,
          label: 'Manual phone calls from a notebook once in a while',
          detail: 'Inconsistent when the shop gets busy.',
        },
        {
          score: 2,
          label: 'A list of regular debtors checked at month end',
          detail: 'Refills and special customer requests are still missed.',
        },
        {
          score: 3,
          label: 'A tracked list for overdue balances, refills, and backorders',
          detail: 'Easy to follow up professionally and on time.',
        },
      ],
      leakTitle: 'Slow debtor recovery and lost repeat orders',
      leakCost:
        'Forgetting to follow up on credit balances ties up stock money, while missing refill reminders loses steady, predictable monthly customers.',
      firstFix:
        'Keep one daily follow-up list for overdue credit customers, recurring refills, and special item requests.',
    },
    {
      key: 'stock',
      topicLabel: 'Inventory',
      prompt: 'How do you track shelf stock, fast sellers, and expiring items?',
      options: [
        {
          score: 0,
          label: 'Checking shelves by eye and counting once or twice a year',
          detail: 'Expired stock and missing packs come as a surprise.',
        },
        {
          score: 1,
          label: 'Buying when a customer asks and the shelf is empty',
          detail: 'No clear reorder point or expiry schedule.',
        },
        {
          score: 2,
          label: 'Periodic spreadsheet stock counts',
          detail: 'Sales and physical shelves drift apart between counts.',
        },
        {
          score: 3,
          label: 'Live stock counts updated per sale with expiry alerts',
          detail: 'Low-stock items and near-expiry batches surface early.',
        },
      ],
      leakTitle: 'Stockouts, shrinkage, and expired goods',
      leakCost:
        'Running out of fast-moving items hands sales straight to competitors, while untracked near-expiry batches turn paid stock into dead loss.',
      firstFix:
        'Deduct stock automatically on every sale and highlight low-stock and near-expiry items before they become losses.',
    },
    {
      key: 'access',
      topicLabel: 'Staff access',
      prompt: 'How do you control who can edit prices, void sales, or give discounts?',
      options: [
        {
          score: 0,
          label: 'Everyone behind the counter can adjust prices or erase lines',
          detail: 'No record of who changed a figure.',
        },
        {
          score: 1,
          label: 'One shared login used by all cashiers and assistants',
          detail: 'Shortages cannot be tied to a specific shift.',
        },
        {
          score: 2,
          label: 'Separate logins, though price overrides need manual review',
          detail: 'Exceptions take time to notice.',
        },
        {
          score: 3,
          label: 'Role-based logins with logs for every void and price edit',
          detail: 'Staff can sell fast without exposing control settings.',
        },
      ],
      leakTitle: 'Unmonitored voids and price edits',
      leakCost:
        'Without individual cashier logins and locked price controls, deleted receipts, unapproved discounts, and honest mistakes hide in daily totals.',
      firstFix:
        'Separate cashier and manager permissions so price changes and cancelled sales always record who did them.',
    },
    {
      key: 'reporting',
      topicLabel: 'Reporting',
      prompt: 'Can you see today’s sales, profit direction, and stock alerts in one place?',
      options: [
        {
          score: 0,
          label: 'No, I only see rough cash on hand at closing',
          detail: 'Cannot easily tell sales from restock spend.',
        },
        {
          score: 1,
          label: 'Takes hours of adding notebooks and receipts at night',
          detail: 'Very hard to compare days or spot slow items.',
        },
        {
          score: 2,
          label: 'I see total sales daily, though stock and debts sit elsewhere',
          detail: 'Full picture takes extra cross-checking.',
        },
        {
          score: 3,
          label: 'Yes, one screen shows today’s sales, payments, debts, and low stock',
          detail: 'Clear morning and closing overview.',
        },
      ],
      leakTitle: 'Blindness between sales cash and true profit',
      leakCost:
        'Seeing cash in the drawer without matching cost of stock sold, expenses, and pending debts makes it easy to spend capital as if it were profit.',
      firstFix:
        'Give the owner one daily summary combining sales by payment mode, top items sold, debtor totals, and low-stock alerts.',
    },
    {
      key: 'rush',
      topicLabel: 'Rush periods',
      prompt: 'What breaks first during evening rush or month-end restock days?',
      options: [
        {
          score: 0,
          label: 'Long queues, unlogged sales, and missed restock entries',
          detail: 'Staff skip writing items down to clear the queue.',
        },
        {
          score: 1,
          label: 'Prices get misquoted and bank transfer checks stall service',
          detail: 'Customers wait while staff verify alerts.',
        },
        {
          score: 2,
          label: 'Queues move slower, though records mostly get completed later',
          detail: 'Closing takes noticeably longer.',
        },
        {
          score: 3,
          label: 'Checkout stays quick and stock counts stay accurate',
          detail: 'High foot traffic runs calmly.',
        },
      ],
      leakTitle: 'Peak-hour counter friction and skipped logs',
      leakCost:
        'When writing sales down slows the queue, busy staff naturally skip entries, creating stock mismatches and lost revenue exactly on your best days.',
      firstFix:
        'Speed up counter entry with fast search and preset pricing so logging every sale takes seconds even at peak hours.',
    },
  ],

  logistics: [
    {
      key: 'records',
      topicLabel: 'Records',
      prompt: 'How are waybills, sender details, and past delivery records kept?',
      options: [
        {
          score: 0,
          label: 'Carbon-copy waybill booklets and desk registers',
          detail: 'Finding a past delivery means flipping pages.',
        },
        {
          score: 1,
          label: 'Paper waybills plus WhatsApp photos of dispatch slips',
          detail: 'Records scatter across rider and office phones.',
        },
        {
          score: 2,
          label: 'Excel sheet saved on one office computer',
          detail: 'Hard for dispatchers and clients to check status live.',
        },
        {
          score: 3,
          label: 'One searchable waybill system with digital proof of delivery',
          detail: 'Every shipment stays linked to sender, rider, and status.',
        },
      ],
      leakTitle: 'Hard-to-trace waybills and delivery proof',
      leakCost:
        'When a client disputes a delivery days later, hunting through booklets and old WhatsApp images wastes hours and puts trust on the line.',
      firstFix:
        'Give every shipment a numbered digital waybill storing sender, receiver, fee, rider, and delivery confirmation.',
    },
    {
      key: 'payments',
      topicLabel: 'Payments',
      prompt: 'How do you track delivery fees, cash on delivery, and rider remittances?',
      options: [
        {
          score: 0,
          label: 'Paper cash slips and reconciling riders from WhatsApp alerts',
          detail: 'Cash on delivery sums get mixed with dispatch fees.',
        },
        {
          score: 1,
          label: 'A dispatch book reconciled manually every few days',
          detail: 'Pending remittances linger longer than they should.',
        },
        {
          score: 2,
          label: 'Digital sheet, though rider balances need manual math',
          detail: 'Hard to tell who owes what mid-shift.',
        },
        {
          score: 3,
          label: 'Live ledger tracking prepaid, COD, vendor payout, and rider cash',
          detail: 'Every naira is matched to its exact waybill.',
        },
      ],
      leakTitle: 'Unreconciled COD and delayed remittances',
      leakCost:
        'Mixing delivery charges with vendor cash on delivery creates settlement disputes, delayed payouts, and silent cash gaps across busy routes.',
      firstFix:
        'Separate delivery fee, COD amount, and rider remittance status per waybill so closing each rider takes minutes.',
    },
    {
      key: 'intake',
      topicLabel: 'Orders',
      prompt: 'How do pickup and dispatch requests come in from vendors and clients?',
      options: [
        {
          score: 0,
          label: 'Phone calls, DMs, and chats across multiple staff phones',
          detail: 'Pickups get missed or assigned twice.',
        },
        {
          score: 1,
          label: 'One WhatsApp line forwarded manually into rider groups',
          detail: 'Addresses get lost between chat threads.',
        },
        {
          score: 2,
          label: 'Copied into a daily dispatch sheet when office is less busy',
          detail: 'Urgent same-day orders still cause confusion.',
        },
        {
          score: 3,
          label: 'One live dispatch board from request to delivered',
          detail: 'Every pickup has an owner, route, and status.',
        },
      ],
      leakTitle: 'Missed pickups from scattered order chats',
      leakCost:
        'Orders buried in group chats lead to late pickups, wrong addresses, and frustrated vendors who switch to the next courier that communicates clearly.',
      firstFix:
        'Log all incoming pickups onto one central dispatch list with clear statuses from pending pickup to delivered.',
    },
    {
      key: 'followups',
      topicLabel: 'Follow-ups',
      prompt: 'How do you handle delayed packages, failed deliveries, and vendor updates?',
      options: [
        {
          score: 0,
          label: 'Clients have to call repeatedly to ask where their item is',
          detail: 'No flag for parcels stuck overnight.',
        },
        {
          score: 1,
          label: 'Dispatcher calls riders one by one to ask for updates',
          detail: 'Updates depend on memory and free time.',
        },
        {
          score: 2,
          label: 'Failed attempts noted in chat, re-dispatched manually',
          detail: 'Easy to forget returned parcels sitting at the office.',
        },
        {
          score: 3,
          label: 'Clear exception list for delayed, rescheduled, and returned items',
          detail: 'Vendors get accurate updates without chasing.',
        },
      ],
      leakTitle: 'Reactive tracking and stalled exceptions',
      leakCost:
        'Constant "where is my rider?" calls eat up dispatcher hours and allow undelivered parcels to sit unreturned until the vendor complains.',
      firstFix:
        'Highlight pending, failed, and return-to-sender waybills in one exception view reviewed before closing each day.',
    },
    {
      key: 'stock',
      topicLabel: 'Fleet & assets',
      prompt: 'How do you track warehouse parcels, packaging, spare parts, and bike logs?',
      options: [
        {
          score: 0,
          label: 'No formal log, just checking the shelf or calling the mechanic',
          detail: 'Returns and maintenance parts go untracked.',
        },
        {
          score: 1,
          label: 'Loose notebooks for returned parcels and bike repairs',
          detail: 'Repeated repairs on the same bike are easy to miss.',
        },
        {
          score: 2,
          label: 'A spreadsheet reviewed at month end',
          detail: 'Hard to check what is physically in the hub right now.',
        },
        {
          score: 3,
          label: 'Logged hub inventory, return shelf, and maintenance history per bike',
          detail: 'Costs and parcel counts match reality.',
        },
      ],
      leakTitle: 'Untracked hub parcels and bike expenses',
      leakCost:
        'Unlogged returned items get misplaced inside the hub, while unrecorded repairs and fuel spends quietly eat away route profit.',
      firstFix:
        'Track parcels held in the hub alongside fuel and maintenance logs tied to each bike or vehicle ID.',
    },
    {
      key: 'access',
      topicLabel: 'Staff access',
      prompt: 'How do you control who can edit delivery statuses, fees, or payout marks?',
      options: [
        {
          score: 0,
          label: 'Open sheets and group chats where anyone marks things done',
          detail: 'No clear approval before marking money remitted.',
        },
        {
          score: 1,
          label: 'One shared login for office staff and dispatch',
          detail: 'Edits cannot be linked to one specific person.',
        },
        {
          score: 2,
          label: 'Separate accounts exist, though permissions overlap',
          detail: 'Riders or junior staff see more financial detail than needed.',
        },
        {
          score: 3,
          label: 'Role-based access with clear audit trail on payouts and edits',
          detail: 'Riders, dispatchers, and accounts each have defined access.',
        },
      ],
      leakTitle: 'Uncontrolled payout marks and edits',
      leakCost:
        'When anyone can alter a delivery fee or mark a remittance cleared without an owner trail, disputes and hidden shortages are hard to resolve.',
      firstFix:
        'Restrict fee edits and payout approvals to manager accounts with timestamped user history.',
    },
    {
      key: 'reporting',
      topicLabel: 'Reporting',
      prompt: 'Can you see today’s completed deliveries, pending cash, and active riders in one place?',
      options: [
        {
          score: 0,
          label: 'No, totals come together days later from rider chats',
          detail: 'Hard to know if today was actually profitable.',
        },
        {
          score: 1,
          label: 'Takes hours of matching waybill stubs and bank alerts',
          detail: 'Figures often change the next morning.',
        },
        {
          score: 2,
          label: 'Yes for deliveries, though COD payouts take separate checking',
          detail: 'Two places must be checked for one daily answer.',
        },
        {
          score: 3,
          label: 'Yes, one dashboard shows today’s deliveries, revenue, and pending COD',
          detail: 'You see bottlenecks before the day ends.',
        },
      ],
      leakTitle: 'Delayed view of daily routes and cash',
      leakCost:
        'Without a single end-of-day snapshot, unremitted cash carries into the next day and weak routes go unnoticed.',
      firstFix:
        'Show deliveries completed, delivery fees collected, pending COD, and active riders on one clear daily screen.',
    },
    {
      key: 'rush',
      topicLabel: 'Rush periods',
      prompt: 'What breaks first on peak sales days, rain days, or festive weeks?',
      options: [
        {
          score: 0,
          label: 'Calls overwhelm the desk, pickups slip, and COD reconciliation breaks',
          detail: 'Night reconciliation drags on for hours.',
        },
        {
          score: 1,
          label: 'Dispatchers lose track of which rider holds which parcel',
          detail: 'Addresses get mixed up across group messages.',
        },
        {
          score: 2,
          label: 'Deliveries slow down, though records stay mostly intact',
          detail: 'Payout settlement still takes extra manual work.',
        },
        {
          score: 3,
          label: 'Dispatch stays structured even when order volume doubles',
          detail: 'Every parcel stays accounted for.',
        },
      ],
      leakTitle: 'Peak-day dispatch overload',
      leakCost:
        'Disorganisation on high-volume days hurts vendor retention most because mistakes happen right when your best clients need reliability.',
      firstFix:
        'Assign every order cleanly on a single live board so busy dispatchers never rely on scrolling through group chats.',
    },
  ],

  other: [
    {
      key: 'records',
      topicLabel: 'Records',
      prompt: 'How are customer records, job history, and past transactions kept?',
      options: [
        {
          score: 0,
          label: 'Mostly paper notebooks, receipt stubs, and memory',
          detail: 'Hard to search when a customer returns later.',
        },
        {
          score: 1,
          label: 'Paper notes mixed with scattered Excel files',
          detail: 'Different staff keep different versions of the list.',
        },
        {
          score: 2,
          label: 'Digital files saved on one office computer or phone',
          detail: 'Not easily shared or safely backed up.',
        },
        {
          score: 3,
          label: 'One searchable customer and transaction system with backups',
          detail: 'Everything important lives in one dependable place.',
        },
      ],
      leakTitle: 'Scattered customer and order records',
      leakCost:
        'When customer details live across paper books and phones, staff spend time searching instead of serving, and key history walks out if a staff member leaves.',
      firstFix:
        'Consolidate customer contacts, past jobs, and notes into one searchable ledger with automatic backups.',
    },
    {
      key: 'payments',
      topicLabel: 'Payments',
      prompt: 'How do you track payments received, part payments, and pending balances?',
      options: [
        {
          score: 0,
          label: 'Paper receipt books and scrolling through bank alerts',
          detail: 'Balances are checked by calling accounts or asking staff.',
        },
        {
          score: 1,
          label: 'Receipts plus a spreadsheet updated at night or weekly',
          detail: 'Part payments and transfer screenshots take time to verify.',
        },
        {
          score: 2,
          label: 'Digital tracking, though pending balances need manual checks',
          detail: 'Close to accurate, just requires extra double-checking.',
        },
        {
          score: 3,
          label: 'Every payment updates the invoice and pending balance live',
          detail: 'Paid, partial, and overdue amounts are clear immediately.',
        },
      ],
      leakTitle: 'Hidden pending balances and slow reconciliation',
      leakCost:
        'Manual transfer matching and paper receipts make it easy to miss part payments, forget balances owed, or spend hours reconciling at closing.',
      firstFix:
        'Link every invoice, deposit, and transfer directly to one payment register showing paid and pending totals.',
    },
    {
      key: 'intake',
      topicLabel: 'Orders & enquiries',
      prompt: 'How do new orders, bookings, or customer enquiries come in?',
      options: [
        {
          score: 0,
          label: 'Walk-ins, calls, and personal WhatsApp chats',
          detail: 'Details stay buried across different phones.',
        },
        {
          score: 1,
          label: 'Written on loose paper or forwarded inside staff groups',
          detail: 'Some leads never get a second reply.',
        },
        {
          score: 2,
          label: 'One business line, copied into a sheet when someone has time',
          detail: 'Speed still drops during busy days.',
        },
        {
          score: 3,
          label: 'One intake queue tracking every request through completion',
          detail: 'Every enquiry has a clear status and assigned owner.',
        },
      ],
      leakTitle: 'Missed enquiries across scattered channels',
      leakCost:
        'When customer requests sit across WhatsApp threads and notebooks, slow replies quietly hand ready buyers to faster competitors.',
      firstFix:
        'Capture every incoming enquiry or order in one central list with simple progress stages.',
    },
    {
      key: 'followups',
      topicLabel: 'Follow-ups',
      prompt: 'How do you follow up on unpaid invoices, quotes, and repeat customers?',
      options: [
        {
          score: 0,
          label: 'Only when someone remembers or cash feels tight',
          detail: 'No written schedule for follow-ups.',
        },
        {
          score: 1,
          label: 'Manual calls and WhatsApp messages with no outcome log',
          detail: 'Easy to duplicate effort or miss quiet customers.',
        },
        {
          score: 2,
          label: 'A periodic list reviewed once a week or month',
          detail: 'Good intent, though overdue items still drag.',
        },
        {
          score: 3,
          label: 'A daily follow-up list with clear history per customer',
          detail: 'Quotes and pending bills get timely attention.',
        },
      ],
      leakTitle: 'Forgotten quotes and overdue follow-ups',
      leakCost:
        'Without a simple follow-up queue, interested leads cool off after getting a price and unpaid invoices stay pending far longer than agreed.',
      firstFix:
        'Create one daily follow-up view covering open quotes, scheduled jobs, and overdue payments.',
    },
    {
      key: 'stock',
      topicLabel: 'Stock & materials',
      prompt: 'How do you track stock, tools, or materials used in daily work?',
      options: [
        {
          score: 0,
          label: 'Checking visually when things run out',
          detail: 'No count tied to actual jobs or sales.',
        },
        {
          score: 1,
          label: 'A store notebook updated irregularly',
          detail: 'Counts drift from what is actually left.',
        },
        {
          score: 2,
          label: 'A spreadsheet checked weekly or monthly',
          detail: 'Unexpected shortages still interrupt work.',
        },
        {
          score: 3,
          label: 'Live stock counts updated with every sale or job issued',
          detail: 'Reorder needs show up before work stalls.',
        },
      ],
      leakTitle: 'Surprise stockouts and untracked materials',
      leakCost:
        'Unrecorded usage forces expensive emergency purchases, pauses active jobs, and makes it hard to know your true cost per sale.',
      firstFix:
        'Track incoming purchases and outgoing usage in one register with clear reorder levels.',
    },
    {
      key: 'access',
      topicLabel: 'Staff access',
      prompt: 'How is staff access to customer lists, prices, and money records controlled?',
      options: [
        {
          score: 0,
          label: 'Shared notebooks or open files anyone can edit',
          detail: 'Sensitive business records have no limits.',
        },
        {
          score: 1,
          label: 'One shared login used by multiple staff members',
          detail: 'Changes cannot be tied to one person.',
        },
        {
          score: 2,
          label: 'Some separate logins, though access is broader than needed',
          detail: 'Approvals still happen verbally.',
        },
        {
          score: 3,
          label: 'Role-based staff logins with a record of key edits',
          detail: 'Staff see only what their job requires.',
        },
      ],
      leakTitle: 'No accountability trail on key records',
      leakCost:
        'Shared access leaves no reliable record when figures change, discounts are granted, or customer details go missing.',
      firstFix:
        'Give each staff member an individual login with permissions matched to their role and an edit history.',
    },
    {
      key: 'reporting',
      topicLabel: 'Reporting',
      prompt: 'If you ask right now, can you see today’s money and pending jobs in one place?',
      options: [
        {
          score: 0,
          label: 'No, I ask staff and wait days for an estimate',
          detail: 'Totals live across books, alerts, and verbal updates.',
        },
        {
          score: 1,
          label: 'It takes hours of adding receipts and messages',
          detail: 'Numbers frequently change on re-check.',
        },
        {
          score: 2,
          label: 'Mostly yes after closing, once staff type up the sheet',
          detail: 'Not readily available during the day.',
        },
        {
          score: 3,
          label: 'Yes, one screen shows today’s revenue, pending money, and work',
          detail: 'Accurate overview without chasing updates.',
        },
      ],
      leakTitle: 'Slow visibility into today’s numbers',
      leakCost:
        'Without one reliable daily view, decisions on spending, staffing, and pricing happen by feel rather than facts.',
      firstFix:
        'Build a simple owner dashboard showing today’s collections, pending payments, and active work in one place.',
    },
    {
      key: 'rush',
      topicLabel: 'Rush periods',
      prompt: 'What breaks first when demand spikes unexpectedly?',
      options: [
        {
          score: 0,
          label: 'Delayed replies, missed logs, and billing mix-ups',
          detail: 'Everything slows down until the owner steps in.',
        },
        {
          score: 1,
          label: 'One key desk or person becomes a bottleneck',
          detail: 'Work backs up waiting for verbal confirmation.',
        },
        {
          score: 2,
          label: 'Turnaround slows down, though records stay mostly intact',
          detail: 'Closing takes extra hours.',
        },
        {
          score: 3,
          label: 'The workflow holds steady even on heavy weeks',
          detail: 'Staff follow one clear process without guessing.',
        },
      ],
      leakTitle: 'Fragile processes during busy periods',
      leakCost:
        'When your busiest days rely on memory and one key person, growth stalls because every extra order creates more mistakes and owner stress.',
      firstFix:
        'Standardise intake, payment tracking, and job completion into one shared workflow the team can run reliably.',
    },
  ],
};
