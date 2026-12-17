/** Sound and system-notification helpers. All of them fail quietly. */

let audio;
export function playChime(notes = [880, 1175]) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume?.();
    notes.forEach((freq, i) => {
      const t = audio.currentTime + i * 0.11;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  } catch {
    /* sound is optional */
  }
}

/** The phone / computer's own notification, used when this tab is in the background. */
export async function showSystemNotification(title, body, tag, url) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const options = { body, tag, icon: "/icons/icon-192.png", data: { url } };
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration?.active) {
      await registration.showNotification(title, options);
      return;
    }
    const note = new Notification(title, options);
    note.onclick = () => {
      window.focus();
      window.location.assign(url);
    };
  } catch {
    /* some browsers block this; the in-app pop-up still shows */
  }
}
