import { defineConfig } from 'cypress'
import libCoverage from 'istanbul-lib-coverage'
import libReport from 'istanbul-lib-report'
import reports from 'istanbul-reports'
import libSourceMaps from 'istanbul-lib-source-maps'

export default defineConfig({
  e2e: {
    // The address Vite serves this project on (npm run dev).
    // With baseUrl set, tests can call cy.visit('/') instead of the full URL.
    baseUrl: 'http://localhost:5173',
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx}',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,

    // Code coverage for `npm run test:coverage`: merge the counters every
    // test sends, then write an HTML report to coverage/ when the run ends.
    setupNodeEvents(on) {
      const coverageMap = libCoverage.createCoverageMap({})

      on('task', {
        coverage(collected) {
          collected.forEach((coverage) => coverageMap.merge(coverage))
          return null
        },
      })

      on('after:run', async () => {
        if (coverageMap.files().length === 0) return
        // Map the counters back from the compiled JSX to the original source lines.
        const sourceMapStore = libSourceMaps.createSourceMapStore()
        const sourceCoverage = await sourceMapStore.transformCoverage(coverageMap)
        const context = libReport.createContext({ dir: 'coverage', coverageMap: sourceCoverage })
        reports.create('html').execute(context)
        reports.create('text').execute(context)
        console.log('Coverage report written to coverage/index.html')
      })
    },
  },
})
