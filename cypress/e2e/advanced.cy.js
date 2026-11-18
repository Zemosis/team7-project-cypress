// Person 4: Syed Talha Shahab and Tur-Erdene Bekhtur
// Advanced testing: negative tests, parameterized tests from a fixture,
// a custom command, controlling time, and edge cases.

import invalidLogins from "../fixtures/invalid-logins.json";

const EMAIL = '[data-cy="email-input"]';
const PASSWORD = '[data-cy="password-input"]';
const TOGGLE = '[data-cy="toggle-password"]';
const SUBMIT = '[data-cy="login-button"]';
const LOADING = '[data-cy="loading-message"]';
const SUCCESS = '[data-cy="success-message"]';
const ERROR = '[data-cy="error-message"]';

describe("Advanced login tests", () => {
  // Setup: every test starts on a fresh copy of the page.
  beforeEach(() => {
    cy.visit("/");
  });

  // Negative testing: every row in cypress/fixtures/invalid-logins.json
  // becomes its own test, so each bad input passes or fails on its own line.
  // cy.login() is our custom command from cypress/support/commands.js.
  context("Negative testing: invalid logins are rejected", () => {
    invalidLogins.forEach(({ name, email, password, error }) => {
      it(`rejects ${name}`, () => {
        cy.login(email, password);

        cy.get(ERROR).should("have.text", error);
        cy.get(SUCCESS).should("not.exist");
      });
    });
  });

  // Fixture data loaded while the test runs, with cy.fixture().
  it("logs in with every demo account from the users fixture", () => {
    cy.fixture("users").then((users) => {
      users.forEach(({ email, password, name }) => {
        cy.visit("/");
        cy.login(email, password);
        cy.get(SUCCESS).should("have.text", `Welcome back, ${name}!`);
      });
    });
  });

  // Controlling time with cy.clock() and cy.tick().
  it("keeps the form locked until the 600 ms authentication finishes", () => {
    // Take control of the browser's clock to simulate time passing.
    cy.clock();

    // Enter a valid email address and password, then click the login button.
    cy.login("student@gmu.edu", "cypress123");

    // Verify that the loading message appears during authentication.
    cy.get(LOADING).should("be.visible");

    // Verify that the login button is disabled while authentication is running.
    // This prevents the user from submitting the form multiple times.
    cy.get(SUBMIT).should("be.disabled");

    // Advance the simulated clock by 599 milliseconds.
    // Authentication should not be complete because the delay is 600 ms.
    cy.tick(599);

    // Verify that the success message has not appeared yet.
    cy.get(SUCCESS).should("not.exist");

    // Advance the clock by 1 more millisecond.
    // Total simulated time = 600 ms, completing authentication.
    cy.tick(1);

    // Verify that authentication succeeded.
    // The application should display "Welcome back, Student!".
    cy.get(SUCCESS).should("contain.text", "Welcome back, Student!");

    // Verify that the login button is enabled again after authentication.
    cy.get(SUBMIT).should("be.enabled");
  });

  // Edge cases: unusual input the app should still handle.
  context("Edge cases", () => {
    it("accepts an email in upper case", () => {
      cy.login("STUDENT@GMU.EDU", "cypress123");
      cy.get(SUCCESS).should("have.text", "Welcome back, Student!");
    });

    it("rejects a very long email without crashing", () => {
      const longEmail = `${"a".repeat(250)}@gmu.edu`;

      // delay: 0 types instantly, so a long string does not slow the test down.
      cy.get(EMAIL).type(longEmail, { delay: 0 });
      cy.get(PASSWORD).type("cypress123");
      cy.get(SUBMIT).click();

      cy.get(ERROR).should("have.text", "Invalid email or password.");
    });

    it("shows and hides the password", () => {
      cy.get(PASSWORD)
        .type("cypress123")
        .should("have.attr", "type", "password");

      cy.get(TOGGLE).should("have.text", "Show").click();
      cy.get(PASSWORD).should("have.attr", "type", "text");

      cy.get(TOGGLE).should("have.text", "Hide").click();
      cy.get(PASSWORD).should("have.attr", "type", "password");
    });

    it("works on a phone-sized screen", () => {
      cy.viewport("iphone-x");

      cy.login("student@gmu.edu", "cypress123");
      cy.get(SUCCESS).should("be.visible");
    });
  });
});
