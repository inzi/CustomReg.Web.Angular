describe("review-attendee-registration", () => {
  it("tests review-attendee-registration", () => {
    cy.viewport(2543, 697);
    cy.visit("http://localhost:4200/app/main/events");
    cy.get("tr:nth-of-type(3) a").click();
    cy.location("href").should("eq", "http://localhost:4200/app/main/event/142/dashboard");
    cy.get("tr:nth-of-type(3) div.col-1").click();
    cy.get("tr:nth-of-type(3) div.col-1").click();
    cy.get("div.show > div > div > div:nth-of-type(2) span.menu-title").click();
    cy.get("tr:nth-of-type(2) > td:nth-of-type(1)").click();
  });
});
//# recorderSourceMap=BCBDBEBFBGBHBIBJAJAJA
