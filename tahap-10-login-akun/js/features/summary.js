/*
 * NutriTrack: fitur ringkasan mingguan
 * Grafik kalori 7 hari, rata-rata gizi, progres tujuan, pengeluaran bulan ini.
 * Semua hitungan ada di js/logic/summary.js; file ini hanya menampilkan.
 */
'use strict'

function viewSummary(ctx) {
  const { foodById, targets, profile, monthSpent } = ctx
  const budget = state.budget
  const s = weeklySummary({ logs: state.logs, foodById, targets })

  if (s.empty) {
    return `
    <section class="panel empty-state">
      <h2>Belum ada catatan minggu ini</h2>
      <p>Ringkasan harian dan mingguan muncul setelah kamu mencatat makanan.</p>
      <button class="btn primary" data-action="tab" data-tab="catat">Catat makan</button>
    </section>`
  }

  const { week, logged, avgKcal, avgProtein, onTarget, best, worst, chartMax, advice } = s
  const topFoods = topSpending(state.logs, foodById)

  return `
  <div class="stack">
    <section class="panel">
      <div class="panel-head">
        <h2>Kalori 7 hari terakhir</h2>
        <span class="muted">Garis = target ${fmt(targets.kcal)} kkal</span>
      </div>
      <div class="chart" role="img" aria-label="Grafik kalori tujuh hari terakhir">
        <div class="bars">
          <div class="bars-target" style="bottom:${(targets.kcal / chartMax) * 100}%"></div>
          ${week.map((d) => `
            <div class="bar-track">
              <div class="bar bar-${d.logged ? statusOf(d.kcal, targets.kcal) : 'none'}" style="height:${(d.kcal / chartMax) * 100}%" title="${fmt(d.kcal)} kkal"></div>
            </div>`).join('')}
        </div>
        <div class="bar-labels">${week.map((d) => `<span>${dayLabel(d.key)}</span>`).join('')}</div>
      </div>
    </section>

    <section class="stats">
      <div><b>${fmt(avgKcal)}</b><span>rata-rata kkal per hari</span></div>
      <div><b>${fmt(avgProtein)} g</b><span>rata-rata protein, target ${targets.protein} g</span></div>
      <div><b>${onTarget} dari ${logged.length}</b><span>hari tercatat yang kalorinya pas</span></div>
      <div><b>${formatRp(Math.max(0, budget - monthSpent))}</b><span>sisa budget bulan ini</span></div>
    </section>

    <div class="split">
      <section class="panel">
        <h2>Progres ${GOALS[profile.goal].label.toLowerCase()}</h2>
        <p>${advice}</p>
        <ul class="rows">
          <li class="row"><span class="row-main">Hari paling konsisten</span><span class="row-num">${dayLabel(best.key, { weekday: 'long' })}, ${fmt(best.kcal)} kkal</span></li>
          ${logged.length > 1 ? `<li class="row"><span class="row-main">Hari paling melenceng</span><span class="row-num">${dayLabel(worst.key, { weekday: 'long' })}, ${fmt(worst.kcal)} kkal</span></li>` : ''}
        </ul>
      </section>
      <section class="panel">
        <h2>Pengeluaran bulan ini</h2>
        <p>Estimasi ${formatRp(monthSpent)} dari budget ${formatRp(budget)}.</p>
        ${topFoods.length ? `
          <ul class="rows">
            ${topFoods.map(({ food, cost, count }) => `
              <li class="row">
                <span class="row-main">${food.name}<small>dicatat ${count} kali</small></span>
                <span class="row-num">${formatRp(cost)}</span>
              </li>`).join('')}
          </ul>` : ''}
      </section>
    </div>
  </div>`
}

App.registerTab({ id: 'ringkasan', label: 'Ringkasan', order: 5, view: viewSummary })
