// ================= STATE MANAGEMENT & CLINICAL LOGIC =================

// ASRS v1.1 Complete 18 Questions Dataset in German
const QUESTIONS = [
  // TEIL A (Screener, Fragen 1-6)
  {
    id: 1,
    part: 'A',
    text: 'Wie oft haben Sie Probleme, die letzten Feinheiten einer Arbeit zum Abschluss zu bringen, nachdem Sie die wesentlichen Punkte erledigt haben?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'inattention',
    label: 'Projektabschluss / Detailarbeit'
  },
  {
    id: 2,
    part: 'A',
    text: 'Wie oft fällt es Ihnen schwer, Dinge in die Reihe zu bekommen, wenn Sie an einer Aufgabe arbeiten, bei der Organisation gefragt ist?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'inattention',
    label: 'Organisationsfähigkeit'
  },
  {
    id: 3,
    part: 'A',
    text: 'Wie oft haben Sie Probleme, sich an Termine oder Verabredungen zu erinnern?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'inattention',
    label: 'Termintreue / Gedächtnis'
  },
  {
    id: 4,
    part: 'A',
    text: 'Wie oft vermeiden oder verzögern Sie den Beginn einer Aufgabe, wenn diese viel Konzentration/Denkvermögen erfordert?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'inattention',
    label: 'Vermeidungsverhalten / Fokus'
  },
  {
    id: 5,
    part: 'A',
    text: 'Wie oft zappeln Sie herum oder bewegen Ihre Hände bzw. Füße, wenn Sie längere Zeit stillsitzen müssen?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Motorische Unruhe'
  },
  {
    id: 6,
    part: 'A',
    text: 'Wie oft fühlen Sie sich übermäßig aktiv und verspüren den Drang, Dinge zu tun, als ob Sie von einem Motor angetrieben würden?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Innere Getriebenheit'
  },
  // TEIL B (Ergänzende Kriterien, Fragen 7-18)
  {
    id: 7,
    part: 'B',
    text: 'Wie oft machen Sie Flüchtigkeitsfehler, wenn Sie an einem langweiligen oder schwierigen Projekt arbeiten müssen?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'inattention',
    label: 'Konzentrationsfehler / Flüchtigkeit'
  },
  {
    id: 8,
    part: 'B',
    text: 'Wie oft haben Sie Schwierigkeiten, die Aufmerksamkeit bei langweiligen oder monotonen Arbeiten aufrechtzuerhalten?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'inattention',
    label: 'Daueraufmerksamkeit'
  },
  {
    id: 9,
    part: 'B',
    text: 'Wie oft haben Sie Schwierigkeiten, sich auf das zu konzentrieren, was Leute sagen, auch wenn sie direkt mit Ihnen sprechen?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'inattention',
    label: 'Fokus bei direkter Ansprache'
  },
  {
    id: 10,
    part: 'B',
    text: 'Wie oft verlegen Sie Dinge oder haben Schwierigkeiten, sie wiederzufinden (zu Hause oder bei der Arbeit)?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'inattention',
    label: 'Verlegen von Gegenständen'
  },
  {
    id: 11,
    part: 'B',
    text: 'Wie oft werden Sie durch Aktivitäten oder Geräusche um Sie herum abgelenkt?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'inattention',
    label: 'Umweltablenkbarkeit'
  },
  {
    id: 12,
    part: 'B',
    text: 'Wie oft verlassen Sie Ihren Platz in Meetings oder in anderen Situationen, in denen erwartet wird, dass Sie sitzen bleiben?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Verlassen des Sitzplatzes'
  },
  {
    id: 13,
    part: 'B',
    text: 'Wie oft fühlen Sie sich innerlich unruhig oder zappelig?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Innere Ruhelosigkeit'
  },
  {
    id: 14,
    part: 'B',
    text: 'Wie oft haben Sie Schwierigkeiten, sich in Ihrer Freizeit zu entspannen oder zur Ruhe zu kommen?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Entspannungsfähigkeit'
  },
  {
    id: 15,
    part: 'B',
    text: 'Wie oft ertappen Sie sich dabei, dass Sie in sozialen Situationen zu viel reden?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Rededrang'
  },
  {
    id: 16,
    part: 'B',
    text: 'Wie oft beenden Sie Sätze von anderen Personen, bevor diese fertig gesprochen haben?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Kommunikative Impulsivität'
  },
  {
    id: 17,
    part: 'B',
    text: 'Wie oft haben Sie Schwierigkeiten abzuwarten, bis Sie in Situationen an der Reihe sind, in denen gewartet werden muss?',
    shaded: [3, 4], // Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Geduld / Abwarten'
  },
  {
    id: 18,
    part: 'B',
    text: 'Wie oft unterbrechen Sie andere, wenn diese beschäftigt sind?',
    shaded: [2, 3, 4], // Manchmal, Oft, Sehr oft
    category: 'hyperactivity',
    label: 'Unterbrechen von Interaktionen'
  }
];

