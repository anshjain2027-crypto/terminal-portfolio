/* Deal Simulator. Answers are kept for the visit so visitors can move between stages freely. */
(function (AJ) {
  'use strict';
  var U = AJ.ui, esc = U.esc, map = U.map, D = AJ.content.simulator, answers = D.map(function () { return null; });
  AJ.screens.deals = function (id) {
    var summary = id === 'summary', i = summary ? D.length : id ? +id - 1 : 0;
    if (!summary && !D[i]) return null;
    var c = AJ.buildCase(), t = function (v) { return typeof v === 'function' ? v(c, U.f) : v; };
    var top = U.head('Deal Simulator', 'Illustrative transaction · Project Atlas', 'How I think through an investment, from sourcing to monitoring. Read the framework for each stage, then make one decision on a worked example.') +
      '<p class="notice">Project Atlas is a hypothetical company. This is a learning exercise, not a deal I have executed. My own experience is shown separately at each stage.</p>' +
      '<nav class="rail" aria-label="Deal stages">' + map(D, function (s, k) { return '<a href="#deals/' + (k + 1) + '"' + (k === i ? ' aria-current="step"' : '') + (answers[k] !== null ? ' class="done"' : '') + '><i>' + (k + 1) + (answers[k] !== null ? ' · answered' : '') + '</i>' + esc(s.name) + '</a>'; }) + '</nav>';
    if (summary) return { title: 'Deal Simulator: summary', html: top + '<div class="summary">' + U.panel('Process summary', U.table({ text: true, head: ['Stage', 'Key outputs', 'Moves forward when', 'Decision on Project Atlas'], rows: D.map(function (s, k) { return [s.name, s.outputs.join(', '), s.criteria.join('; '), answers[k] === null ? 'Not answered yet' : t(s.options[s.answer])]; }) })) + '</div>' +
      '<div class="pager"><a class="btn" href="#deals/6">← Portfolio Monitoring</a><button class="btn" data-restart>Start again</button><a class="btn primary" href="#ic">Read the memo</a></div>', after: function (root) { root.querySelector('[data-restart]').addEventListener('click', function () { answers = D.map(function () { return null; }); location.hash = 'deals/1'; }); } };
    var s = D[i], sec = function (h, l, w) { return '<div' + (w ? ' class="wide"' : '') + '><h3>' + h + '</h3>' + U.list(l) + '</div>'; };
    return { title: 'Deal Simulator: ' + s.name, html: top + '<div class="stage"><div>' + U.panel('Stage ' + (i + 1) + ' of 6: ' + s.name, '<p class="objective">' + esc(s.objective) + '</p><div class="brief">' + sec('Questions to answer', s.questions, 1) + sec('Analytical framework', s.framework) + sec('Financial considerations', s.financial) + sec('Key outputs', s.outputs) + sec('Decision criteria', s.criteria) + '</div>') + '</div><div>' +
      U.panel('Worked example: Project Atlas', '<p class="dim">' + esc(t(s.caseNote)) + '</p><p class="q">' + esc(t(s.question)) + '</p><div id="opts"></div><div id="why" role="status"></div>', 'Hypothetical') +
      U.panel('Related experience', U.list(s.experience) + '<a href="#' + s.link[0] + '">' + esc(s.link[1]) + '</a>') + '</div></div>' +
      '<div class="pager">' + (i ? '<a class="btn" href="#deals/' + i + '">← ' + esc(D[i - 1].name) + '</a>' : '<span></span>') + (D[i + 1] ? '<a class="btn primary" href="#deals/' + (i + 2) + '">' + esc(D[i + 1].name) + ' →</a>' : '<a class="btn primary" href="#deals/summary">Process summary →</a>') + '</div>',
      after: function (root) {
        var box = root.querySelector('#opts');
        function draw() {
          var a = answers[i];
          box.innerHTML = map(s.options, function (o, k) { var right = a !== null && k === s.answer, wrong = a === k && !right; return '<button class="opt' + (right ? ' right' : wrong ? ' wrong' : '') + '" data-k="' + k + '"' + (a !== null ? ' disabled' : '') + '>' + (right ? '<u>Best answer</u>' : wrong ? '<u>Your choice</u>' : '') + esc(t(o)) + '</button>'; });
          root.querySelector('#why').innerHTML = a === null ? '' : '<p>' + esc(t(s.why)) + '</p>';
        }
        box.addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (!b || answers[i] !== null) return; answers[i] = +b.dataset.k; draw(); var r = root.querySelectorAll('.rail a')[i]; r.classList.add('done'); r.querySelector('i').textContent = (i + 1) + ' · answered'; });
        draw();
      } };
  };
})(self.AJ);
