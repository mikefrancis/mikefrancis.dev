describe("Pages", () => {
  it("homepage", () => {
    cy.visit("http://localhost:4321");
    cy.contains("Technical Leader");
  });

  it("blog archive", () => {
    cy.visit("http://localhost:4321/blog");
    cy.contains("Blog archive");
  });

  describe("Post stars", () => {
    const slug = "getting-started-with-laravel-otto";
    const url = `/blog/${slug}.json`;

    it("loads and refreshes the count after submitting", () => {
      let stars = 0;
      cy.intercept("GET", url, (req) => {
        req.reply({ body: { stars }, delay: 500 });
      }).as("getStars");
      cy.intercept("POST", url, (req) => {
        stars++;
        req.reply({ body: { stars } });
      }).as("postStar");

      cy.visit(`http://localhost:4321/blog/${slug}`);
      cy.get('[aria-label="Loading"]').should("be.visible");
      cy.wait("@getStars");
      cy.get("form button").should("contain", "0").click();
      cy.wait("@postStar");
      cy.wait("@getStars");
      cy.get("form button").should("contain", "1");
    });

    it("shows an error when the count cannot be fetched", () => {
      cy.intercept("GET", url, { statusCode: 500, body: "Error" }).as("getStars");
      cy.visit(`http://localhost:4321/blog/${slug}`);
      cy.wait("@getStars");
      cy.get('[aria-label="Error loading stars"]').should("be.visible");
      cy.get("form button").should("not.exist");
    });
  });

  it("blog post", () => {
    cy.on("uncaught:exception", () => false);

    cy.visit("http://localhost:4321/blog/technical-leadership");
    cy.contains("Technical Leadership");
  });

  it("CV", () => {
    cy.visit("http://localhost:4321/cv");
    cy.contains("Professional Employment");
  });
});