// Non-breaking space used to keep empty table cells from collapsing
const NBSP = ' ';

// Global State Object
const state = {
  phase: 'disclaimer', // disclaimer, selection, wizard, results
  testType: 'short',   // short (Teil A), full (Teil A & B)
  currentQuestionIndex: 0,
  answers: {}          // questionId (1-18) -> answerIndex (0-4)
};

// DOM References
const screens = {
  disclaimer: document.getElementById('screen-disclaimer'),
  selection: document.getElementById('screen-selection'),
  wizard: document.getElementById('screen-wizard'),
  results: document.getElementById('screen-results')
};

// Initialize Page
document.addEventListener('DOMContentLoaded', () => {
  // Set current date in print header
  const dateEl = document.getElementById('print-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('de-DE');
  }

  // Disclaimer Button gate logic
  const disclaimerCheck = document.getElementById('disclaimer-check');
  const startBtn = document.getElementById('btn-start');

  disclaimerCheck.addEventListener('change', (e) => {
    startBtn.disabled = !e.target.checked;
  });

  startBtn.addEventListener('click', () => {
    if (disclaimerCheck.checked) {
      goToPhase('selection');
    }
  });
});

// Screen State Machine transition function
function goToPhase(targetPhase) {
  state.phase = targetPhase;

  // Update main container width based on results view to fit full matrix/charts
  const wrapper = document.getElementById('app-wrapper');
  if (targetPhase === 'results') {
    wrapper.classList.remove('max-w-2xl');
    wrapper.classList.add('max-w-4xl');
  } else {
    wrapper.classList.remove('max-w-4xl');
    wrapper.classList.add('max-w-2xl');
  }

  // Hide all screens with fades
  Object.keys(screens).forEach(key => {
    if (key === targetPhase) {
      screens[key].classList.remove('hidden');
      setTimeout(() => {
        screens[key].classList.remove('hidden-fade');
      }, 50);
    } else {
      screens[key].classList.add('hidden-fade');
      setTimeout(() => {
        screens[key].classList.add('hidden');
      }, 300);
    }
  });

  if (targetPhase === 'wizard') {
    renderQuestion();
  } else if (targetPhase === 'results') {
    renderResults();
  }
}

// Select Short or Full Mode
function selectMode(mode) {
  state.testType = mode;
  state.currentQuestionIndex = 0;
  state.answers = {};
  goToPhase('wizard');
}

// Wizard Rendering
function getActiveQuestions() {
  if (state.testType === 'short') {
    return QUESTIONS.slice(0, 6);
  }
  return QUESTIONS;
}

