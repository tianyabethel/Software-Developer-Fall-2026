jest.mock("../db", () => ({
  query: jest.fn(),
}));

const request = require("supertest");
const pool = require("../db");
const app = require("../server");

describe("GET /api/properties", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    pool.query
      .mockResolvedValueOnce([[{ total: 2 }]])
      .mockResolvedValueOnce([[
        { L_ListingID: "ABC123" },
        { L_ListingID: "XYZ789" },
      ]]);
  });

  test("returns properties successfully", async () => {
    const response = await request(app).get("/api/properties");

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(2);
    expect(response.body.results).toHaveLength(2);
    expect(response.body.limit).toBe(20);
    expect(response.body.offset).toBe(0);
  });

  test("supports pagination", async () => {
    const response = await request(app).get(
      "/api/properties?limit=5&offset=10"
    );

    expect(response.status).toBe(200);
    expect(response.body.limit).toBe(5);
    expect(response.body.offset).toBe(10);
    expect(pool.query.mock.calls[1][1]).toEqual([5, 10]);
  });

  test.each([
    ["city", "Irvine", "LOWER(TRIM(L_City))"],
    ["zipcode", "92618", "L_Zip"],
    ["minPrice", "300000", "L_SystemPrice >="],
    ["maxPrice", "800000", "L_SystemPrice <="],
    ["beds", "3", "L_Keyword2 >="],
    ["baths", "2", "LM_Dec_3 >="],
  ])("applies the %s filter", async (filter, value, expectedSql) => {
    const response = await request(app).get(
      `/api/properties?${filter}=${value}`
    );

    expect(response.status).toBe(200);
    expect(pool.query.mock.calls[0][0]).toContain(expectedSql);
  });

  test.each([
    "limit=0",
    "limit=101",
    "limit=abc",
    "offset=-1",
    "offset=1.5",
    "minPrice=abc",
    "maxPrice=abc",
    "beds=abc",
    "baths=abc",
    "city=",
    "zipcode=",
    "sortBy=invalid",
    "sortOrder=INVALID",
  ])("rejects invalid query parameter %s", async (query) => {
    const response = await request(app).get(`/api/properties?${query}`);
    expect(response.status).toBe(400);
  });

  test("returns 500 when the database query fails", async () => {
    pool.query.mockReset().mockRejectedValueOnce(
      new Error("Database error")
    );

    const response = await request(app).get("/api/properties");

    expect(response.status).toBe(500);
    expect(response.body.error).toBe("Failed to retrieve properties");
  });
});

describe("GET /api/properties/:id", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns a property by listing ID", async () => {
    const property = {
      L_ListingID: "ABC123",
      L_SystemPrice: 500000,
    };

    pool.query.mockResolvedValueOnce([[property]]);

    const response = await request(app).get("/api/properties/ABC123");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(property);
  });

  test("returns 404 when property does not exist", async () => {
    pool.query.mockResolvedValueOnce([[]]);

    const response = await request(app).get("/api/properties/MISSING");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Property not found");
  });

  test("rejects an invalid listing ID", async () => {
    const response = await request(app).get(
      "/api/properties/invalid%21id"
    );

    expect(response.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("returns 500 when the database query fails", async () => {
    pool.query.mockRejectedValueOnce(new Error("Database error"));

    const response = await request(app).get("/api/properties/ABC123");

    expect(response.status).toBe(500);
  });
});

describe("GET /api/properties/:id/openhouses", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns open houses for an existing property", async () => {
    const openhouses = [
      { L_ListingID: "ABC123", OpenHouseDate: "2026-12-20" },
    ];

    pool.query
      .mockResolvedValueOnce([[{ L_ListingID: "ABC123" }]])
      .mockResolvedValueOnce([openhouses]);

    const response = await request(app).get(
      "/api/properties/ABC123/openhouses"
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual(openhouses);
  });

  test("returns an empty array when no open houses exist", async () => {
    pool.query
      .mockResolvedValueOnce([[{ L_ListingID: "ABC123" }]])
      .mockResolvedValueOnce([[]]);

    const response = await request(app).get(
      "/api/properties/ABC123/openhouses"
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  test("returns 404 when the property does not exist", async () => {
    pool.query.mockResolvedValueOnce([[]]);

    const response = await request(app).get(
      "/api/properties/MISSING/openhouses"
    );

    expect(response.status).toBe(404);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test("rejects an invalid listing ID", async () => {
    const response = await request(app).get(
      "/api/properties/invalid%21id/openhouses"
    );

    expect(response.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("returns 500 when the database query fails", async () => {
    pool.query.mockRejectedValueOnce(new Error("Database error"));

    const response = await request(app).get(
      "/api/properties/ABC123/openhouses"
    );

    expect(response.status).toBe(500);
  });
});
