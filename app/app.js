// HearthLedger views, routing and interactions.
// Hash routes: #/ overview, #/income, #/spending, #/goals, #/bills, #/reports.
// Every number on screen is computed from HearthStore's books.

(function () {
  'use strict';

  var store = window.HearthStore;
  var charts = window.HearthCharts;

  function $(sel) { return document.querySelector(sel); }
  function money(n) {
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) { return '$' + Math.round(Number(n)).toLocaleString('en-US'); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function monthLabel(ym) {
    var parts = ym.split('-');
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return names[Number(parts[1]) - 1] + ' ' + parts[0];
  }
  function monthShort(ym) {
    return monthLabel(ym).slice(0, 3) + ' ' + ym.slice(0, 4);
  }
  function uid(prefix) { return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  function txsFor(month) {
    return store.getState().transactions.filter(function (t) { return t.date.slice(0, 7) === month; });
  }
  function totals(month) {
    var inc = 0, spend = 0;
    txsFor(month).forEach(function (t) {
      if (t.kind === 'income') inc += t.amount; else spend += t.amount;
    });
    return { income: inc, spending: spend, left: inc - spend };
  }
  function categoryTotals(month) {
    var out = {};
    txsFor(month).forEach(function (t) {
      if (t.kind !== 'expense') return;
      out[t.category] = (out[t.category] || 0) + t.amount;
    });
    return out;
  }
  function categoryOptions(selected) {
    var cats = Object.keys(store.getState().budgets);
    return cats.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === selected ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
  }

  function navLink(hash, label) {
    var active = ('#/' + currentRoute()) === hash || (hash === '#/' && currentRoute() === '');
    return '<a href="' + hash + '"' + (active ? ' aria-current="page"' : '') + '>' + label + '</a>';
  }
  function currentRoute() {
    var h = window.location.hash.replace(/^#\/?/, '');
    return ['income', 'spending', 'goals', 'bills', 'reports'].indexOf(h) >= 0 ? h : '';
  }

  function monthSwitcher() {
    var s = store.getState();
    return '<label class="month-switch">Month <select id="monthSelect" aria-label="Choose month">' +
      ['2026-11', '2026-10'].map(function (m) {
        return '<option value="' + m + '"' + (s.month === m ? ' selected' : '') + '>' + monthLabel(m) + '</option>';
      }).join('') + '</select></label>';
  }

  function txRow(t, showDelete) {
    return '<tr><td>' + esc(t.date.slice(5)) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(t.category) +
      '</td><td class="num ' + (t.kind === 'income' ? 'in' : 'out') + '">' + (t.kind === 'income' ? '+' : '−') + money(t.amount) +
      '</td>' + (showDelete ? '<td><button class="linklike" data-delete-tx="' + esc(t.id) + '">Delete</button></td>' : '') + '</tr>';
  }

  // ---------------- Overview ----------------
  function viewOverview() {
    var s = store.getState();
    var t = totals(s.month);
    var rate = t.income > 0 ? Math.round(t.left / t.income * 100) : 0;
    var cats = categoryTotals(s.month);
    var entries = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })
      .map(function (c, i) { return { label: c, value: cats[c], color: charts.PALETTE[i % charts.PALETTE.length] }; });
    var budgetRows = Object.keys(s.budgets).map(function (c) {
      var spent = cats[c] || 0, plan = s.budgets[c];
      var pct = Math.min(100, Math.round(spent / plan * 100));
      var over = spent > plan;
      return '<li><span class="bar-label">' + esc(c) + '</span><span class="bar-track"><span class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct + '%"></span></span><span class="bar-num">' + money0(spent) + ' / ' + money0(plan) + (over ? ' — over by ' + money0(spent - plan) : '') + '</span></li>';
    }).join('');
    var upcoming = s.bills.filter(function (b) { return !b.paid; }).slice(0, 4);
    var recent = txsFor(s.month).slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var goalsHtml = s.goals.map(function (g) {
      var pct = Math.round(g.saved / g.target * 100);
      return '<li class="goal-mini"><span>' + esc(g.name) + '</span><span class="bar-track"><span class="bar-fill" style="width:' + Math.min(100, pct) + '%"></span></span><b>' + pct + '%</b></li>';
    }).join('');

    return '<section class="hero"><div><p class="eyebrow">' + esc(s.household) + ' · ' + monthLabel(s.month) + '</p>' +
      '<h1>Every dollar has a job.</h1>' +
      '<p class="lede">HearthLedger keeps one household&rsquo;s whole month in view: what came in, what went out, what the bills still owe, and what the savings jars hold.</p></div>' +
      '<div class="hero-side">' + monthSwitcher() +
      '<p class="hero-note">Sample books for November 2026. Add your own entries on the Income and Spending pages — everything saves in this browser.</p></div></section>' +
      '<section class="stats">' +
      statCard('Income', money(t.income), 'Two paychecks, freelance work and a small refund.') +
      statCard('Spending', money(t.spending), 'Across ' + Object.keys(cats).length + ' categories this month.') +
      statCard('Left to save', money(t.left), 'What is left after every bill and shop.') +
      statCard('Savings rate', rate + '%', 'Share of income not spent — the household aims for 30%.') +
      '</section>' +
      '<div class="grid2"><section class="card"><h2>Where the money went</h2>' + charts.donutChart(entries) +
      '<p class="card-link"><a href="#/spending">See every transaction →</a></p></section>' +
      '<section class="card"><h2>Budget vs. actual</h2><ul class="budget-bars">' + budgetRows + '</ul>' +
      '<p class="card-link"><a href="#/reports">Full monthly report →</a></p></section></div>' +
      '<div class="grid2"><section class="card"><h2>Upcoming bills</h2><ul class="bill-mini">' +
      upcoming.map(function (b) {
        return '<li><span>' + esc(b.name) + ' · due ' + esc(b.due.slice(5)) + '</span><b>' + money(b.amount) + '</b></li>';
      }).join('') + '</ul><p class="card-link"><a href="#/bills">All bills &amp; due dates →</a></p></section>' +
      '<section class="card"><h2>Savings goals</h2><ul class="goal-minis">' + goalsHtml + '</ul><p class="card-link"><a href="#/goals">Grow a goal →</a></p></section></div>' +
      '<section class="card"><h2>Latest spending</h2><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
      recent.map(function (t) { return txRow(t, false); }).join('') + '</tbody></table>' +
      '<p class="card-link"><a href="#/spending">All ' + txsFor(s.month).length + ' transactions →</a></p></section>';
  }
  function statCard(label, value, note) {
    return '<div class="stat"><p class="stat-label">' + label + '</p><p class="stat-value">' + value + '</p><p class="stat-note">' + note + '</p></div>';
  }

  // ---------------- Income ----------------
  function viewIncome() {
    var s = store.getState();
    var list = txsFor(s.month).filter(function (t) { return t.kind === 'income'; })
      .sort(function (a, b) { return b.date.localeCompare(a.date); });
    var bySource = {};
    list.forEach(function (t) { bySource[t.category] = (bySource[t.category] || 0) + t.amount; });
    var sourceRows = Object.keys(bySource).sort(function (a, b) { return bySource[b] - bySource[a]; }).map(function (c) {
      return '<li><span>' + esc(c) + '</span><b>' + money(bySource[c]) + '</b></li>';
    }).join('');
    var t = totals(s.month);
    return '<section class="pagehead"><h1>Income</h1><p class="lede">Money coming into the household in ' + monthLabel(s.month) + ' — ' + money(t.income) + ' in total.</p></section>' +
      '<div class="grid2"><section class="card"><h2>Income this month</h2><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Source</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      list.map(function (x) { return txRow(x, true); }).join('') + '</tbody></table></section>' +
      '<section class="card"><h2>By source</h2><ul class="kv">' + sourceRows + '</ul>' +
      '<h2>Add income</h2><form id="addIncome" class="form">' +
      '<label>Date <input type="date" name="date" value="2026-11-27" required></label>' +
      '<label>Description <input type="text" name="desc" placeholder="e.g. Paycheck — Jon" required maxlength="80"></label>' +
      '<label>Source <select name="category"><option>Salary</option><option>Freelance</option><option>Other</option></select></label>' +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<button type="submit">Add income</button><p class="form-msg" id="incomeMsg" role="status"></p></form></section></div>' +
      '<section class="card"><h2>How steady is it?</h2><p>Paydays land on the 1st and 15th, so the household pays rent and the big bills first, then lives on what is left. Freelance work adds $750–$950 most months — treated as bonus money, it goes straight to the savings goals rather than the weekly shop.</p></section>';
  }

  // ---------------- Spending ----------------
  var spendFilter = { cat: 'All', q: '' };
  function viewSpending() {
    var s = store.getState();
    var list = txsFor(s.month).filter(function (t) { return t.kind === 'expense'; })
      .sort(function (a, b) { return b.date.localeCompare(a.date); });
    var cats = categoryTotals(s.month);
    var chips = ['All'].concat(Object.keys(s.budgets)).map(function (c) {
      var n = c === 'All' ? list.length : (cats[c] ? txsFor(s.month).filter(function (t) { return t.kind === 'expense' && t.category === c; }).length : 0);
      return '<button class="chip' + (spendFilter.cat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + ' (' + n + ')</button>';
    }).join('');
    var shown = list.filter(function (t) {
      var okCat = spendFilter.cat === 'All' || t.category === spendFilter.cat;
      var okQ = !spendFilter.q || (t.desc + ' ' + t.category).toLowerCase().indexOf(spendFilter.q.toLowerCase()) >= 0;
      return okCat && okQ;
    });
    var shownTotal = shown.reduce(function (a, t) { return a + t.amount; }, 0);
    return '<section class="pagehead"><h1>Spending</h1><p class="lede">Every dollar out in ' + monthLabel(s.month) + '. Filter by category, search by name, or add a new expense.</p></section>' +
      '<section class="card"><div class="chiprow">' + chips + '</div>' +
      '<label class="search">Search <input type="search" id="spendSearch" placeholder="Try “GreenMart” or “gas”…" value="' + esc(spendFilter.q) + '"></label>' +
      '<p class="muted">Showing ' + shown.length + ' of ' + list.length + ' expenses · ' + money(shownTotal) + '</p>' +
      '<table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
      (shown.length ? shown.map(function (t) { return txRow(t, true); }).join('') : '<tr><td colspan="5" class="muted">Nothing matches — try another category or search.</td></tr>') +
      '</tbody></table></section>' +
      '<section class="card"><h2>Add an expense</h2><form id="addExpense" class="form inline-form">' +
      '<label>Date <input type="date" name="date" value="2026-11-27" required></label>' +
      '<label>Description <input type="text" name="desc" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>' +
      '<label>Category <select name="category">' + categoryOptions('Groceries') + '</select></label>' +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<button type="submit">Add expense</button><p class="form-msg" id="expenseMsg" role="status"></p></form></section>';
  }

  // ---------------- Goals ----------------
  function viewGoals() {
    var s = store.getState();
    var totalSaved = s.goals.reduce(function (a, g) { return a + g.saved; }, 0);
    var totalTarget = s.goals.reduce(function (a, g) { return a + g.target; }, 0);
    var cards = s.goals.map(function (g) {
      var pct = g.saved / g.target;
      return '<article class="goal-card"><div class="goal-top">' + charts.progressRing(pct) +
        '<div><h3>' + esc(g.name) + '</h3><p class="muted">' + esc(g.note) + '</p>' +
        '<p class="goal-nums"><b>' + money(g.saved) + '</b> saved of ' + money(g.target) + ' · ' + money(Math.max(0, g.target - g.saved)) + ' to go</p></div></div>' +
        '<div class="goal-actions"><span>Add:</span>' +
        [25, 50, 100].map(function (amt) {
          return '<button data-add-goal="' + esc(g.id) + '" data-amount="' + amt + '">+$' + amt + '</button>';
        }).join('') +
        '<button class="ghost" data-add-goal="' + esc(g.id) + '" data-amount="250">+$250</button></div></article>';
    }).join('');
    return '<section class="pagehead"><h1>Savings goals</h1><p class="lede">' + money(totalSaved) + ' set aside toward ' + money(totalTarget) + ' of goals — ' + Math.round(totalSaved / totalTarget * 100) + '% of the way there. Tap an amount to move money into a jar.</p></section>' +
      '<div class="goal-grid">' + cards + '</div>' +
      '<section class="card"><h2>Start a new goal</h2><form id="addGoal" class="form inline-form">' +
      '<label>Goal name <input type="text" name="name" placeholder="e.g. New bikes for the kids" required maxlength="60"></label>' +
      '<label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>' +
      '<label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>' +
      '<label>Why it matters <input type="text" name="note" placeholder="One short line" maxlength="120"></label>' +
      '<button type="submit">Create goal</button><p class="form-msg" id="goalMsg" role="status"></p></form></section>';
  }

  // ---------------- Bills ----------------
  function viewBills() {
    var s = store.getState();
    var paid = s.bills.filter(function (b) { return b.paid; });
    var due = s.bills.filter(function (b) { return !b.paid; });
    var paidSum = paid.reduce(function (a, b) { return a + b.amount; }, 0);
    var dueSum = due.reduce(function (a, b) { return a + b.amount; }, 0);
    function billRow(b) {
      return '<li class="bill-row' + (b.paid ? ' is-paid' : '') + '"><label><input type="checkbox" data-bill="' + esc(b.id) + '"' + (b.paid ? ' checked' : '') + '> ' +
        '<span class="bill-name">' + esc(b.name) + '</span></label>' +
        '<span class="bill-due">Due ' + esc(b.due) + '</span><b>' + money(b.amount) + '</b>' +
        '<span class="bill-state">' + (b.paid ? 'Paid ✓' : 'Unpaid') + '</span></li>';
    }
    return '<section class="pagehead"><h1>Bills &amp; regular payments</h1><p class="lede">Fixed costs for ' + monthLabel(s.month) + ': ' + money(paidSum) + ' paid, ' + money(dueSum) + ' still to pay across ' + s.bills.length + ' bills. Tick a bill when it is paid.</p></section>' +
      '<div class="grid2"><section class="card"><h2>Still to pay (' + due.length + ')</h2><ul class="bills">' + (due.length ? due.map(billRow).join('') : '<li class="muted">All bills paid — nicely done.</li>') + '</ul></section>' +
      '<section class="card"><h2>Already paid (' + paid.length + ')</h2><ul class="bills">' + (paid.length ? paid.map(billRow).join('') : '<li class="muted">Nothing paid yet this month.</li>') + '</ul></section></div>' +
      '<section class="card"><h2>Add a regular bill</h2><form id="addBill" class="form inline-form">' +
      '<label>Bill name <input type="text" name="name" placeholder="e.g. Water" required maxlength="60"></label>' +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<label>Due date <input type="date" name="due" value="2026-11-30" required></label>' +
      '<button type="submit">Add bill</button><p class="form-msg" id="billMsg" role="status"></p></form>' +
      '<p class="muted">Tip: bills you tick as paid stay ticked in this browser, so next month starts clean — use “Reset sample data” below to start over.</p></section>';
  }

  // ---------------- Reports ----------------
  function viewReports() {
    var s = store.getState();
    var keys = Object.keys(s.months).sort();
    var series = keys.map(function (k) {
      var m = s.months[k];
      return { label: monthShort(k), income: m.income, spending: m.spending };
    });
    var cats = categoryTotals(s.month);
    var entries = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })
      .map(function (c, i) { return { label: c, value: cats[c], color: charts.PALETTE[i % charts.PALETTE.length] }; });
    var budgetRows = Object.keys(s.budgets).map(function (c) {
      var spent = cats[c] || 0, plan = s.budgets[c];
      var diff = plan - spent;
      return '<tr><td>' + esc(c) + '</td><td class="num">' + money(plan) + '</td><td class="num">' + money(spent) + '</td><td class="num ' + (diff >= 0 ? 'in' : 'out') + '">' + (diff >= 0 ? money(diff) + ' under' : money(-diff) + ' over') + '</td></tr>';
    }).join('');
    var t = totals(s.month);
    var prevMonth = s.month === '2026-11' ? '2026-10' : '2026-11';
    var prev = totals(prevMonth);
    var spendDelta = prev.spending ? Math.round((t.spending - prev.spending) / prev.spending * 100) : 0;
    var topCat = entries.length ? entries[0].label : '—';
    var grocNow = cats.Groceries || 0;
    var grocPrev = categoryTotals(prevMonth).Groceries || 0;
    var grocDiff = grocNow - grocPrev;
    var goal = s.goals[0];
    var monthsToGoal = t.left > 0 ? Math.max(1, Math.ceil((goal.target - goal.saved) / t.left)) : '—';
    var monthRows = series.map(function (m) {
      return '<tr><td>' + esc(m.label) + '</td><td class="num">' + money(m.income) + '</td><td class="num">' + money(m.spending) + '</td><td class="num">' + money(m.income - m.spending) + '</td></tr>';
    }).join('');
    return '<section class="pagehead"><h1>Monthly report</h1><p class="lede">' + monthLabel(s.month) + ' in numbers, next to the five months before it.</p></section>' +
      '<section class="card"><h2>Income vs. spending — last six months</h2>' + charts.barsChart(series) +
      '<table class="tx"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Left over</th></tr></thead><tbody>' + monthRows + '</tbody></table></section>' +
      '<div class="grid2"><section class="card"><h2>Spending by category</h2>' + charts.donutChart(entries) + '</section>' +
      '<section class="card"><h2>Three things this month</h2><ul class="insights">' +
      '<li><b>' + esc(topCat) + ' is the biggest slice.</b> Rent alone is ' + Math.round((cats.Housing || 0) / Math.max(1, t.spending) * 100) + '% of all spending — fixed costs leave little room to cut, so the household watches the flexible categories instead.</li>' +
      '<li><b>Spending is ' + Math.abs(spendDelta) + '% ' + (spendDelta <= 0 ? 'lower' : 'higher') + ' than ' + monthLabel(prevMonth) + '.</b> Groceries cost ' + money(grocNow) + ' this month, ' + money(Math.abs(grocDiff)) + (grocDiff >= 0 ? ' more' : ' less') + ' than ' + monthLabel(prevMonth) + '&rsquo;s ' + money(grocPrev) + ' — five weekly shops instead of four.</li>' +
      '<li><b>' + money(t.left) + ' stayed unspent.</b> If all of it went to the emergency fund, the fund would reach its ' + money(goal.target) + ' target in about ' + monthsToGoal + ' month' + (monthsToGoal === 1 ? '' : 's') + '.</li>' +
      '</ul></section></div>' +
      '<section class="card"><h2>Budget vs. actual — ' + monthLabel(s.month) + '</h2><table class="tx"><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Difference</th></tr></thead><tbody>' + budgetRows + '</tbody></table></section>';
  }

  // ---------------- Shell ----------------
  function render() {
    var route = currentRoute();
    var view = $('#view');
    var html = '';
    if (route === 'income') html = viewIncome();
    else if (route === 'spending') html = viewSpending();
    else if (route === 'goals') html = viewGoals();
    else if (route === 'bills') html = viewBills();
    else if (route === 'reports') html = viewReports();
    else html = viewOverview();
    view.innerHTML = html;
    document.querySelectorAll('nav a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === '#/' + route || (route === '' && href === '#/')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  function saveAndRender() { store.save(store.getState()); render(); }

  function addTransaction(kind, form, msgId) {
    var data = new FormData(form);
    var amount = parseFloat(data.get('amount'));
    var desc = String(data.get('desc') || '').trim();
    var date = String(data.get('date') || '');
    var category = String(data.get('category') || 'Other');
    var msg = document.getElementById(msgId);
    if (!desc || !date || !(amount > 0)) {
      if (msg) msg.textContent = 'Please fill in a description, a date and an amount over $0.';
      return;
    }
    var s = store.getState();
    s.transactions.push({ id: uid(kind === 'income' ? 'i' : 'x'), date: date, desc: desc, category: category, kind: kind, amount: Math.round(amount * 100) / 100 });
    var ym = date.slice(0, 7);
    if (s.months[ym]) {
      if (kind === 'income') s.months[ym].income += amount; else s.months[ym].spending += amount;
    }
    store.save(s);
    if (msg) msg.textContent = (kind === 'income' ? 'Income' : 'Expense') + ' of ' + money(amount) + ' added.';
    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    window.addEventListener('hashchange', render);

    document.addEventListener('change', function (e) {
      if (e.target.id === 'monthSelect') {
        var s = store.getState();
        s.month = e.target.value;
        store.save(s);
        render();
      }
      if (e.target.matches('[data-bill]')) {
        var s2 = store.getState();
        var bill = s2.bills.find(function (b) { return b.id === e.target.getAttribute('data-bill'); });
        if (bill) { bill.paid = e.target.checked; store.save(s2); render(); }
      }
    });

    document.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-cat]');
      if (chip) { spendFilter.cat = chip.getAttribute('data-cat'); render(); return; }
      var del = e.target.closest('[data-delete-tx]');
      if (del) {
        var s = store.getState();
        var idx = s.transactions.findIndex(function (t) { return t.id === del.getAttribute('data-delete-tx'); });
        if (idx >= 0) {
          var removed = s.transactions[idx];
          var ym = removed.date.slice(0, 7);
          if (s.months[ym]) {
            if (removed.kind === 'income') s.months[ym].income -= removed.amount;
            else s.months[ym].spending -= removed.amount;
          }
          s.transactions.splice(idx, 1);
          store.save(s);
          render();
        }
        return;
      }
      var addGoal = e.target.closest('[data-add-goal]');
      if (addGoal) {
        var s3 = store.getState();
        var goal = s3.goals.find(function (g) { return g.id === addGoal.getAttribute('data-add-goal'); });
        if (goal) {
          goal.saved = Math.min(goal.target, goal.saved + Number(addGoal.getAttribute('data-amount')));
          store.save(s3);
          render();
        }
        return;
      }
      if (e.target.id === 'resetData') {
        store.reset();
        spendFilter = { cat: 'All', q: '' };
        render();
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target.id === 'spendSearch') { spendFilter.q = e.target.value; render(); var box = document.getElementById('spendSearch'); if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); } }
    });

    document.addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      if (form.id === 'addIncome') addTransaction('income', form, 'incomeMsg');
      else if (form.id === 'addExpense') addTransaction('expense', form, 'expenseMsg');
      else if (form.id === 'addBill') {
        var d = new FormData(form);
        var amt = parseFloat(d.get('amount'));
        var name = String(d.get('name') || '').trim();
        var due = String(d.get('due') || '');
        var msg = document.getElementById('billMsg');
        if (!name || !due || !(amt > 0)) { if (msg) msg.textContent = 'Please fill in a name, an amount and a due date.'; return; }
        var s = store.getState();
        s.bills.push({ id: uid('b'), name: name, amount: Math.round(amt * 100) / 100, due: due, paid: false });
        store.save(s);
        if (msg) msg.textContent = 'Bill added.';
        render();
      } else if (form.id === 'addGoal') {
        var g = new FormData(form);
        var target = parseFloat(g.get('target'));
        var saved = parseFloat(g.get('saved')) || 0;
        var gname = String(g.get('name') || '').trim();
        var gmsg = document.getElementById('goalMsg');
        if (!gname || !(target > 0)) { if (gmsg) gmsg.textContent = 'Please give the goal a name and a target over $0.'; return; }
        var s4 = store.getState();
        s4.goals.push({ id: uid('g'), name: gname, note: String(g.get('note') || '').trim() || 'A new jar to fill, one month at a time.', target: target, saved: Math.min(saved, target) });
        store.save(s4);
        if (gmsg) gmsg.textContent = 'Goal created.';
        render();
      }
    });
  });
})();