function renderQuestion() {
  const activeQuestions = getActiveQuestions();
  const currentQ = activeQuestions[state.currentQuestionIndex];

  // Set Text elements
  document.getElementById('question-progress-text').textContent = `Frage ${state.currentQuestionIndex + 1} von ${activeQuestions.length}`;

  const badgePart = document.getElementById('question-badge-part');
  if (currentQ.part === 'A') {
    badgePart.textContent = 'Teil A (Screener)';
    badgePart.className = 'px-2 py-0.5 rounded bg-brand-100 text-brand-700 font-bold';
  } else {
    badgePart.textContent = 'Teil B (Zusatz)';
    badgePart.className = 'px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 font-bold';
  }

  document.getElementById('question-label').textContent = currentQ.label;
  document.getElementById('question-text').textContent = currentQ.text;

  // Set Progress Bar (reflects current position, reaches 100% on the last question)
  const progressPercent = ((state.currentQuestionIndex + 1) / activeQuestions.length) * 100;
  document.getElementById('question-progress-bar').style.width = `${progressPercent}%`;

  // Render Options and highlight if already answered
  const optionButtons = document.querySelectorAll('#screen-wizard .option-btn');
  const selectedAnswer = state.answers[currentQ.id];

  optionButtons.forEach((btn, idx) => {
    const dot = btn.querySelector('span:last-child span');
    const outerCircle = btn.querySelector('span:last-child');

    // Reset styles to default state
    btn.className = "option-btn w-full p-3.5 px-4 rounded-xl border border-slate-200/80 bg-white hover:border-brand-500 hover:bg-brand-50/10 text-left font-medium text-slate-700 hover:text-slate-900 transition flex items-center justify-between group shadow-sm focus:outline-none";
    dot.className = "w-2.5 h-2.5 rounded-full bg-transparent";
    outerCircle.className = "w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center group-hover:border-brand-500 transition-colors";

    // Highlight selected answer
    if (selectedAnswer !== undefined && selectedAnswer === idx) {
      btn.className = "option-btn w-full p-3.5 px-4 rounded-xl border-2 border-brand-500 bg-brand-50/20 text-left font-semibold text-brand-900 transition flex items-center justify-between group shadow-sm focus:outline-none";
      dot.className = "w-2.5 h-2.5 rounded-full bg-brand-500";
      outerCircle.className = "w-5 h-5 rounded-full border border-brand-500 flex items-center justify-center transition-colors";
    }
  });

  // Handle Back Button Visibility
  const backBtn = document.getElementById('wizard-back');
  if (state.currentQuestionIndex === 0) {
    backBtn.classList.add('opacity-0', 'pointer-events-none');
  } else {
    backBtn.classList.remove('opacity-0', 'pointer-events-none');
  }

  // Handle Next Button Disabled State
  const nextBtn = document.getElementById('wizard-next');
  nextBtn.disabled = selectedAnswer === undefined;
}

// User interaction: choosing an option
function answerQuestion(optionIndex) {
  const activeQuestions = getActiveQuestions();
  const currentQ = activeQuestions[state.currentQuestionIndex];

  // Save to state
  state.answers[currentQ.id] = optionIndex;

  // Rerender options to show immediate selected highlight feedback
  renderQuestion();

  // Enable the next button immediately
  document.getElementById('wizard-next').disabled = false;

  // Auto-advance with a slight delay for smooth UX transition
  setTimeout(() => {
    // Double check we are still on the same question (avoid double tap races)
    if (state.answers[currentQ.id] === optionIndex) {
      nextQuestion();
    }
  }, 280);
}

// Navigation triggers
function previousQuestion() {
  if (state.currentQuestionIndex > 0) {
    state.currentQuestionIndex--;
    renderQuestion();
  }
}

function nextQuestion() {
  const activeQuestions = getActiveQuestions();
  const currentQ = activeQuestions[state.currentQuestionIndex];

  // Guard check: must be answered to proceed
  if (state.answers[currentQ.id] === undefined) return;

  if (state.currentQuestionIndex < activeQuestions.length - 1) {
    state.currentQuestionIndex++;
    renderQuestion();
  } else {
    // Complete the test and go to results
    goToPhase('results');
  }
}

// Scoring & Analysis Logic
function getScorePartA() {
  let score = 0;
  for (let i = 1; i <= 6; i++) {
    const ans = state.answers[i];
    if (ans !== undefined) {
      const q = QUESTIONS.find(item => item.id === i);
      if (q.shaded.includes(ans)) {
        score++;
      }
    }
  }
  return score;
}

