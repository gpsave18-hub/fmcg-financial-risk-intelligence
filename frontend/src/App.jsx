
import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BrainCircuit,
  Boxes,
  ChartNoAxesCombined,
  CheckCircle2,
  CircleHelp,
  Gauge,
  GitCompareArrows,
  RefreshCw,
  Truck,
  Target,
  TrendingUp,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://fmcg-financial-risk-intelligence.onrender.com"
).replace(/\/$/, "");

const NAVIGATION = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "simulator", label: "Risk Simulator", icon: Activity },
  { id: "comparison", label: "Model Comparison", icon: GitCompareArrows },
  { id: "insights", label: "Model Insights", icon: BrainCircuit },
  { id: "transactions", label: "Transactions", icon: Truck },
];

const MODEL_NAMES = [
  "Logistic Regression",
  "Decision Tree",
  "Random Forest",
  "Conventional XGBoost",
  "Proposed Cost-Sensitive XGBoost",
];

function Metric({ label, value, detail, icon: Icon, tone = "blue" }) {
  return (
    <div className="metric card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-detail">{detail}</div>
    </div>
  );
}

function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="page-heading">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
    </div>
  );
}

function formatPercent(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }

  return `${(Number(value) * 100).toFixed(2)}%`;
}

function formatNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }

  return Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function normalizeModel(model) {
  return {
    ...model,
    algorithm:
      model.algorithm ||
      model.name ||
      "Unnamed algorithm",
  };
}

