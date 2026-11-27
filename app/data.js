// HearthLedger seed data and store.
// All figures are the Rivera household's own sample books for 2026.
// The store keeps edits in localStorage when the browser allows it and
// falls back to memory otherwise, so the site works hosted or offline.

(function () {
  'use strict';

  var KEY = 'hearthledger-v1';

  function seed() {
    return {
      household: 'The Rivera household',
      month: '2026-11',
      budgets: {
        Housing: 1850, Groceries: 750, Transport: 450, 'Dining Out': 350,
        Utilities: 320, Health: 300, 'Kids & School': 400, Fun: 250,
        Clothing: 200, Home: 150, Other: 100
      },
      goals: [
        { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, kept in a separate savings account.', target: 10000, saved: 6240 },
        { id: 'g2', name: 'Family trip to the coast', note: 'A week by the sea next summer, train tickets included.', target: 2400, saved: 1150 },
        { id: 'g3', name: 'New car down payment', note: 'Replacing the 2013 hatchback before next winter.', target: 6000, saved: 2300 },
        { id: 'g4', name: 'Kitchen refresh', note: 'New faucet, shelves and a coat of paint, done ourselves.', target: 3500, saved: 640 }
      ],
      bills: [
        { id: 'b1', name: 'Rent', amount: 1850.00, due: '2026-11-01', paid: true },
        { id: 'b2', name: 'Electricity', amount: 128.40, due: '2026-11-12', paid: true },
        { id: 'b3', name: 'Internet', amount: 65.00, due: '2026-11-15', paid: true },
        { id: 'b4', name: 'Water', amount: 46.80, due: '2026-11-18', paid: false },
        { id: 'b5', name: 'Mobile phones (2 lines)', amount: 112.00, due: '2026-11-20', paid: false },
        { id: 'b6', name: 'Car insurance', amount: 148.00, due: '2026-11-22', paid: false },
        { id: 'b7', name: 'Gym membership', amount: 45.00, due: '2026-11-25', paid: false },
        { id: 'b8', name: 'Streaming bundle', amount: 15.99, due: '2026-11-27', paid: false },
        { id: 'b9', name: 'Home insurance', amount: 96.00, due: '2026-11-28', paid: false }
      ],
      months: {
        '2026-06': { income: 7120, spending: 4680 },
        '2026-07': { income: 7380, spending: 4910 },
        '2026-08': { income: 7050, spending: 5120 },
        '2026-09': { income: 7290, spending: 4750 },
        '2026-10': { income: 7150, spending: 3418.30 },
        '2026-11': { income: 7410, spending: 4230.99 }
      },
      transactions: [
        // --- November 2026 income ---
        { id: 't01', date: '2026-11-01', desc: 'Paycheck — Mara (teacher)', category: 'Salary', kind: 'income', amount: 3200.00 },
        { id: 't02', date: '2026-11-01', desc: 'Rent — November', category: 'Housing', kind: 'expense', amount: 1850.00 },
        { id: 't03', date: '2026-11-03', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 86.40 },
        { id: 't04', date: '2026-11-04', desc: 'Gas — Shell on 5th', category: 'Transport', kind: 'expense', amount: 48.20 },
        { id: 't05', date: '2026-11-05', desc: 'Dinner at Olive Corner', category: 'Dining Out', kind: 'expense', amount: 42.60 },
        { id: 't06', date: '2026-11-06', desc: 'Pharmacy — cold medicine', category: 'Health', kind: 'expense', amount: 34.50 },
        { id: 't07', date: '2026-11-07', desc: 'School lunch money — Leo', category: 'Kids & School', kind: 'expense', amount: 85.00 },
        { id: 't08', date: '2026-11-08', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 124.75 },
        { id: 't09', date: '2026-11-09', desc: 'Metro monthly pass', category: 'Transport', kind: 'expense', amount: 98.00 },
        { id: 't10', date: '2026-11-10', desc: 'Freelance illustration — book cover', category: 'Freelance', kind: 'income', amount: 950.00 },
        { id: 't11', date: '2026-11-11', desc: 'Winter coats — Leo & Ana', category: 'Clothing', kind: 'expense', amount: 132.00 },
        { id: 't12', date: '2026-11-12', desc: 'Electricity bill', category: 'Utilities', kind: 'expense', amount: 128.40 },
        { id: 't13', date: '2026-11-12', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 92.30 },
        { id: 't14', date: '2026-11-13', desc: 'Dentist check-up — Mara', category: 'Health', kind: 'expense', amount: 120.00 },
        { id: 't15', date: '2026-11-14', desc: 'Pizza night with the kids', category: 'Dining Out', kind: 'expense', amount: 68.40 },
        { id: 't16', date: '2026-11-15', desc: 'Paycheck — Jon (warehouse lead)', category: 'Salary', kind: 'income', amount: 3200.00 },
        { id: 't17', date: '2026-11-15', desc: 'Internet bill', category: 'Utilities', kind: 'expense', amount: 65.00 },
        { id: 't18', date: '2026-11-16', desc: 'Soccer club fees — Leo', category: 'Kids & School', kind: 'expense', amount: 95.00 },
        { id: 't19', date: '2026-11-17', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 148.90 },
        { id: 't20', date: '2026-11-18', desc: 'Water bill', category: 'Utilities', kind: 'expense', amount: 46.80 },
        { id: 't21', date: '2026-11-19', desc: 'Gas — Shell on 5th', category: 'Transport', kind: 'expense', amount: 52.40 },
        { id: 't22', date: '2026-11-20', desc: 'Phone bill (2 lines)', category: 'Utilities', kind: 'expense', amount: 112.00 },
        { id: 't23', date: '2026-11-20', desc: 'Birthday gift for Grandma', category: 'Other', kind: 'expense', amount: 45.00 },
        { id: 't24', date: '2026-11-21', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 76.55 },
        { id: 't25', date: '2026-11-21', desc: 'Movie night — family tickets', category: 'Fun', kind: 'expense', amount: 38.00 },
        { id: 't26', date: '2026-11-22', desc: 'Tutoring — Ana, maths', category: 'Kids & School', kind: 'expense', amount: 120.00 },
        { id: 't27', date: '2026-11-23', desc: 'Rideshare home from the station', category: 'Transport', kind: 'expense', amount: 18.50 },
        { id: 't28', date: '2026-11-24', desc: 'Refund — returned kettle', category: 'Other', kind: 'income', amount: 60.00 },
        { id: 't29', date: '2026-11-25', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 132.10 },
        { id: 't30', date: '2026-11-25', desc: 'New shoes — Jon', category: 'Clothing', kind: 'expense', amount: 58.00 },
        { id: 't31', date: '2026-11-26', desc: 'Streaming bundle', category: 'Fun', kind: 'expense', amount: 15.99 },
        { id: 't32', date: '2026-11-26', desc: 'Board game — Catan Junior', category: 'Fun', kind: 'expense', amount: 27.50 },
        { id: 't33', date: '2026-11-26', desc: 'Light bulbs & tools', category: 'Home', kind: 'expense', amount: 64.20 },
        { id: 't34', date: '2026-11-26', desc: 'Lunch at Noodle House', category: 'Dining Out', kind: 'expense', amount: 35.20 },
        { id: 't35', date: '2026-11-27', desc: 'Bank account fee', category: 'Other', kind: 'expense', amount: 12.00 },
        { id: 't36', date: '2026-11-27', desc: 'Concert tickets — school fundraiser', category: 'Fun', kind: 'expense', amount: 90.00 },
        { id: 't37', date: '2026-11-27', desc: 'Parking — hospital visit', category: 'Transport', kind: 'expense', amount: 25.00 },
        { id: 't38', date: '2026-11-27', desc: 'Books — Ana reading list', category: 'Kids & School', kind: 'expense', amount: 42.30 },
        // --- October 2026 (for month switching and comparison) ---
        { id: 'o01', date: '2026-10-01', desc: 'Paycheck — Mara (teacher)', category: 'Salary', kind: 'income', amount: 3200.00 },
        { id: 'o02', date: '2026-10-01', desc: 'Rent — October', category: 'Housing', kind: 'expense', amount: 1850.00 },
        { id: 'o03', date: '2026-10-05', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 142.60 },
        { id: 'o04', date: '2026-10-09', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 118.20 },
        { id: 'o05', date: '2026-10-11', desc: 'Car service & oil change', category: 'Transport', kind: 'expense', amount: 210.00 },
        { id: 'o06', date: '2026-10-14', desc: 'Electricity bill', category: 'Utilities', kind: 'expense', amount: 141.30 },
        { id: 'o07', date: '2026-10-15', desc: 'Paycheck — Jon (warehouse lead)', category: 'Salary', kind: 'income', amount: 3200.00 },
        { id: 'o08', date: '2026-10-16', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 165.40 },
        { id: 'o09', date: '2026-10-18', desc: 'Dinner with friends', category: 'Dining Out', kind: 'expense', amount: 96.80 },
        { id: 'o10', date: '2026-10-20', desc: 'New winter tyres', category: 'Transport', kind: 'expense', amount: 320.00 },
        { id: 'o11', date: '2026-10-22', desc: 'School trip — Leo', category: 'Kids & School', kind: 'expense', amount: 110.00 },
        { id: 'o12', date: '2026-10-24', desc: 'Freelance illustration — poster', category: 'Freelance', kind: 'income', amount: 750.00 },
        { id: 'o13', date: '2026-10-25', desc: 'GreenMart weekly shop', category: 'Groceries', kind: 'expense', amount: 129.90 },
        { id: 'o14', date: '2026-10-27', desc: 'Gym membership', category: 'Health', kind: 'expense', amount: 45.00 },
        { id: 'o15', date: '2026-10-28', desc: 'Halloween costumes', category: 'Fun', kind: 'expense', amount: 74.50 },
        { id: 'o16', date: '2026-10-30', desc: 'Heating repair call-out', category: 'Home', kind: 'expense', amount: 180.00 }
      ]
    };
  }

  var memory = null;

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.transactions) return parsed;
      }
    } catch (e) { /* storage unavailable: keep going in memory */ }
    return seed();
  }

  function save(state) {
    memory = state;
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function getState() {
    if (!memory) memory = load();
    return memory;
  }

  function reset() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    memory = seed();
    return memory;
  }

  window.HearthStore = { getState: getState, save: save, reset: reset, seed: seed };
})();
