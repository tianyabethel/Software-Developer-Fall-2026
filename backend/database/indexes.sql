-- Week 9: Database query optimization

-- Property sorting by market date
CREATE INDEX idx_property_on_market_date
ON rets_property (OnMarketDate);

-- Property sorting by lot size
CREATE INDEX idx_property_lot_size
ON rets_property (LotSizeSquareFeet);

-- Open-house filtering and sorting
CREATE INDEX idx_openhouse_listing_date_time
ON rets_openhouse (L_ListingID, OpenHouseDate, OH_StartTime);
