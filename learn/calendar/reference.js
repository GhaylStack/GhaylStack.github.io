'use strict';

// Independent check. Count seven working days, then divide them between tasks.
function reference(delay, dayOff) {
  const work = [];
  for (let day = delay + 1; work.length < 7; day++) {
    if (dayOff && day === 5) continue;
    work.push(day);
  }
  return {
    Survey:   work.slice(0, 2),
    Design:   work.slice(2, 4),
    Review:   work.slice(4, 6),
    Handover: work.slice(6)
  };
}

if (typeof module !== 'undefined') module.exports = reference;
