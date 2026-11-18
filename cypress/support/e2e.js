// Loaded automatically before every E2E spec file.
// Put global configuration and shared setup here.
import './commands'

// Code coverage (only active during `npm run test:coverage`).
// The instrumented app counts executed lines in window.__coverage__. We keep a
// reference to each page's counters and send them to Node after every test.
const coverageObjects = []

Cypress.on('window:load', (win) => {
  if (win.__coverage__ && !coverageObjects.includes(win.__coverage__)) {
    coverageObjects.push(win.__coverage__)
  }
})

afterEach(() => {
  const collected = coverageObjects.splice(0)
  if (collected.length) cy.task('coverage', collected, { log: false })
})
