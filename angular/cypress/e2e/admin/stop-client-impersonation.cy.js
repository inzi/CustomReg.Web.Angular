describe("Stop Client Impersonation", () => {
    beforeEach(() => {
        cy.viewport(1988, 1305);
        cy.intercept('GET', 'https://localhost:44310/api/services/app/Chat/GetUserChatFriendsWithSettings').as('getChatSettings');
        cy.intercept('GET', 'https://localhost:44310/api/services/app/Profile/GetFriendProfilePicture?UserId=1').as('getFriendProfilePicture');
        cy.intercept('GET', 'https://localhost:44310/api/services/app/UserLink/GetLinkedUsers?MaxResultCount=10&SkipCount=0&Sorting=').as('getLinkedUsers');
        cy.intercept('GET', 'https://localhost:44310/AbpUserConfiguration/GetAll?d=1709049905972').as('getTranslations');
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

    it("tests Stop Client Impersonation", () => {
        cy.viewport(1988, 1305);
        cy.get("#kt_quick_user_toggle img").click();
        cy.get("#UserProfileBackToMyAccountButton > a").click();
        cy.wait('@getLinkedUsers', { timeout: 30000 });
        cy.location("href").should("eq", "http://localhost:4200/app/admin/hostDashboard");
        cy.get("#kt_quick_user_toggle img").click();
        cy.get("body").contains("jlavin@jimlavin.net");
    });
});
//# recorderSourceMap=BCBDBEBFCHBIAIC
