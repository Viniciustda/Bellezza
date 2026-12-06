/**
 * @file scanner-overlay.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Full screen camera that reads the QR label of a piece, with a field to type the code.
 */

import { useEffect, useRef, useState } from 'preact/hooks';
import QrScanner from 'qr-scanner';
import { parseCode } from '../data/codes.js';

const LABEL_PATTERN = /^BZ-\d+$/i;
// Convention: time to ignore the same label after reading it, so one label is not read twice.
const REPEAT_WINDOW_MS = 2500;
// Convention: short buzz that confirms a read without being annoying.
const VIBRATION_MS = 60;
// Convention: reads per second, enough for a still label with low battery use.
const SCANS_PER_SECOND = 6;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the camera and reads codes.
 *
 * @param title - text at the top
 * @param onCode - called with each code read or typed. It may return a text shown under the camera
 * @param onClose - called when the user closes the camera
 * @param continuous - true to keep the camera open after each read
 * @return scanner element
 */
export function ScannerOverlay({ title, onCode, onClose, continuous }) {
  const videoRef = useRef(null);
  const lastRead = useRef({ code: '', at: 0 });
  const onCodeRef = useRef(onCode);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState('');
  const [cameraError, setCameraError] = useState('');

  onCodeRef.current = onCode;

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Hands a code to the screen and shows its answer.
   *
   * @param code - code in the standard form
   */
  function deliver(code) {
    const answer = onCodeRef.current(code);
    if (answer) setFeedback(answer);
  }

  useEffect(() => {
    const scanner = new QrScanner(videoRef.current, (result) => {
      const text = result.data.trim().toUpperCase();
      if (!LABEL_PATTERN.test(text)) return;
      const code = parseCode(text);
      const now = Date.now();
      if (lastRead.current.code === code && now - lastRead.current.at < REPEAT_WINDOW_MS) return;
      lastRead.current = { code, at: now };
      if (navigator.vibrate) navigator.vibrate(VIBRATION_MS);
      deliver(code);
    }, { returnDetailedScanResult: true, preferredCamera: 'environment', maxScansPerSecond: SCANS_PER_SECOND });
    scanner.start().catch(() => setCameraError('Não deu para abrir a câmera. Digite o código abaixo.'));
    return () => {
      scanner.stop();
      scanner.destroy();
    };
  }, []);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Uses the code typed by the user.
   *
   * @param event - form submit event
   */
  function submitTyped(event) {
    event.preventDefault();
    const code = parseCode(typed);
    if (!code) {
      setFeedback('Código inválido. Digite só o número da etiqueta.');
      return;
    }
    setTyped('');
    deliver(code);
  }

  return (
    <div class="scanner" role="dialog" aria-modal="true" aria-label={title}>
      <div class="scanner-title">{title}</div>
      <div class="scanner-frame">
        <video ref={videoRef} muted playsInline />
        <span class="scanner-corner tl" />
        <span class="scanner-corner tr" />
        <span class="scanner-corner bl" />
        <span class="scanner-corner br" />
      </div>
      <div class="scanner-hint" role="status">{feedback || cameraError || 'Aponte a câmera para a etiqueta'}</div>
      <div class="scanner-controls">
        <div class="scanner-divider"><span />a câmera não leu?<span /></div>
        <form class="scanner-type" onSubmit={submitTyped}>
          <input class="input" value={typed} onInput={(event) => setTyped(event.target.value)} placeholder="Digite o código (ex.: 104)" aria-label="Código da peça" inputMode="numeric" />
          <button class="scanner-ok" type="submit">OK</button>
        </form>
        <button class="button scanner-cancel" onClick={onClose}>{continuous ? 'Pronto' : 'Cancelar'}</button>
      </div>
    </div>
  );
}
