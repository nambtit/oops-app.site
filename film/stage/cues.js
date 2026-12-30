// The sound effects cue list, built from the same timeline as the picture:
// window.CUES = [[time, sound, gain in dB], ...], read by the mixer.
function buildCues() {
  const cues = [];
  const add = (t, sound, db) => cues.push([Math.round(t * 1000) / 1000, sound, db]);
  // Every key press clicks softly; Caps Lock and Return are heavier.
  // Keys lit by the feature tiles (from 67.4 s) are not pressed, so they make no sound.
  ALL_KEYS.forEach(([start, , ids], i) => {
    if (start > 67.4) return;
    for (const id of ids) {
      if (id === "caps") add(start, "key_caps", start < 20 ? -14 : -24);
      else if (id === "return") add(start, "key_caps", -22);
      else if (!["cmdL", "optL", "shiftL"].includes(id)) add(start, `key${i % 4}`, -28);
    }
  });
  for (const [start, , ids] of KEYS) if (ids.includes("cmdL") || ids.includes("optL")) add(start - 0.04, "key1", -30);
  // A light whoosh when another app comes to the front; quieter while hunting with Command-Tab.
  FOCUS.slice(1).forEach(([t]) => add(t, "whoosh_in", t < 12.5 ? -36 : -32));
  add(0.8, "pop", -28);                          // the incident page
  add(2.0, "pop", -26);                          // Linh's message
  add(13.1, "pop", -26);                         // the clash toast
  for (const [at] of SLOT) add(at, "card", -28);
  add(SLOT[1][0] + 0.1, "whoosh_out", -32);
  add(17.2, "riser", -30);                       // into the Caps Lock reveal
  add(MENU_CLICK, "key0", -26);                  // click on the oops menu-bar icon
  add(MENU_CHOSEN_CLICK, "key0", -26);           // click on Keyboard Settings...
  add(CAPS_CLICK, "key0", -28);                  // click on the Caps Lock switch
  add(CAPS_CLICK + 0.03, "toggle", -24);
  add(SETTINGS_CLOSE_CLICK, "key0", -28);        // click on the close button
  for (const [at] of CARDS) add(at, "card", -26);
  STEP_TAPS.flat().forEach(at => add(at + 0.02, "pop", -32));
  for (const [at] of PASTES) add(at, "whoosh_out", -30);
  add(PIN_AT, "pop", -26);
  add(56.0, "whoosh_out", -34); add(57.2, "whoosh_in", -34);
  add(AGENT_RETURN + 1.05, "pop", -26);          // tests passed
  add(65.2, "chime", -26);                       // Linh: "Thanks! QA is on it."
  add(66.0, "pop", -28);                         // the incident resolves
  FEATURES.forEach(([at]) => add(at, "pop", -30));
  add(77.6, "chime", -24);                       // "One app."
  add(MUSIC.logoAt, "chime", -20);
  return cues.sort((a, b) => a[0] - b[0]);
}
window.CUES = buildCues();
window.MUSIC = MUSIC;
