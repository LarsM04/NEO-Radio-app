// Datum van vandaag op deze telefoon, bijvoorbeeld "2026-10-10".
export function vandaag(nu = new Date()) {
  return `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, '0')}-${String(nu.getDate()).padStart(2, '0')}`;
}

// Langs het veld vergeet iemand weleens een wedstrijd af te ronden. Is de speeldag voorbij, dan
// tonen we hem als afgelopen. Anders staat hij dagen later nog op Live.
export function rondVergetenAf(data, dag = vandaag()) {
  const bezig = (w) => w.status === 'bezig' || w.status === 'rust';
  const klassen = data.klassen.map((klasse) => ({
    ...klasse,
    wedstrijden: klasse.wedstrijden.map((w) =>
      bezig(w) && w.aftrap.slice(0, 10) < dag ? { ...w, status: 'afgelopen' } : w
    ),
  }));
  return { ...data, klassen, live: klassen.some((klasse) => klasse.wedstrijden.some(bezig)) };
}
