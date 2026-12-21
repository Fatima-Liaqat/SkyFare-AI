import json
import logging
from datetime import datetime, timezone

from app.core.config import MODEL_DIR, PROCESSED_DIR
from app.pipeline.clean import clean
from app.pipeline.evaluate import evaluate
from app.pipeline.features import build_features
from app.pipeline.gather import gather
from app.pipeline.model import train_model

log = logging.getLogger("pipeline")


def route_stats(df, top=10):
    g = df.groupby(["source_city", "destination_city"])["price"].agg(["count", "mean", "min", "max"])
    g = g.sort_values("count", ascending=False).head(top)
    return [
        {"route": f"{s.title()} → {d.title()}", "flights": int(r["count"]),
         "avg": float(r["mean"]), "min": float(r["min"]), "max": float(r["max"])}
        for (s, d), r in g.iterrows()
    ]


def run():
    version = f"v{datetime.now():%Y%m%d-%H%M%S}"
    raw = gather()                                        
    df = clean(raw)                                       
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    df.to_csv(PROCESSED_DIR / "flights_cleaned.csv", index=False)
    X_train, X_test, y_train, y_test = build_features(df) 
    model = train_model(X_train, y_train)                 
    doc = evaluate(model, X_test, y_test, version, len(y_train), {"route_stats": route_stats(df)}) 

    meta = {"version": version, "trained_at": datetime.now(timezone.utc).isoformat(), **doc["metrics"]}
    (MODEL_DIR / "meta.json").write_text(json.dumps(meta, indent=2))
    log.info("Pipeline finished. Model version %s", version)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    run()
