describe("Log Out as Admin", () => {
    beforeEach(() => {
        cy.viewport(1988, 1305);
        cy.intercept('GET', 'https://localhost:44310/api/services/app/Chat/GetUserChatFriendsWithSettings').as('getChatSettings');
        cy.intercept('GET', 'https://localhost:44310/api/services/app/Profile/GetFriendProfilePicture?UserId=1').as('getFriendProfilePicture');
        cy.visit("http://localhost:4200/account/login");
        cy.get("div:nth-of-type(1) > input").click();
        cy.get("div:nth-of-type(1) > input").type("jim");
        cy.get("div:nth-of-type(2) > input").type("123qwe");
        cy.get("button").click();
        cy.wait('@getChatSettings', { timeout: 30000 });
        cy.location("href").should("eq", "http://localhost:4200/app/admin/hostDashboard");
    });

  it("tests Log Out as Admin", () => {
    cy.viewport(2005, 1305);
    cy.get("#kt_quick_user_toggle img").click();
    cy.get("user-menu div:nth-of-type(11) > a").click();
    cy.location("href").should("eq", "http://localhost:4200/");
    cy.get("div:nth-of-type(1) > input").click();
  });
});
//# recorderSourceMap=BCBDBEBFCHAHAHB
