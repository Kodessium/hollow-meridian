// Wakes the graphics card and tries it out while the page is busy with other things.
import { tryCard } from './trial.js'; onmessage = async ({ data }) => { postMessage(navigator.gpu ? await tryCard(data).catch(() => null) : null); close(); };
