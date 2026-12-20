/*
 * NutriTrack: fitur rencana budget
 * Menu 7 hari dan daftar belanja mingguan sesuai budget bulanan.
 */
'use strict'

function viewBudget(ctx) {
  const { profile, targets, foods, monthSpent } = ctx
  const budget = state.budget
  const plan = generatePlan({ targets, goal: profile.goal, foods, monthlyBudget: budget })
  const dayIndex = Math.min(ui.budgetDay, plan.days.length - 1)
  const current = plan.days[dayIndex]
  const presets = [300000, 500000, 1000000, 1500000]

  return `
  <div class="stack">
    <section class="panel budget-input">
      <div class="panel-head">
        <h2>Budget makan per bulan</h2>
        <span class="muted">${formatRp(budget / 30)} per hari</span>
      </div>
      <div class="budget-row">
        <label class="price-field big">
          <span class="sr-only">Budget bulanan</span>
          <em>Rp</em>
          <input type="number" min="50000" step="50000" value="${budget}" data-change="budget">
        </label>
        <div class="chips">
          ${presets.map((p) => `<button class="chip${budget === p ? ' is-on' : ''}" data-action="budget-preset" data-value="${p}">${p >= 1000000 ? `${fmt(p / 1000000, 1)} jt` : `${p / 1000} rb`}</button>`).join('')}
        </div>
      </div>
      <div class="meter" aria-hidden="true"><span style="width:${Math.min(100, (monthSpent / budget) * 100)}%" class="${monthSpent > budget ? 'is-over' : ''}"></span></div>
      <p class="muted">Dari makanan yang sudah kamu catat, estimasi pengeluaran bulan ini ${formatRp(monthSpent)}.</p>
    </section>

    <section class="verdict ${plan.withinBudget ? 'is-ok' : 'is-short'}">
      <h2>${plan.withinBudget ? `Rencana ${GOALS[profile.goal].label.toLowerCase()} ini muat di budget` : 'Budget belum cukup untuk target gizimu'}</h2>
      <p>Perkiraan biaya ${formatRp(plan.monthlyCost)} per bulan (${formatRp(plan.avgDailyCost)} per hari) dari budget ${formatRp(budget)}.</p>
      ${plan.notes.length ? `<ul>${plan.notes.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
    </section>

    <div class="split">
      <section class="panel">
        <div class="panel-head"><h2>Menu harian</h2></div>
        <div class="day-tabs" role="tablist" aria-label="Hari">
          ${plan.days.map((d, i) => `<button role="tab" aria-selected="${dayIndex === i}" class="chip${dayIndex === i ? ' is-on' : ''}" data-action="budget-day" data-index="${i}">${d.name}</button>`).join('')}
        </div>
        <ul class="rows">
          ${current.items.map(({ food, grams }) => {
            const n = nutrientsFor(food, grams)
            return `<li class="row">
              <span class="row-main">${food.name}<small>${portionText(food, grams, false)}</small></span>
              <span class="row-num">${fmt(n.kcal)} kkal</span>
              <span class="row-num muted">${formatRp(n.cost)}</span>
            </li>`
          }).join('')}
        </ul>
        <dl class="nutri-grid compare">
          ${[['kcal', 'Kalori', 'kkal'], ['protein', 'Protein', 'g'], ['carbs', 'Karbo', 'g'], ['fat', 'Lemak', 'g']].map(([k, l, u]) => `
            <div>
              <dt>${l}</dt>
              <dd>${fmt(current.totals[k])} / ${fmt(targets[k])} ${u}</dd>
              ${statusBadge(statusOf(current.totals[k], targets[k]))}
            </div>`).join('')}
        </dl>
        <p class="total-line">Biaya hari ${current.name.toLowerCase()}: ${formatRp(current.cost)}</p>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>Daftar belanja 1 minggu</h2>
          <b>${formatRp(plan.weeklyCost)}</b>
        </div>
        <ul class="rows">
          ${plan.shoppingList.map(({ food, grams, cost }) => `
            <li class="row">
              <span class="row-main">${food.name}</span>
              <span class="row-num">${formatAmount(grams, food.unit)}</span>
              <span class="row-num muted">${formatRp(cost)}</span>
            </li>`).join('')}
        </ul>
        <p class="fineprint">Harga estimasi. Ubah di menu Stok & harga supaya sesuai tempat belanjamu.</p>
      </section>
    </div>
  </div>`
}

App.registerTab({ id: 'budget', label: 'Rencana budget', order: 4, view: viewBudget })

App.on('click', {
  'budget-preset': (el) => setState('budget', Number(el.dataset.value)),
  'budget-day': (el) => {
    ui.budgetDay = Number(el.dataset.index)
    render()
  },
})

App.on('change', {
  budget: (el) => {
    if (Number(el.value) >= 50000) setState('budget', Number(el.value))
    else render()
  },
})
