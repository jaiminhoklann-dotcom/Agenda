/* Carregar depois de app-v20.js. Não altera nem apaga os dados locais. */
const agendaOriginalWeekEntries = weekEntries;
weekEntries = function () {
  return agendaOriginalWeekEntries().sort((a,b) => String(a.date).localeCompare(String(b.date)));
};
const agendaExpenseNav = document.getElementById('navExpenses');
if (agendaExpenseNav) agendaExpenseNav.remove();
const agendaExpenseView = document.getElementById('expensesView');
if (agendaExpenseView) agendaExpenseView.hidden = true;
const agendaStyle = document.createElement('style');
agendaStyle.textContent = 'body #bottomNav{grid-template-columns:repeat(3,minmax(0,1fr))!important}';
document.head.appendChild(agendaStyle);
renderReports();

/* Totais do mês selecionado e pendências agrupadas por mês. */
summary = function () {
  const prefix = `${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,'0')}`;
  const all = entries.filter(e => e.kind === 'freela' && /^\d{4}-\d{2}-\d{2}$/.test(e.date));
  const current = all.filter(e => e.date.startsWith(prefix));
  const received = current.reduce((s,e)=>s+(paid[payKey(e)] ? Number(e.value)||0 : 0),0);
  const pending = current.reduce((s,e)=>s+(!paid[payKey(e)] ? Number(e.value)||0 : 0),0);
  const months = new Map();
  all.filter(e=>!paid[payKey(e)]).forEach(e=>{const k=e.date.slice(0,7);months.set(k,(months.get(k)||0)+(Number(e.value)||0));});
  const label = k=>new Date(k+'-01T12:00:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  $('#summary').innerHTML = `<div class="card"><span>Recebido no mês</span><b>${money(received)}</b></div><div class="card"><span>A receber no mês</span><b>${money(pending)}</b></div><div class="card" style="grid-column:1/-1"><span>${label(prefix)} · Pendências por mês</span>${[...months].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0"><span>${label(k)}</span><strong>${money(v)}</strong></div>`).join('')||'<span>Nenhuma pendência.</span>'}</div>`;
};
const agendaOriginalRenderCalendar = renderCalendar;
renderCalendar = function () { agendaOriginalRenderCalendar(); summary(); };
// O código original espera que o botão de despesas exista ao trocar de aba.
// Mantemos um botão oculto fora do menu para preservar essa compatibilidade.
if (agendaExpenseNav) { agendaExpenseNav.hidden=true; agendaExpenseNav.style.display='none'; document.body.appendChild(agendaExpenseNav); }
summary();
