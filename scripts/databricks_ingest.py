"""Example Databricks CSV-to-Delta merge; user supplies licensed cleaned CSV in DBFS/Volume.
Run in a Databricks PySpark notebook, not in the local demo environment.
Expected CSV: instrument_id,trade_date,open,high,low,close,volume,adjusted_close
IMPORTANT: source must be corporate-action adjusted and point-in-time validated.
"""
from pyspark.sql import functions as F
from delta.tables import DeltaTable

source_path = dbutils.widgets.get("source_csv")
df = (spark.read.option("header", True).option("inferSchema", True).csv(source_path)
      .withColumn("trade_date", F.to_date("trade_date"))
      .withColumn("is_complete", F.lit(True))
      .withColumn("source", F.lit("licensed_csv"))
      .withColumn("available_at", F.current_timestamp())
      .withColumn("updated_at", F.current_timestamp())
      .withColumn("adj_factor", F.col("adjusted_close") / F.col("close")))
assert df.groupBy("instrument_id", "trade_date").count().filter("count > 1").count() == 0
assert df.filter("close <= 0 OR open <= 0 OR high <= 0 OR low <= 0 OR volume < 0").count() == 0
source = df.select("instrument_id", "trade_date", "open", "high", "low", "close", "volume", "adj_factor", "adjusted_close", "is_complete", "source", "available_at", "updated_at")
target = DeltaTable.forName(spark, "arphaxtrade.silver.equity_daily")
(target.alias("t").merge(source.alias("s"), "t.instrument_id = s.instrument_id AND t.trade_date = s.trade_date")
 .whenMatchedUpdateAll().whenNotMatchedInsertAll().execute())