function getDomainScores() {
  let inattentionPositives = 0;
  let hyperactivityPositives = 0;

  QUESTIONS.forEach(q => {
    const ans = state.answers[q.id];
    if (ans !== undefined) {
      if (q.shaded.includes(ans)) {
        if (q.category === 'inattention') {
          inattentionPositives++;
        } else if (q.category === 'hyperactivity') {
          hyperactivityPositives++;
        }
      }
    }
  });

  return {
    inattention: inattentionPositives,
    hyperactivity: hyperactivityPositives
  };
}

// Results Generation & UI Population
function renderResults() {
  const scoreA = getScorePartA();
  const isPositiveScreener = scoreA >= 4;

  // Update Circle SVG Ring fill
  const ringFill = document.getElementById('result-ring-fill');
  const percentage = (scoreA / 6) * 100;
  // Formula for SVG circle progress: circumference = 2 * pi * r = 2 * 3.14159 * 54 = 339.292
  const strokeOffset = 339.292 - (339.292 * percentage) / 100;
  ringFill.style.strokeDashoffset = strokeOffset;

  // Toggle the two pre-rendered banner icons (avoids injecting markup)
  const iconPositive = document.querySelector('#result-banner-icon [data-icon="positive"]');
  const iconNegative = document.querySelector('#result-banner-icon [data-icon="negative"]');

  // Color coding of the ring and details
  if (isPositiveScreener) {
    ringFill.setAttribute('stroke', '#d97706'); // Amber
    document.getElementById('result-status-badge').className = "inline-flex px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 print-badge";
    document.getElementById('result-status-badge').textContent = "Screener positiv";
    document.getElementById('result-headline').textContent = "Hinweise auf eine ADHS-Symptomatik vorhanden";
    document.getElementById('result-summary-text').textContent = "Ihr Ergebnis im Teil A (Screener) liegt bei oder über dem klinischen Grenzwert von 4 Punkten. Dies spricht für eine statistisch hohe Symptomkonsistenz mit adultem ADHS.";

    // Banner recommendation block
    document.getElementById('result-banner').className = "p-5 rounded-xl border border-amber-200/70 bg-amber-50/30 flex gap-3 text-sm leading-relaxed";
    iconPositive.classList.remove('hidden');
    iconNegative.classList.add('hidden');
    document.getElementById('result-banner-title').textContent = "Empfehlung zur fachärztlichen Abklärung:";
    document.getElementById('result-banner-text').textContent = "Da Ihr Screening-Score über dem klinischen Schwellenwert liegt, wird eine vertiefte differentialdiagnostische Abklärung durch einen entsprechenden Facharzt (Psychiatrie) oder Psychotherapeuten empfohlen. Drucken Sie diesen Befundbericht gerne aus und nehmen Sie ihn als Vorbereitungshilfe mit zu Ihrem Termin.";
  } else {
    ringFill.setAttribute('stroke', '#0d9488'); // Teal
    document.getElementById('result-status-badge').className = "inline-flex px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200 print-badge";
    document.getElementById('result-status-badge').textContent = "Screener negativ";
    document.getElementById('result-headline').textContent = "Keine auffälligen ADHS-Indikatoren";
    document.getElementById('result-summary-text').textContent = "Ihr Ergebnis im Teil A (Screener) liegt unter dem klinischen Schwellenwert von 4 Punkten. Ihre Antworten weisen auf eine geringere Wahrscheinlichkeit für das Vorliegen von ADHS hin.";

    // Banner recommendation block
    document.getElementById('result-banner').className = "p-5 rounded-xl border border-teal-200/50 bg-teal-50/30 flex gap-3 text-sm leading-relaxed";
    iconNegative.classList.remove('hidden');
    iconPositive.classList.add('hidden');
    document.getElementById('result-banner-title').textContent = "Empfehlung:";
    document.getElementById('result-banner-text').textContent = "Es besteht derzeit kein dringender Verdacht auf eine klinisch ausgeprägte ADHS-Symptomatik gemäß des ASRS-Screeners. Falls Sie dennoch unter erheblichen Alltagsbeeinträchtigungen wie Konzentrationsproblemen, Strukturierungsproblemen oder innerer Unruhe leiden, kann dies auch andere physische oder psychische Ursachen haben. Eine fachärztliche Abklärung ist bei starkem Leidensdruck immer sinnvoll.";
  }

  document.getElementById('result-score-text').textContent = `${scoreA}/6`;

  // Handle full version detailed subscales breakdown
  const detailedSection = document.getElementById('detailed-breakdown-section');
  if (state.testType === 'full') {
    detailedSection.classList.remove('hidden');

    const domains = getDomainScores();

    // Update labels
    document.getElementById('score-inattention').textContent = `${domains.inattention} von 9`;
    document.getElementById('score-hyperactivity').textContent = `${domains.hyperactivity} von 9`;

    // Update bars
    const inattPct = (domains.inattention / 9) * 100;
    const hyperPct = (domains.hyperactivity / 9) * 100;
    document.getElementById('bar-inattention').style.width = `${inattPct}%`;
    document.getElementById('bar-hyperactivity').style.width = `${hyperPct}%`;
  } else {
    detailedSection.classList.add('hidden');
  }

  // Populate matrices (UI view & Print layout)
  populateMatrices();
}

