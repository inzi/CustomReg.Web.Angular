// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

// Alternatively you can use CommonJS syntax:
// require('./commands')
beforeEach(() => {
    // set screen viewport
    cy.viewport(1988, 1305);
    // log in as admin user
    cy.visit("http://localhost:4200/account/login");
    cy.get("div:nth-of-type(1) > input").click();
    cy.get("div:nth-of-type(1) > input").type("jim");
    cy.get("div:nth-of-type(2) > input").type("123qwe");
    cy.get("button").click();
    cy.location("href").should("eq", "http://localhost:4200/app/admin/hostDashboard");
    // impersonate client admin
    cy.get("#\\#kt_app_sidebar_menu > div:nth-of-type(2) span.menu-title").click();
    cy.get("tr:nth-of-type(3) button").click();
    cy.get("li:nth-of-type(1) > a").click();
    cy.get("commonlookupmodal tr:nth-of-type(2) i").click();
    cy.location("href").should("eq", "http://localhost:4200/app/main/events");
    cy.get("#kt_quick_user_toggle img").click();
    cy.get("body").contains("customregtim@gmail.com");
});

afterEach(() => {
    // return to admin account
    cy.get("#kt_quick_user_toggle img").click();
    cy.get("#UserProfileBackToMyAccountButton > a").click();
    cy.location("href").should("eq", "http://localhost:4200/app/admin/hostDashboard");
    cy.get("#kt_quick_user_toggle img").click();
    cy.get("body").contains("jlavin@jimlavin.net");
    // log out of system
    cy.get("#kt_quick_user_toggle img").click();
    cy.get("user-menu div:nth-of-type(11) > a").click({force: true});
    cy.location("href").should("eq", "http://localhost:4200/");
    cy.get("div:nth-of-type(1) > input").click();
});
