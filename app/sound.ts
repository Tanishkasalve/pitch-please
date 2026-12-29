let context: AudioContext | undefined;
const sounds = {
  click: [520],
  warning: [350, 350],
  interrupt: [180, 140],
  offer: [440, 660, 880],
  reject: [200, 130],
  applause: [390, 490, 600, 780, 980],
};
export function sound(effect: keyof typeof sounds) {
  try {
    const ctx = (context ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    sounds[effect].forEach((frequency, i) => {
      const tone = ctx.createOscillator(),
        gain = ctx.createGain();
      const start = now + i * 0.09;
      tone.type = effect === "interrupt" || effect === "reject" ? "triangle" : "sine";
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (effect === "click" ? 0.09 : 0.32));
      tone.connect(gain).connect(ctx.destination);
      tone.start(start);
      tone.stop(start + 0.35);
    });
    if (effect === "applause") {
      const source = ctx.createBufferSource(),
        buffer = ctx.createBuffer(1, ctx.sampleRate * 1.3, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] =
          (Math.random() - 0.5) * 0.16 * (1 - i / samples.length) * (i % 3000 < 800 ? 1 : 0.2);
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    }
  } catch {
    /* Audio is optional. */
  }
}