// Helper: build one table row (question cell + 5 frequency cells) for a matrix.
// `markUserShadedColor` toggles the colored UI marker vs. the plain print marker.
function buildMatrixRow(q, { rowClass, qCellClass, optCellClass, colored }) {
  const userAnswerIndex = state.answers[q.id];

  const tr = document.createElement('tr');
  tr.className = rowClass;

  const qCell = document.createElement('td');
  qCell.className = qCellClass;
  const num = document.createElement('span');
  num.className = colored ? 'text-slate-400 font-bold mr-1.5' : 'font-bold mr-1';
  num.textContent = `${q.id}.`;
  qCell.appendChild(num);
  qCell.appendChild(document.createTextNode(q.text));
  tr.appendChild(qCell);

  for (let i = 0; i < 5; i++) {
    const optCell = document.createElement('td');
    optCell.className = optCellClass;

    const isShaded = q.shaded.includes(i);
    if (isShaded) {
      optCell.classList.add('shaded-cell');
    }

    if (userAnswerIndex === i) {
      if (colored) {
        const check = document.createElement('span');
        check.className = "inline-flex w-6 h-6 items-center justify-center rounded-full text-white font-bold text-xs shadow shadow-brand-500/20";
        check.classList.add(isShaded ? 'bg-amber-600' : 'bg-brand-600');
        check.textContent = "✓";
        optCell.appendChild(check);
      } else {
        optCell.textContent = "✓";
        optCell.classList.add('text-slate-900', 'bg-slate-100');
      }
    } else {
      optCell.textContent = NBSP;
    }
    tr.appendChild(optCell);
  }

  return tr;
}

// Build the tables showing questions and responses
function populateMatrices() {
  const activeQuestions = getActiveQuestions();
  const matrixBody = document.getElementById('response-matrix-body');
  const printMatrixBody = document.getElementById('print-matrix-body');

  matrixBody.replaceChildren();
  printMatrixBody.replaceChildren();

  activeQuestions.forEach((q) => {
    // Main UI matrix table (HTML detailed view)
    matrixBody.appendChild(buildMatrixRow(q, {
      rowClass: "hover:bg-slate-50/50 transition-colors border-b border-slate-100",
      qCellClass: "py-3 px-3 align-middle font-medium text-slate-700 leading-snug",
      optCellClass: "py-3 px-1 text-center align-middle relative",
      colored: true
    }));

    // Print-only table (black and white structured print layout)
    printMatrixBody.appendChild(buildMatrixRow(q, {
      rowClass: "border-b border-slate-300",
      qCellClass: "py-2 px-3 align-middle font-medium text-slate-800 border-r border-slate-300",
      optCellClass: "py-2 px-1 text-center align-middle border-r last:border-r-0 border-slate-300 font-bold",
      colored: false
    }));
  });
}

// Reset Assessment State
function resetAssessment() {
  state.phase = 'selection';
  state.currentQuestionIndex = 0;
  state.answers = {};

  // Update UI back to selection state
  goToPhase('selection');
}
