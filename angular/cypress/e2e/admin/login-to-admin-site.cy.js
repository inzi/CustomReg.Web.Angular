describe("Login to Admin Site", () => {
    beforeEach(() => {
        cy.intercept('GET', 'https://localhost:44310/api/services/app/Chat/GetUserChatFriendsWithSettings').as('getChatSettings');
    });


    it("tests Login to Admin Site", () => {
        cy.viewport(2005, 1305);
        cy.visit("http://localhost:4200/account/login");
        cy.get("div:nth-of-type(1) > input").click();
        cy.get("div:nth-of-type(1) > input").type("jim");
        cy.get("div:nth-of-type(2) > input").type("123qwe");
        cy.get("button").click();
        cy.wait('@getChatSettings', { timeout: 30000 });
        cy.location("href").should("eq", "http://localhost:4200/app/admin/hostDashboard");
        cy.get("#kt_quick_user_toggle img").click();
        cy.get("body").contains("jlavin@jimlavin.net");
    });
});
//# recorderSourceMap=BCBDBEBFBGAGAGBHCJBKBLALA
