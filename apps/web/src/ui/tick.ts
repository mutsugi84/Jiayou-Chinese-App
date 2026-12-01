let audio: AudioContext | undefined;

export function playTick() {
  try {
    if (localStorage.getItem("jiayou-sound") !== "1") return;
    audio ??= new AudioContext();
    const context = audio;
    void context.resume().then(() => {
      const note = context.createOscillator();
      const volume = context.createGain();
      note.frequency.value = 680;
      volume.gain.setValueAtTime(.04, context.currentTime);
      volume.gain.exponentialRampToValueAtTime(.001, context.currentTime + .07);
      note.connect(volume).connect(context.destination);
      note.start();
      note.stop(context.currentTime + .07);
    }).catch(() => {});
  } catch { /* Sound is optional. */ }
}