export default function App() {
  // ----------------------------------------------------
  // PAGE NAVIGATION
  // ----------------------------------------------------

  const [activePage, setActivePage] = useState("overview");

  // ----------------------------------------------------
  // BACKEND STATUS
  // ----------------------------------------------------

  const [apiStatus, setApiStatus] = useState("Not checked");
  const [apiChecking, setApiChecking] = useState(false);

  // ----------------------------------------------------
  // RISK SIMULATOR
  // ----------------------------------------------------

  const [delay, setDelay] = useState(3);
  const [quantity, setQuantity] = useState(5);
  const [shipping, setShipping] = useState("Standard Class");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  // ----------------------------------------------------
  // MODEL COMPARISON
  // ----------------------------------------------------

  const [comparison, setComparison] = useState([]);
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [comparisonError, setComparisonError] = useState("");
  const [comparisonLoaded, setComparisonLoaded] = useState(false);

  // ----------------------------------------------------
  // PAGE DETAILS
  // ----------------------------------------------------

  const pageDetails = {
    overview: {
      eyebrow: "SUPPLY CHAIN / FINANCIAL PROTECTION",
      title: "Financial Risk Intelligence",
      description:
        "Predict operational risk before it becomes a financial surprise.",
    },

    simulator: {
      eyebrow: "WHAT-IF ANALYSIS",
      title: "Risk Simulator",
      description:
        "Evaluate a transaction scenario using the trained prediction model.",
    },

    comparison: {
      eyebrow: "ALGORITHM EVALUATION",
      title: "Model Comparison",
      description:
        "Compare the five machine learning algorithms using actual evaluation results.",
    },

    insights: {
      eyebrow: "RESEARCH PIPELINE",
      title: "Model Insights",
      description:
        "Explore the methodology used in the financial risk prediction framework.",
    },

    transactions: {
      eyebrow: "TRANSACTION MONITORING",
      title: "Transactions",
      description:
        "Transaction-level monitoring and prediction workflow.",
    },
  };

  // ----------------------------------------------------
  // LOAD MODEL COMPARISON RESULTS
  // ----------------------------------------------------

  async function loadComparison() {
    setComparisonLoading(true);
    setComparisonError("");

    try {
      const response = await fetch(`${API_URL}/model-comparison`);

      if (!response.ok) {
        let message = "Unable to load model comparison results.";

        try {
          const errorData = await response.json();
          message = errorData.detail || message;
        } catch {
          // Use default error message.
        }

        throw new Error(message);
      }

      const data = await response.json();

      if (!Array.isArray(data.models)) {
        throw new Error(
          "Invalid API response: expected a models array."
        );
      }

      const models = data.models.map(normalizeModel);

      setComparison(models);
      setComparisonLoaded(true);
    } catch (error) {
      setComparisonError(error.message);
      setComparison([]);
      setComparisonLoaded(false);
    } finally {
      setComparisonLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "comparison" && !comparisonLoaded) {
      loadComparison();
    }
  }, [activePage, comparisonLoaded]);

  // ----------------------------------------------------
  // CHECK BACKEND
  // ----------------------------------------------------

  async function checkApi() {
    setApiChecking(true);

    try {
      const response = await fetch(`${API_URL}/health`);

      if (!response.ok) {
        throw new Error("Health check failed");
      }

      const data = await response.json();

      setApiStatus(
        data.model_loaded
          ? "Connected · Model loaded"
          : "Connected · Model status unavailable"
      );
    } catch {
      setApiStatus("Backend unavailable");
    } finally {
      setApiChecking(false);
    }
  }

  // ----------------------------------------------------
  // PREDICTION
  // ----------------------------------------------------

  async function predict() {
    setLoading(true);
    setPredictionError("");
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          days_for_shipment_scheduled: Number(delay),
          order_item_quantity: Number(quantity),
          shipping_mode: shipping,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Prediction request failed."
        );
      }

      setResult(data);
    } catch (error) {
      setPredictionError(error.message);
    } finally {
      setLoading(false);
    }
  }

  // ----------------------------------------------------
  // COMPARISON HELPERS
  // ----------------------------------------------------

  // V2 training ranks algorithms by validation PR-AUC.
  // Do not use test-set results to select the best model.

  const bestModel =
    comparison.length > 0
      ? comparison.reduce((best, current) => {
          const bestScore = Number(best.validation_pr_auc ?? -1);
          const currentScore = Number(current.validation_pr_auc ?? -1);

          return currentScore > bestScore ? current : best;
        })
      : null;

  // ----------------------------------------------------
  // OVERVIEW PAGE
  // ----------------------------------------------------

  function renderOverview() {
    return (
      <>
        <section className="metrics-grid">
          <Metric
            label="Benchmark transactions"
            value="180,519"
            detail="DataCo benchmark dataset"
            icon={Boxes}
          />

          <Metric
            label="Prediction engine"
            value="XGBoost"
            detail="Cost-sensitive weighted loss"
            icon={BrainCircuit}
            tone="purple"
          />

          <Metric
            label="Evaluation models"
            value="05"
            detail="Comparative ML algorithms"
            icon={GitCompareArrows}
            tone="green"
          />

          <Metric
            label="Risk monitoring"
            value="Live demo"
            detail="API-based scenario prediction"
            icon={AlertTriangle}
            tone="orange"
          />
        </section>

        <section className="card overview-hero">
          <div className="eyebrow">PROJECT OVERVIEW</div>

          <h2>
            Predicting Operational Cost Variances and Margin Compression
          </h2>

          <p>
            A machine learning framework for identifying transactions
            with negative profit ratios using operational and
            supply-chain features.
          </p>

          <div className="overview-actions">
            <button
              className="primary-btn"
              onClick={() => setActivePage("simulator")}
            >
              Open Risk Simulator
              <ArrowUpRight size={17} />
            </button>

            <button
              className="secondary-btn"
              onClick={() => setActivePage("comparison")}
            >
              Compare Algorithms
            </button>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="card research-card">
            <div className="eyebrow">RESEARCH OBJECTIVE</div>
            <h2>Financial risk prediction</h2>

            <div className="pipeline-item">
              <span>01</span>
              Identify negative-profit transactions
            </div>

            <div className="pipeline-item">
              <span>02</span>
              Control false-negative classification cost
            </div>

            <div className="pipeline-item">
              <span>03</span>
              Optimize the decision threshold
            </div>

            <div className="pipeline-item">
              <span>04</span>
              Compare conventional and proposed models
            </div>
          </div>

          <div className="card research-card">
            <div className="eyebrow">QUICK ACCESS</div>
            <h2>Project modules</h2>

            {NAVIGATION.slice(1).map((item) => {
              const Icon = item.icon;

              return (
                <button
                  className="quick-link"
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                >
                  <Icon size={17} />
                  {item.label}
                  <ArrowUpRight size={15} />
                </button>
              );
            })}
          </div>
        </section>
      </>
    );
  }

  // ----------------------------------------------------
  // RISK SIMULATOR PAGE
  // ----------------------------------------------------

  function renderSimulator() {
    const probability = Number(result?.risk_probability);

    const validProbability = Number.isFinite(probability)
      ? Math.max(0, Math.min(1, probability))
      : null;

    const riskPercent =
      validProbability === null
        ? "—"
        : (validProbability * 100).toFixed(1);

    const riskClass =
      String(result?.risk_category || "")
        .toLowerCase()
        .replace(/\s+/g, "-") || "";

    return (
      <section className="content-grid">
        <div className="card simulator">
          <div className="section-heading">
            <div>
              <div className="eyebrow">WHAT-IF ANALYSIS</div>
              <h2>Transaction risk simulator</h2>
            </div>

            <span className="pill">Interactive</span>
          </div>

          <p className="muted">
            Adjust operational inputs and request a prediction from
            the trained backend model.
          </p>

          <div className="control">
            <div className="control-head">
              <label>Scheduled shipping days</label>
              <strong>{delay} days</strong>
            </div>

            <input
              type="range"
              min="0"
              max="15"
              value={delay}
              onChange={(event) =>
                setDelay(Number(event.target.value))
              }
            />

            <div className="range-labels">
              <span>0 days</span>
              <span>15 days</span>
            </div>
          </div>

          <div className="control">
            <div className="control-head">
              <label>Order item quantity</label>
              <strong>{quantity} units</strong>
            </div>

            <input
              type="range"
              min="1"
              max="50"
              value={quantity}
              onChange={(event) =>
                setQuantity(Number(event.target.value))
              }
            />

            <div className="range-labels">
              <span>1 unit</span>
              <span>50 units</span>
            </div>
          </div>

          <div className="control">
            <label>Shipping mode</label>

            <select
              value={shipping}
              onChange={(event) => setShipping(event.target.value)}
            >
              <option>Standard Class</option>
              <option>Second Class</option>
              <option>First Class</option>
              <option>Same Day</option>
            </select>
          </div>

          <button
            className="primary-btn"
            onClick={predict}
            disabled={loading}
          >
            {loading ? "Running model..." : "Predict financial risk"}
            <ArrowUpRight size={17} />
          </button>

          {predictionError && (
            <div className="error-box">
              <AlertTriangle size={17} />
              {predictionError}
            </div>
          )}

          <div className="hint">
            <CircleHelp size={15} />
            Unspecified model features use training-set reference
            defaults in this demonstration.
          </div>
        </div>

        <div className="card result-card">
          <div className="eyebrow">MODEL OUTPUT</div>
          <h2>Predicted transaction risk</h2>

          {!result ? (
            <div className="empty-state">
              <div className="empty-icon">
                <BrainCircuit size={30} />
              </div>

              <strong>Awaiting prediction</strong>

              <p>
                Adjust the transaction inputs and run the model
                to view its risk estimate.
              </p>
            </div>
          ) : (
            <>
              <div className={`risk-number ${riskClass}`}>
                {riskPercent}
                <small>%</small>
              </div>

              <div className={`risk-pill ${riskClass}`}>
                {result.risk_category || "Risk category unavailable"}
              </div>

              <div className="prob-track">
                <div
                  style={{
                    width:
                      validProbability === null
                        ? "0%"
                        : `${validProbability * 100}%`,
                  }}
                />
              </div>

              <div className="result-row">
                <span>Decision threshold</span>
                <strong>
                  {result.threshold == null
                    ? "—"
                    : formatPercent(result.threshold)}
                </strong>
              </div>

              <div className="result-row">
                <span>Predicted class</span>
                <strong>
                  {result.prediction === 1
                    ? "Negative-profit risk"
                    : result.prediction === 0
                    ? "No negative-profit risk"
                    : "—"}
                </strong>
              </div>

              <div className="action-box">
                <strong>Suggested action</strong>
                <p>
                  {result.recommended_action ||
                    "Review the transaction and its operational details."}
                </p>
              </div>

              {result.note && (
                <p className="fine-print">{result.note}</p>
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  // ----------------------------------------------------
  // MODEL COMPARISON PAGE
  // ----------------------------------------------------

  function renderComparison() {
    return (
      <section className="card comparison-page">
        <div className="comparison-heading">
          <div>
            <div className="eyebrow">ALGORITHM EVALUATION</div>
            <h2>Machine Learning Model Comparison</h2>

            <p className="muted">
              Comparative evaluation of the five algorithms
              using validation and held-out test metrics.
            </p>
          </div>

          <button
            className="secondary-btn refresh-comparison"
            onClick={loadComparison}
            disabled={comparisonLoading}
          >
            <RefreshCw
              size={15}
              className={comparisonLoading ? "spin" : ""}
            />
            Refresh results
          </button>
        </div>

        {comparisonLoading && (
          <div className="comparison-message">
            Loading model evaluation results...
          </div>
        )}

        {comparisonError && (
          <div className="error-box comparison-error">
            <AlertTriangle size={17} />
            <div>
              <strong>Unable to load comparison results</strong>
              <p>{comparisonError}</p>
              <p>
                Confirm that the backend comparison endpoint is
                available and that model_comparison.json exists.
              </p>
            </div>
          </div>
        )}

        {!comparisonLoading &&
          !comparisonError &&
          comparison.length > 0 && (
            <>
              {bestModel && (
                <div className="best-model-card">
                  <div className="best-model-label">
                    <CheckCircle2 size={18} />
                    TOP MODEL BY VALIDATION PR-AUC
                  </div>

                  <h3>{bestModel.algorithm}</h3>

                  <p>
                    Selected according to validation PR-AUC,
                    following the V2 training methodology.
                  </p>

                  <div className="best-model-metrics">
                    <div>
                      <span>Validation PR-AUC</span>
                      <strong>
                        {formatPercent(bestModel.validation_pr_auc)}
                      </strong>
                    </div>

                    <div>
                      <span>Test PR-AUC</span>
                      <strong>{formatPercent(bestModel.pr_auc)}</strong>
                    </div>

                    <div>
                      <span>Test F1-score</span>
                      <strong>{formatPercent(bestModel.f1_score)}</strong>
                    </div>

                    <div>
                      <span>Expected cost</span>
                      <strong>
                        {formatNumber(
                          bestModel.expected_misclassification_cost
                        )}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="comparison-section-title">
                <div>
                  <div className="eyebrow">TEST SET PERFORMANCE</div>
                  <h3>Experimental Performance Metrics</h3>
                </div>

                <span className="pill">
                  {comparison.length} algorithms
                </span>
              </div>

              <div className="comparison-table-wrap">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Algorithm</th>
                      <th>Accuracy</th>
                      <th>Precision</th>
                      <th>Recall</th>
                      <th>F1-score</th>
                      <th>ROC-AUC</th>
                      <th>PR-AUC</th>
                      <th>Threshold</th>
                      <th>FP</th>
                      <th>FN</th>
                      <th>Cost</th>
                    </tr>
                  </thead>

                  <tbody>
                    {comparison.map((model) => (
                      <tr
                        key={model.algorithm}
                        className={
                          model.proposed ? "proposed-row" : ""
                        }
                      >
                        <td className="algorithm-cell">
                          {model.algorithm}

                          {model.proposed && (
                            <span className="proposed-tag">
                              Proposed
                            </span>
                          )}
                        </td>

                        <td>{formatPercent(model.accuracy)}</td>
                        <td>{formatPercent(model.precision)}</td>
                        <td>{formatPercent(model.recall)}</td>
                        <td>{formatPercent(model.f1_score)}</td>
                        <td>{formatPercent(model.roc_auc)}</td>
                        <td>{formatPercent(model.pr_auc)}</td>
                        <td>{formatPercent(model.threshold)}</td>
                        <td>{formatNumber(model.false_positives)}</td>
                        <td>{formatNumber(model.false_negatives)}</td>
                        <td>
                          {formatNumber(
                            model.expected_misclassification_cost
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="comparison-section-title validation-title">
                <div>
                  <div className="eyebrow">VALIDATION PERFORMANCE</div>
                  <h3>Validation PR-AUC comparison</h3>
                </div>
              </div>

              <div className="validation-chart">
                {[...comparison]
                  .sort(
                    (a, b) =>
                      Number(b.validation_pr_auc ?? 0) -
                      Number(a.validation_pr_auc ?? 0)
                  )
                  .map((model) => {
                    const score = Number(model.validation_pr_auc ?? 0);
                    const width = Math.max(
                      0,
                      Math.min(100, score * 100)
                    );

                    return (
                      <div
                        className="validation-bar-row"
                        key={model.algorithm}
                      >
                        <div className="validation-bar-label">
                          <span>{model.algorithm}</span>
                          <strong>{formatPercent(score)}</strong>
                        </div>

                        <div className="validation-track">
                          <div
                            className={
                              model.proposed
                                ? "validation-fill proposed-fill"
                                : "validation-fill"
                            }
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="comparison-note">
                <strong>Evaluation methodology</strong>

                <p>
                  The V2 training pipeline uses a stratified
                  70/15/15 train-validation-test split. Thresholds
                  are selected using validation data. The ranking
                  shown above uses validation PR-AUC rather than
                  test-set performance.
                </p>

                <p>
                  Class 1 represents a negative Order Item Profit
                  Ratio. Expected misclassification cost uses the
                  configured false-negative and false-positive costs.
                </p>
              </div>
            </>
          )}

        {!comparisonLoading &&
          !comparisonError &&
          comparison.length === 0 && (
            <div className="empty-state comparison-empty">
              <div className="empty-icon">
                <GitCompareArrows size={28} />
              </div>

              <strong>No evaluation results found</strong>

              <p>
                Run the model training pipeline and check the
                generated model_comparison.json file.
              </p>

              <button
                className="primary-btn"
                onClick={loadComparison}
              >
                Retry loading results
              </button>
            </div>
          )}
      </section>
    );
  }

  // ----------------------------------------------------
  // MODEL INSIGHTS PAGE
  // ----------------------------------------------------

  function renderInsights() {
    const methodology = [
      {
        title: "Leakage-controlled feature preparation",
        description:
          "Remove target-derived, post-outcome and identifying columns before model training.",
      },
      {
        title: "Stratified dataset splitting",
        description:
          "Use training, validation and test partitions in a 70/15/15 ratio.",
      },
      {
        title: "Cost-sensitive learning",
        description:
          "Apply a weighted binary classification objective to emphasize negative-profit transactions.",
      },
      {
        title: "Threshold optimization",
        description:
          "Select classification thresholds using validation-set misclassification costs.",
      },
      {
        title: "Comparative evaluation",
        description:
          "Evaluate Logistic Regression, Decision Tree, Random Forest, conventional XGBoost and proposed Cost-Sensitive XGBoost.",
      },
    ];

    return (
      <section className="card page-card">
        <div className="eyebrow">RESEARCH METHODOLOGY</div>
        <h2>Model Development Pipeline</h2>

        <p className="muted">
          The framework focuses on detecting transactions with
          negative profit ratios while accounting for the cost
          of classification errors.
        </p>

        <div className="methodology-list">
          {methodology.map((item, index) => (
            <div className="methodology-card" key={item.title}>
              <div className="methodology-number">
                {String(index + 1).padStart(2, "0")}
              </div>

              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="action-box">
          <strong>Target definition</strong>
          <p>
            Class 1 = Order Item Profit Ratio less than zero.
            This represents negative-profit transaction risk.
          </p>
        </div>
      </section>
    );
  }

  // ----------------------------------------------------
  // TRANSACTIONS PAGE
  // ----------------------------------------------------

  function renderTransactions() {
    return (
      <section className="card page-card">
        <div className="eyebrow">TRANSACTION MONITORING</div>
        <h2>Transaction Monitoring</h2>

        <p className="muted">
          The current backend integration provides scenario
          prediction through the /predict endpoint. A transaction
          history endpoint has not yet been connected.
        </p>

        <div className="transaction-placeholder">
          <div className="empty-icon">
            <Truck size={28} />
          </div>

          <h3>Transaction records API required</h3>

          <p>
            Once a transaction-list endpoint is available,
            this page can display transaction IDs, predicted
            risk, probability and monitoring status.
          </p>

          <button
            className="primary-btn"
            onClick={() => setActivePage("simulator")}
          >
            Open Risk Simulator
            <ArrowUpRight size={17} />
          </button>
        </div>
      </section>
    );
  }

  // ----------------------------------------------------
  // PAGE ROUTER
  // ----------------------------------------------------

  function renderActivePage() {
    switch (activePage) {
      case "simulator":
        return renderSimulator();

      case "comparison":
        return renderComparison();

      case "insights":
        return renderInsights();

      case "transactions":
        return renderTransactions();

      case "overview":
      default:
        return renderOverview();
    }
  }

  const currentPage = pageDetails[activePage];

  // ----------------------------------------------------
  // MAIN LAYOUT
  // ----------------------------------------------------

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Boxes size={22} />
          </div>

          <div>
            <strong>
              FMCG<span> Intelligence</span>
            </strong>
            <small>SUPPLY CHAIN ANALYTICS</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav className="sidebar-navigation">
          {NAVIGATION.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`nav-item ${
                activePage === id ? "active" : ""
              }`}
              onClick={() => setActivePage(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>Research prototype</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">{currentPage.eyebrow}</div>
            <h1>{currentPage.title}</h1>
            <p>{currentPage.description}</p>
          </div>

          <button
            className="secondary-btn"
            onClick={checkApi}
            disabled={apiChecking}
          >
            <RefreshCw
              size={15}
              className={apiChecking ? "spin" : ""}
            />
            {apiChecking ? "Checking..." : "Check API"}
          </button>
        </header>

        <div className="api-strip">
          <span className="status-dot" />
          <span>Backend: {apiStatus}</span>
          <span className="api-url">{API_URL}</span>
        </div>

        {renderActivePage()}

        <footer>
          <span>
            FMCG Financial Risk Intelligence · Research prototype
          </span>

          <span>
            Negative-profit classification proxy · Not a verified loss estimate
          </span>
        </footer>
      </main>
    </div>
  );
}
