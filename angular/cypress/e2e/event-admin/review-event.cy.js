describe("Review Event", () => {
  it("tests Review Event", () => {
    cy.viewport(1988, 1305);
    cy.visit("http://localhost:4200/app/main/events");
    cy.get("tr:nth-of-type(2) a").click();
    cy.location("href").should("eq", "http://localhost:4200/app/main/event/142/dashboard");
  });
});
//# recorderSourceMap=BCBDBEBFA
