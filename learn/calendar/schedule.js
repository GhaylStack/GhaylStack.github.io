'use strict';

// This is an exercise copy. Delays and day numbers follow the Ghayl Projects demo.
// Each zero-based slot represents one full working day.
function schedule(delay, dayOff) {
  if (![0, 1, 3].includes(delay) || typeof dayOff !== 'boolean') {
    throw new TypeError('Use a delay of 0, 1 or 3 and a Boolean dayOff.');
  }

  function date(slot) {
    const skip = dayOff && slot > 4;
    return slot + 1 + Number(skip);
  }

  return {
    Survey:   [date(delay),     date(delay + 1)],
    Design:   [date(delay + 2), date(delay + 3)],
    Review:   [date(delay + 4), date(delay + 5)],
    Handover: [date(delay + 6)]
  };
}

if (typeof module !== 'undefined') module.exports = schedule;
