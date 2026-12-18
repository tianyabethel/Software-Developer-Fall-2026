# Week 9: Database Query Optimization

## Objective
Improve property sorting and open-house retrieval using database indexes.

## Indexes Created

| Index | Table | Columns |
|---|---|---|
| idx_property_on_market_date | rets_property | OnMarketDate |
| idx_property_lot_size | rets_property | LotSizeSquareFeet |
| idx_openhouse_listing_date_time | rets_openhouse | L_ListingID, OpenHouseDate, OH_StartTime |

## EXPLAIN Findings

### Property sorting by market date
Before: Full table scan with filesort.
After: Uses idx_property_on_market_date without filesort.

### Property sorting by lot size
Before: Full table scan with filesort.
After: Uses idx_property_lot_size without filesort.

### Open-house retrieval
Before: Uses idx_L_ListingID with filesort.
After: Uses idx_openhouse_listing_date_time without filesort.

## Conclusion
The EXPLAIN plans confirm that MySQL selects the new indexes
for the three target queries and avoids filesorting.

These are query-plan improvements, not measured response-time
benchmarks.

## Reproducibility
The index definitions are in backend/database/indexes.sql.
This is a one-time index-creation script. Do not rerun it
against a database where these indexes already exist.
