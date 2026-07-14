import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { addExperimentReporter } from './lib/experiments'
import './index.css'

// In development, surface A/B exposure and conversion events in the console so
// experiments can be verified locally. Production builds ship without this
// reporter; register your own analytics sink via `addExperimentReporter`.
if (import.meta.env.DEV) {
  addExperimentReporter((event) => {
    console.debug(
      `[ab] ${event.type} · ${event.experimentKey}=${event.variantId}`,
      event.properties ?? {},
    )
  })
}

createRoot(document.getElementById("root")!).render(<App />);
