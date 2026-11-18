// Custom Cypress commands.
//
// A custom command bundles a repeated sequence of steps into one reusable
// step. Tests call it like any built-in command: cy.login(email, password).
//
// Docs: https://docs.cypress.io/api/cypress-api/custom-commands

// Fills in the login form and submits it.
// An empty string leaves that field blank (cy.type('') is not allowed).
Cypress.Commands.add('login', (email, password) => {
  if (email) cy.get('[data-cy="email-input"]').type(email)
  if (password) cy.get('[data-cy="password-input"]').type(password)
  cy.get('[data-cy="login-button"]').click()
})
