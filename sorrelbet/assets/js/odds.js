(function () {
  'use strict';
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var $ = function (id) { return document.getElementById(id); };
  var stake = $('od-stake');
  var money = function (v) { return 'KES ' + v.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  function single() {
    var chosen = document.querySelector('.od-pick[aria-pressed="true"]');
    var odds = Number(chosen.dataset.odds);
    var amount = Math.min(100000, Math.max(0, Number(stake.value) || 0));
    var name = chosen.dataset.name;
    $('od-name').textContent = name === 'Draw' ? 'the draw' : name;
    $('od-return').textContent = money(amount * odds);
    $('od-profit').textContent = money(amount * (odds - 1));
    $('od-chance').textContent = (100 / odds).toFixed(1) + '%';
    $('od-fill').style.width = (100 / odds) + '%';
  }
  function multiple() {
    var picked = all('.od-leg input:checked');
    var odds = picked.reduce(function (t, x) { return t * Number(x.dataset.odds); }, 1);
    $('od-odds').textContent = picked.length ? odds.toFixed(2) : '0.00';
    $('od-text').textContent = !picked.length ? 'Tick a pick to start.'
      : (picked.length === 1 ? 'One pick. ' : 'All ' + picked.length + ' picks must win. ') + 'Implied chance ' + (100 / odds).toFixed(1) + '%.';
  }
  all('.od-pick').forEach(function (b) {
    b.addEventListener('click', function () {
      all('.od-pick').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      single();
    });
  });
  all('.od-quick button').forEach(function (b) {
    b.addEventListener('click', function () { stake.value = b.dataset.stake; single(); });
  });
  stake.addEventListener('input', single);
  all('.od-leg input').forEach(function (x) { x.addEventListener('change', multiple); });
  single();
  multiple();
})();
