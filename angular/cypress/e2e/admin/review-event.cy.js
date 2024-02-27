describe("Review Event", () => {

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
        cy.get("#\\#kt_app_sidebar_menu > div:nth-of-type(2) span.menu-title").click();
        cy.get("tr:nth-of-type(3) button").click();
        cy.get("li:nth-of-type(1) > a").click();
        cy.get("commonlookupmodal tr:nth-of-type(2) i").click();
        cy.wait('@getFriendProfilePicture', { timeout: 30000 });
        cy.location("href").should("eq", "http://localhost:4200/app/main/events");
    });

    it("tests Review Event", () => {
        cy.viewport(1988, 1305);
        cy.get("tr:nth-of-type(2) a").click();
        cy.location("href").should("eq", "http://localhost:4200/app/main/event/142/dashboard");
    });
});
//# recorderSourceMap=BCBDBEBFA
