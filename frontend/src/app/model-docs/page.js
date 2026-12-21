import Card from "@/components/Card";

export const metadata = { title: "Model documentation | SkyFare AI" };

// SSG: public, rarely changing text -> static page
export default function Docs() {
  const steps = [
    ["Gather", "Kaggle flight dataset, every row validated with Pydantic; invalid rows rejected."],
    ["Clean", "Missing values handled, duplicates removed, outliers removed with the IQR rule, text normalised."],
    ["Features", "One-Hot Encoding, Ordinal Encoding (stops) and Standard Scaling, fitted on the training set only."],
    ["Model", "HistGradientBoostingRegressor (gradient boosting), loaded once when the API starts."],
    ["Evaluate", "R², MAE and RMSE on a held-out 20% test set, stored in MongoDB with the model version."],
  ];
  const metrics = [
    ["R²", "Share of price variation the model explains. Closer to 1 is better."],
    ["MAE", "Average absolute error in rupees."],
    ["RMSE", "Like MAE but punishes big mistakes more."],
  ];

  return (
    <>
      <h1>Model documentation</h1>
      <p className="page-sub">How the model is built and how its accuracy is measured.</p>
      <Card title="The ML pipeline">
        <ul className="doc-list">
          {steps.map(([name, text], i) => (
            <li key={name}><strong>{i + 1}. {name}:</strong> {text}</li>
          ))}
        </ul>
      </Card>
      <Card title="What the metrics mean">
        <ul className="doc-list">
          {metrics.map(([name, text]) => (
            <li key={name}><strong>{name}:</strong> {text}</li>
          ))}
        </ul>
        <p className="muted">Log in and open the Metrics page to see the live numbers and charts.</p>
      </Card>
    </>
  );
}
