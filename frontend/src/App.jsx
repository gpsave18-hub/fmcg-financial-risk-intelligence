
// import { useEffect, useState } from "react";
// import {
//   Activity,
//   AlertTriangle,
//   ArrowUpRight,
//   BrainCircuit,
//   Boxes,
//   ChartNoAxesCombined,
//   CheckCircle2,
//   CircleHelp,
//   Gauge,
//   GitCompareArrows,
//   RefreshCw,
//   Truck,
//   Target,
//   TrendingUp,
// } from "lucide-react";

// const API_URL = (
//   import.meta.env.VITE_API_URL ||
//   "https://fmcg-financial-risk-intelligence.onrender.com"
// ).replace(/\/$/, "");

// const NAVIGATION = [
//   { id: "overview", label: "Overview", icon: Gauge },
//   { id: "simulator", label: "Risk Simulator", icon: Activity },
//   { id: "comparison", label: "Model Comparison", icon: GitCompareArrows },
//   { id: "insights", label: "Model Insights", icon: BrainCircuit },
//   { id: "transactions", label: "Transactions", icon: Truck },
// ];

// const MODEL_NAMES = [
//   "Logistic Regression",
//   "Decision Tree",
//   "Random Forest",
//   "Conventional XGBoost",
//   "Proposed Cost-Sensitive XGBoost",
// ];

// function Metric({ label, value, detail, icon: Icon, tone = "blue" }) {
//   return (
//     <div className="metric card">
//       <div className={`metric-icon ${tone}`}>
//         <Icon size={19} />
//       </div>
//       <div className="metric-label">{label}</div>
//       <div className="metric-value">{value}</div>
//       <div className="metric-detail">{detail}</div>
//     </div>
//   );
// }

// function PageHeading({ eyebrow, title, description }) {
//   return (
//     <div className="page-heading">
//       <div className="eyebrow">{eyebrow}</div>
//       <h2>{title}</h2>
//       <p className="muted">{description}</p>
//     </div>
//   );
// }

// function formatPercent(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return `${(Number(value) * 100).toFixed(2)}%`;
// }

// function formatNumber(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return Number(value).toLocaleString("en-IN", {
//     maximumFractionDigits: 2,
//   });
// }

// function normalizeModel(model) {
//   return {
//     ...model,
//     algorithm:
//       model.algorithm ||
//       model.name ||
//       "Unnamed algorithm",
//   };
// }

// export default function App() {
//   // ----------------------------------------------------
//   // PAGE NAVIGATION
//   // ----------------------------------------------------

//   const [activePage, setActivePage] = useState("overview");

//   // ----------------------------------------------------
//   // BACKEND STATUS
//   // ----------------------------------------------------

//   const [apiStatus, setApiStatus] = useState("Not checked");
//   const [apiChecking, setApiChecking] = useState(false);

//   // ----------------------------------------------------
//   // RISK SIMULATOR
//   // ----------------------------------------------------

//   const [delay, setDelay] = useState(3);
//   const [quantity, setQuantity] = useState(5);
//   const [shipping, setShipping] = useState("Standard Class");

//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [predictionError, setPredictionError] = useState("");

//   // ----------------------------------------------------
//   // MODEL COMPARISON
//   // ----------------------------------------------------

//   const [comparison, setComparison] = useState([]);
//   const [comparisonLoading, setComparisonLoading] = useState(false);
//   const [comparisonError, setComparisonError] = useState("");
//   const [comparisonLoaded, setComparisonLoaded] = useState(false);

//   // ----------------------------------------------------
//   // PAGE DETAILS
//   // ----------------------------------------------------

//   const pageDetails = {
//     overview: {
//       eyebrow: "SUPPLY CHAIN / FINANCIAL PROTECTION",
//       title: "Financial Risk Intelligence",
//       description:
//         "Predict operational risk before it becomes a financial surprise.",
//     },

//     simulator: {
//       eyebrow: "WHAT-IF ANALYSIS",
//       title: "Risk Simulator",
//       description:
//         "Evaluate a transaction scenario using the trained prediction model.",
//     },

//     comparison: {
//       eyebrow: "ALGORITHM EVALUATION",
//       title: "Model Comparison",
//       description:
//         "Compare the five machine learning algorithms using actual evaluation results.",
//     },

//     insights: {
//       eyebrow: "RESEARCH PIPELINE",
//       title: "Model Insights",
//       description:
//         "Explore the methodology used in the financial risk prediction framework.",
//     },

//     transactions: {
//       eyebrow: "TRANSACTION MONITORING",
//       title: "Transactions",
//       description:
//         "Transaction-level monitoring and prediction workflow.",
//     },
//   };

//   // ----------------------------------------------------
//   // LOAD MODEL COMPARISON RESULTS
//   // ----------------------------------------------------

//   async function loadComparison() {
//     setComparisonLoading(true);
//     setComparisonError("");

//     try {
//       const response = await fetch(`${API_URL}/model-comparison`);

//       if (!response.ok) {
//         let message = "Unable to load model comparison results.";

//         try {
//           const errorData = await response.json();
//           message = errorData.detail || message;
//         } catch {
//           // Use default error message.
//         }

//         throw new Error(message);
//       }

//       const data = await response.json();

//       if (!Array.isArray(data.models)) {
//         throw new Error(
//           "Invalid API response: expected a models array."
//         );
//       }

//       const models = data.models.map(normalizeModel);

//       setComparison(models);
//       setComparisonLoaded(true);
//     } catch (error) {
//       setComparisonError(error.message);
//       setComparison([]);
//       setComparisonLoaded(false);
//     } finally {
//       setComparisonLoading(false);
//     }
//   }

//   useEffect(() => {
//     if (activePage === "comparison" && !comparisonLoaded) {
//       loadComparison();
//     }
//   }, [activePage, comparisonLoaded]);

//   // ----------------------------------------------------
//   // CHECK BACKEND
//   // ----------------------------------------------------

//   async function checkApi() {
//     setApiChecking(true);

//     try {
//       const response = await fetch(`${API_URL}/health`);

//       if (!response.ok) {
//         throw new Error("Health check failed");
//       }

//       const data = await response.json();

//       setApiStatus(
//         data.model_loaded
//           ? "Connected · Model loaded"
//           : "Connected · Model status unavailable"
//       );
//     } catch {
//       setApiStatus("Backend unavailable");
//     } finally {
//       setApiChecking(false);
//     }
//   }

//   // ----------------------------------------------------
//   // PREDICTION
//   // ----------------------------------------------------

//   async function predict() {
//     setLoading(true);
//     setPredictionError("");
//     setResult(null);

//     try {
//       const response = await fetch(`${API_URL}/predict`, {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           days_for_shipment_scheduled: Number(delay),
//           order_item_quantity: Number(quantity),
//           shipping_mode: shipping,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           data.detail || "Prediction request failed."
//         );
//       }

//       setResult(data);
//     } catch (error) {
//       setPredictionError(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ----------------------------------------------------
//   // COMPARISON HELPERS
//   // ----------------------------------------------------

//   // V2 training ranks algorithms by validation PR-AUC.
//   // Do not use test-set results to select the best model.

//   const bestModel =
//     comparison.length > 0
//       ? comparison.reduce((best, current) => {
//           const bestScore = Number(best.validation_pr_auc ?? -1);
//           const currentScore = Number(current.validation_pr_auc ?? -1);

//           return currentScore > bestScore ? current : best;
//         })
//       : null;

//   // ----------------------------------------------------
//   // OVERVIEW PAGE
//   // ----------------------------------------------------

//   function renderOverview() {
//     return (
//       <>
//         <section className="metrics-grid">
//           <Metric
//             label="Benchmark transactions"
//             value="180,519"
//             detail="DataCo benchmark dataset"
//             icon={Boxes}
//           />

//           <Metric
//             label="Prediction engine"
//             value="XGBoost"
//             detail="Cost-sensitive weighted loss"
//             icon={BrainCircuit}
//             tone="purple"
//           />

//           <Metric
//             label="Evaluation models"
//             value="05"
//             detail="Comparative ML algorithms"
//             icon={GitCompareArrows}
//             tone="green"
//           />

//           <Metric
//             label="Risk monitoring"
//             value="Live demo"
//             detail="API-based scenario prediction"
//             icon={AlertTriangle}
//             tone="orange"
//           />
//         </section>

//         <section className="card overview-hero">
//           <div className="eyebrow">PROJECT OVERVIEW</div>

//           <h2>
//             Predicting Operational Cost Variances and Margin Compression
//           </h2>

//           <p>
//             A machine learning framework for identifying transactions
//             with negative profit ratios using operational and
//             supply-chain features.
//           </p>

//           <div className="overview-actions">
//             <button
//               className="primary-btn"
//               onClick={() => setActivePage("simulator")}
//             >
//               Open Risk Simulator
//               <ArrowUpRight size={17} />
//             </button>

//             <button
//               className="secondary-btn"
//               onClick={() => setActivePage("comparison")}
//             >
//               Compare Algorithms
//             </button>
//           </div>
//         </section>

//         <section className="bottom-grid">
//           <div className="card research-card">
//             <div className="eyebrow">RESEARCH OBJECTIVE</div>
//             <h2>Financial risk prediction</h2>

//             <div className="pipeline-item">
//               <span>01</span>
//               Identify negative-profit transactions
//             </div>

//             <div className="pipeline-item">
//               <span>02</span>
//               Control false-negative classification cost
//             </div>

//             <div className="pipeline-item">
//               <span>03</span>
//               Optimize the decision threshold
//             </div>

//             <div className="pipeline-item">
//               <span>04</span>
//               Compare conventional and proposed models
//             </div>
//           </div>

//           <div className="card research-card">
//             <div className="eyebrow">QUICK ACCESS</div>
//             <h2>Project modules</h2>

//             {NAVIGATION.slice(1).map((item) => {
//               const Icon = item.icon;

//               return (
//                 <button
//                   className="quick-link"
//                   key={item.id}
//                   onClick={() => setActivePage(item.id)}
//                 >
//                   <Icon size={17} />
//                   {item.label}
//                   <ArrowUpRight size={15} />
//                 </button>
//               );
//             })}
//           </div>
//         </section>
//       </>
//     );
//   }

//   // ----------------------------------------------------
//   // RISK SIMULATOR PAGE
//   // ----------------------------------------------------

//   function renderSimulator() {
//     const probability = Number(result?.risk_probability);

//     const validProbability = Number.isFinite(probability)
//       ? Math.max(0, Math.min(1, probability))
//       : null;

//     const riskPercent =
//       validProbability === null
//         ? "—"
//         : (validProbability * 100).toFixed(1);

//     const riskClass =
//       String(result?.risk_category || "")
//         .toLowerCase()
//         .replace(/\s+/g, "-") || "";

//     return (
//       <section className="content-grid">
//         <div className="card simulator">
//           <div className="section-heading">
//             <div>
//               <div className="eyebrow">WHAT-IF ANALYSIS</div>
//               <h2>Transaction risk simulator</h2>
//             </div>

//             <span className="pill">Interactive</span>
//           </div>

//           <p className="muted">
//             Adjust operational inputs and request a prediction from
//             the trained backend model.
//           </p>

//           <div className="control">
//             <div className="control-head">
//               <label>Scheduled shipping days</label>
//               <strong>{delay} days</strong>
//             </div>

//             <input
//               type="range"
//               min="0"
//               max="15"
//               value={delay}
//               onChange={(event) =>
//                 setDelay(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>0 days</span>
//               <span>15 days</span>
//             </div>
//           </div>

//           <div className="control">
//             <div className="control-head">
//               <label>Order item quantity</label>
//               <strong>{quantity} units</strong>
//             </div>

//             <input
//               type="range"
//               min="1"
//               max="50"
//               value={quantity}
//               onChange={(event) =>
//                 setQuantity(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>1 unit</span>
//               <span>50 units</span>
//             </div>
//           </div>

//           <div className="control">
//             <label>Shipping mode</label>

//             <select
//               value={shipping}
//               onChange={(event) => setShipping(event.target.value)}
//             >
//               <option>Standard Class</option>
//               <option>Second Class</option>
//               <option>First Class</option>
//               <option>Same Day</option>
//             </select>
//           </div>

//           <button
//             className="primary-btn"
//             onClick={predict}
//             disabled={loading}
//           >
//             {loading ? "Running model..." : "Predict financial risk"}
//             <ArrowUpRight size={17} />
//           </button>

//           {predictionError && (
//             <div className="error-box">
//               <AlertTriangle size={17} />
//               {predictionError}
//             </div>
//           )}

//           <div className="hint">
//             <CircleHelp size={15} />
//             Unspecified model features use training-set reference
//             defaults in this demonstration.
//           </div>
//         </div>

//         <div className="card result-card">
//           <div className="eyebrow">MODEL OUTPUT</div>
//           <h2>Predicted transaction risk</h2>

//           {!result ? (
//             <div className="empty-state">
//               <div className="empty-icon">
//                 <BrainCircuit size={30} />
//               </div>

//               <strong>Awaiting prediction</strong>

//               <p>
//                 Adjust the transaction inputs and run the model
//                 to view its risk estimate.
//               </p>
//             </div>
//           ) : (
//             <>
//               <div className={`risk-number ${riskClass}`}>
//                 {riskPercent}
//                 <small>%</small>
//               </div>

//               <div className={`risk-pill ${riskClass}`}>
//                 {result.risk_category || "Risk category unavailable"}
//               </div>

//               <div className="prob-track">
//                 <div
//                   style={{
//                     width:
//                       validProbability === null
//                         ? "0%"
//                         : `${validProbability * 100}%`,
//                   }}
//                 />
//               </div>

//               <div className="result-row">
//                 <span>Decision threshold</span>
//                 <strong>
//                   {result.threshold == null
//                     ? "—"
//                     : formatPercent(result.threshold)}
//                 </strong>
//               </div>

//               <div className="result-row">
//                 <span>Predicted class</span>
//                 <strong>
//                   {result.prediction === 1
//                     ? "Negative-profit risk"
//                     : result.prediction === 0
//                     ? "No negative-profit risk"
//                     : "—"}
//                 </strong>
//               </div>

//               <div className="action-box">
//                 <strong>Suggested action</strong>
//                 <p>
//                   {result.recommended_action ||
//                     "Review the transaction and its operational details."}
//                 </p>
//               </div>

//               {result.note && (
//                 <p className="fine-print">{result.note}</p>
//               )}
//             </>
//           )}
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL COMPARISON PAGE
//   // ----------------------------------------------------

//   function renderComparison() {
//     return (
//       <section className="card comparison-page">
//         <div className="comparison-heading">
//           <div>
//             <div className="eyebrow">ALGORITHM EVALUATION</div>
//             <h2>Machine Learning Model Comparison</h2>

//             <p className="muted">
//               Comparative evaluation of the five algorithms
//               using validation and held-out test metrics.
//             </p>
//           </div>

//           <button
//             className="secondary-btn refresh-comparison"
//             onClick={loadComparison}
//             disabled={comparisonLoading}
//           >
//             <RefreshCw
//               size={15}
//               className={comparisonLoading ? "spin" : ""}
//             />
//             Refresh results
//           </button>
//         </div>

//         {comparisonLoading && (
//           <div className="comparison-message">
//             Loading model evaluation results...
//           </div>
//         )}

//         {comparisonError && (
//           <div className="error-box comparison-error">
//             <AlertTriangle size={17} />
//             <div>
//               <strong>Unable to load comparison results</strong>
//               <p>{comparisonError}</p>
//               <p>
//                 Confirm that the backend comparison endpoint is
//                 available and that model_comparison.json exists.
//               </p>
//             </div>
//           </div>
//         )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length > 0 && (
//             <>
//               {bestModel && (
//                 <div className="best-model-card">
//                   <div className="best-model-label">
//                     <CheckCircle2 size={18} />
//                     TOP MODEL BY VALIDATION PR-AUC
//                   </div>

//                   <h3>{bestModel.algorithm}</h3>

//                   <p>
//                     Selected according to validation PR-AUC,
//                     following the V2 training methodology.
//                   </p>

//                   <div className="best-model-metrics">
//                     <div>
//                       <span>Validation PR-AUC</span>
//                       <strong>
//                         {formatPercent(bestModel.validation_pr_auc)}
//                       </strong>
//                     </div>

//                     <div>
//                       <span>Test PR-AUC</span>
//                       <strong>{formatPercent(bestModel.pr_auc)}</strong>
//                     </div>

//                     <div>
//                       <span>Test F1-score</span>
//                       <strong>{formatPercent(bestModel.f1_score)}</strong>
//                     </div>

//                     <div>
//                       <span>Expected cost</span>
//                       <strong>
//                         {formatNumber(
//                           bestModel.expected_misclassification_cost
//                         )}
//                       </strong>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <div className="comparison-section-title">
//                 <div>
//                   <div className="eyebrow">TEST SET PERFORMANCE</div>
//                   <h3>Experimental Performance Metrics</h3>
//                 </div>

//                 <span className="pill">
//                   {comparison.length} algorithms
//                 </span>
//               </div>

//               <div className="comparison-table-wrap">
//                 <table className="comparison-table">
//                   <thead>
//                     <tr>
//                       <th>Algorithm</th>
//                       <th>Accuracy</th>
//                       <th>Precision</th>
//                       <th>Recall</th>
//                       <th>F1-score</th>
//                       <th>ROC-AUC</th>
//                       <th>PR-AUC</th>
//                       <th>Threshold</th>
//                       <th>FP</th>
//                       <th>FN</th>
//                       <th>Cost</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {comparison.map((model) => (
//                       <tr
//                         key={model.algorithm}
//                         className={
//                           model.proposed ? "proposed-row" : ""
//                         }
//                       >
//                         <td className="algorithm-cell">
//                           {model.algorithm}

//                           {model.proposed && (
//                             <span className="proposed-tag">
//                               Proposed
//                             </span>
//                           )}
//                         </td>

//                         <td>{formatPercent(model.accuracy)}</td>
//                         <td>{formatPercent(model.precision)}</td>
//                         <td>{formatPercent(model.recall)}</td>
//                         <td>{formatPercent(model.f1_score)}</td>
//                         <td>{formatPercent(model.roc_auc)}</td>
//                         <td>{formatPercent(model.pr_auc)}</td>
//                         <td>{formatPercent(model.threshold)}</td>
//                         <td>{formatNumber(model.false_positives)}</td>
//                         <td>{formatNumber(model.false_negatives)}</td>
//                         <td>
//                           {formatNumber(
//                             model.expected_misclassification_cost
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>

//               <div className="comparison-section-title validation-title">
//                 <div>
//                   <div className="eyebrow">VALIDATION PERFORMANCE</div>
//                   <h3>Validation PR-AUC comparison</h3>
//                 </div>
//               </div>

//               <div className="validation-chart">
//                 {[...comparison]
//                   .sort(
//                     (a, b) =>
//                       Number(b.validation_pr_auc ?? 0) -
//                       Number(a.validation_pr_auc ?? 0)
//                   )
//                   .map((model) => {
//                     const score = Number(model.validation_pr_auc ?? 0);
//                     const width = Math.max(
//                       0,
//                       Math.min(100, score * 100)
//                     );

//                     return (
//                       <div
//                         className="validation-bar-row"
//                         key={model.algorithm}
//                       >
//                         <div className="validation-bar-label">
//                           <span>{model.algorithm}</span>
//                           <strong>{formatPercent(score)}</strong>
//                         </div>

//                         <div className="validation-track">
//                           <div
//                             className={
//                               model.proposed
//                                 ? "validation-fill proposed-fill"
//                                 : "validation-fill"
//                             }
//                             style={{ width: `${width}%` }}
//                           />
//                         </div>
//                       </div>
//                     );
//                   })}
//               </div>

//               <div className="comparison-note">
//                 <strong>Evaluation methodology</strong>

//                 <p>
//                   The V2 training pipeline uses a stratified
//                   70/15/15 train-validation-test split. Thresholds
//                   are selected using validation data. The ranking
//                   shown above uses validation PR-AUC rather than
//                   test-set performance.
//                 </p>

//                 <p>
//                   Class 1 represents a negative Order Item Profit
//                   Ratio. Expected misclassification cost uses the
//                   configured false-negative and false-positive costs.
//                 </p>
//               </div>
//             </>
//           )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length === 0 && (
//             <div className="empty-state comparison-empty">
//               <div className="empty-icon">
//                 <GitCompareArrows size={28} />
//               </div>

//               <strong>No evaluation results found</strong>

//               <p>
//                 Run the model training pipeline and check the
//                 generated model_comparison.json file.
//               </p>

//               <button
//                 className="primary-btn"
//                 onClick={loadComparison}
//               >
//                 Retry loading results
//               </button>
//             </div>
//           )}
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL INSIGHTS PAGE
//   // ----------------------------------------------------

//   function renderInsights() {
//     const methodology = [
//       {
//         title: "Leakage-controlled feature preparation",
//         description:
//           "Remove target-derived, post-outcome and identifying columns before model training.",
//       },
//       {
//         title: "Stratified dataset splitting",
//         description:
//           "Use training, validation and test partitions in a 70/15/15 ratio.",
//       },
//       {
//         title: "Cost-sensitive learning",
//         description:
//           "Apply a weighted binary classification objective to emphasize negative-profit transactions.",
//       },
//       {
//         title: "Threshold optimization",
//         description:
//           "Select classification thresholds using validation-set misclassification costs.",
//       },
//       {
//         title: "Comparative evaluation",
//         description:
//           "Evaluate Logistic Regression, Decision Tree, Random Forest, conventional XGBoost and proposed Cost-Sensitive XGBoost.",
//       },
//     ];

//     return (
//       <section className="card page-card">
//         <div className="eyebrow">RESEARCH METHODOLOGY</div>
//         <h2>Model Development Pipeline</h2>

//         <p className="muted">
//           The framework focuses on detecting transactions with
//           negative profit ratios while accounting for the cost
//           of classification errors.
//         </p>

//         <div className="methodology-list">
//           {methodology.map((item, index) => (
//             <div className="methodology-card" key={item.title}>
//               <div className="methodology-number">
//                 {String(index + 1).padStart(2, "0")}
//               </div>

//               <div>
//                 <h3>{item.title}</h3>
//                 <p>{item.description}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="action-box">
//           <strong>Target definition</strong>
//           <p>
//             Class 1 = Order Item Profit Ratio less than zero.
//             This represents negative-profit transaction risk.
//           </p>
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // TRANSACTIONS PAGE
//   // ----------------------------------------------------

//   function renderTransactions() {
//     return (
//       <section className="card page-card">
//         <div className="eyebrow">TRANSACTION MONITORING</div>
//         <h2>Transaction Monitoring</h2>

//         <p className="muted">
//           The current backend integration provides scenario
//           prediction through the /predict endpoint. A transaction
//           history endpoint has not yet been connected.
//         </p>

//         <div className="transaction-placeholder">
//           <div className="empty-icon">
//             <Truck size={28} />
//           </div>

//           <h3>Transaction records API required</h3>

//           <p>
//             Once a transaction-list endpoint is available,
//             this page can display transaction IDs, predicted
//             risk, probability and monitoring status.
//           </p>

//           <button
//             className="primary-btn"
//             onClick={() => setActivePage("simulator")}
//           >
//             Open Risk Simulator
//             <ArrowUpRight size={17} />
//           </button>
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // PAGE ROUTER
//   // ----------------------------------------------------

//   function renderActivePage() {
//     switch (activePage) {
//       case "simulator":
//         return renderSimulator();

//       case "comparison":
//         return renderComparison();

//       case "insights":
//         return renderInsights();

//       case "transactions":
//         return renderTransactions();

//       case "overview":
//       default:
//         return renderOverview();
//     }
//   }

//   const currentPage = pageDetails[activePage];

//   // ----------------------------------------------------
//   // MAIN LAYOUT
//   // ----------------------------------------------------

//   return (
//     <div className="app-shell">
//       <aside className="sidebar">
//         <div className="brand">
//           <div className="brand-mark">
//             <Boxes size={22} />
//           </div>

//           <div>
//             <strong>
//               FMCG<span> Intelligence</span>
//             </strong>
//             <small>SUPPLY CHAIN ANALYTICS</small>
//           </div>
//         </div>

//         <div className="side-label">WORKSPACE</div>

//         <nav className="sidebar-navigation">
//           {NAVIGATION.map(({ id, label, icon: Icon }) => (
//             <button
//               type="button"
//               key={id}
//               className={`nav-item ${
//                 activePage === id ? "active" : ""
//               }`}
//               onClick={() => setActivePage(id)}
//             >
//               <Icon size={17} />
//               <span>{label}</span>
//             </button>
//           ))}
//         </nav>

//         <div className="sidebar-bottom">
//           <div className="status-dot" />
//           <span>Research prototype</span>
//         </div>
//       </aside>

//       <main className="main-content">
//         <header className="topbar">
//           <div>
//             <div className="eyebrow">{currentPage.eyebrow}</div>
//             <h1>{currentPage.title}</h1>
//             <p>{currentPage.description}</p>
//           </div>

//           <button
//             className="secondary-btn"
//             onClick={checkApi}
//             disabled={apiChecking}
//           >
//             <RefreshCw
//               size={15}
//               className={apiChecking ? "spin" : ""}
//             />
//             {apiChecking ? "Checking..." : "Check API"}
//           </button>
//         </header>

//         <div className="api-strip">
//           <span className="status-dot" />
//           <span>Backend: {apiStatus}</span>
//           <span className="api-url">{API_URL}</span>
//         </div>

//         {renderActivePage()}

//         <footer>
//           <span>
//             FMCG Financial Risk Intelligence · Research prototype
//           </span>

//           <span>
//             Negative-profit classification proxy · Not a verified loss estimate
//           </span>
//         </footer>
//       </main>
//     </div>
//   );
// // }


// import { useEffect, useState } from "react";
// import {
//   Activity,
//   AlertTriangle,
//   ArrowUpRight,
//   BrainCircuit,
//   Boxes,
//   ChartNoAxesCombined,
//   CheckCircle2,
//   CircleHelp,
//   Gauge,
//   GitCompareArrows,
//   RefreshCw,
//   Truck,
//   Target,
//   TrendingUp,
// } from "lucide-react";

// const API_URL = (
//   import.meta.env.VITE_API_URL ||
//   "https://fmcg-financial-risk-intelligence.onrender.com"
// ).replace(/\/$/, "");

// const NAVIGATION = [
//   { id: "overview", label: "Overview", icon: Gauge },
//   { id: "simulator", label: "Risk Simulator", icon: Activity },
//   { id: "comparison", label: "Model Comparison", icon: GitCompareArrows },
//   { id: "insights", label: "Model Insights", icon: BrainCircuit },
//   { id: "transactions", label: "Transactions", icon: Truck },
// ];

// const MODEL_NAMES = [
//   "Logistic Regression",
//   "Decision Tree",
//   "Random Forest",
//   "Conventional XGBoost",
//   "Proposed Cost-Sensitive XGBoost",
// ];

// function Metric({ label, value, detail, icon: Icon, tone = "blue" }) {
//   return (
//     <div className="metric card">
//       <div className={`metric-icon ${tone}`}>
//         <Icon size={19} />
//       </div>
//       <div className="metric-label">{label}</div>
//       <div className="metric-value">{value}</div>
//       <div className="metric-detail">{detail}</div>
//     </div>
//   );
// }

// function PageHeading({ eyebrow, title, description }) {
//   return (
//     <div className="page-heading">
//       <div className="eyebrow">{eyebrow}</div>
//       <h2>{title}</h2>
//       <p className="muted">{description}</p>
//     </div>
//   );
// }

// function formatPercent(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return `${(Number(value) * 100).toFixed(2)}%`;
// }

// function formatNumber(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return Number(value).toLocaleString("en-IN", {
//     maximumFractionDigits: 2,
//   });
// }

// function normalizeModel(model) {
//   return {
//     ...model,
//     algorithm:
//       model.algorithm ||
//       model.name ||
//       "Unnamed algorithm",
//   };
// }

// export default function App() {
//   // ----------------------------------------------------
//   // PAGE NAVIGATION
//   // ----------------------------------------------------

//   const [activePage, setActivePage] = useState("overview");

//   // ----------------------------------------------------
//   // BACKEND STATUS
//   // ----------------------------------------------------

//   const [apiStatus, setApiStatus] = useState("Not checked");
//   const [apiChecking, setApiChecking] = useState(false);

//   // ----------------------------------------------------
//   // RISK SIMULATOR
//   // ----------------------------------------------------

//   const [delay, setDelay] = useState(3);
//   const [quantity, setQuantity] = useState(5);
//   const [shipping, setShipping] = useState("Standard Class");

//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [predictionError, setPredictionError] = useState("");

//   // ----------------------------------------------------
//   // MODEL COMPARISON
//   // ----------------------------------------------------

//   const [comparison, setComparison] = useState([]);
//   const [comparisonLoading, setComparisonLoading] = useState(false);
//   const [comparisonError, setComparisonError] = useState("");
//   const [comparisonLoaded, setComparisonLoaded] = useState(false);

//   // ----------------------------------------------------
//   // PAGE DETAILS
//   // ----------------------------------------------------

//   const pageDetails = {
//     overview: {
//       eyebrow: "SUPPLY CHAIN / FINANCIAL PROTECTION",
//       title: "Financial Risk Intelligence",
//       description:
//         "Predict operational risk before it becomes a financial surprise.",
//     },

//     simulator: {
//       eyebrow: "WHAT-IF ANALYSIS",
//       title: "Risk Simulator",
//       description:
//         "Evaluate a transaction scenario using the trained prediction model.",
//     },

//     comparison: {
//       eyebrow: "ALGORITHM EVALUATION",
//       title: "Model Comparison",
//       description:
//         "Compare the five machine learning algorithms using actual evaluation results.",
//     },

//     insights: {
//       eyebrow: "RESEARCH PIPELINE",
//       title: "Model Insights",
//       description:
//         "Explore the methodology used in the financial risk prediction framework.",
//     },

//     transactions: {
//       eyebrow: "TRANSACTION MONITORING",
//       title: "Transactions",
//       description:
//         "Transaction-level monitoring and prediction workflow.",
//     },
//   };

//   // ----------------------------------------------------
//   // LOAD MODEL COMPARISON RESULTS
//   // ----------------------------------------------------

//   async function loadComparison() {
//     setComparisonLoading(true);
//     setComparisonError("");

//     try {
//       const response = await fetch(`${API_URL}/model-comparison`);

//       if (!response.ok) {
//         let message = "Unable to load model comparison results.";

//         try {
//           const errorData = await response.json();
//           message = errorData.detail || message;
//         } catch {
//           // Use default error message.
//         }

//         throw new Error(message);
//       }

//       const data = await response.json();

//       if (!Array.isArray(data.models)) {
//         throw new Error(
//           "Invalid API response: expected a models array."
//         );
//       }

//       const models = data.models.map(normalizeModel);

//       setComparison(models);
//       setComparisonLoaded(true);
//     } catch (error) {
//       setComparisonError(error.message);
//       setComparison([]);
//       setComparisonLoaded(false);
//     } finally {
//       setComparisonLoading(false);
//     }
//   }

//   useEffect(() => {
//     if (activePage === "comparison" && !comparisonLoaded) {
//       loadComparison();
//     }
//   }, [activePage, comparisonLoaded]);

//   // ----------------------------------------------------
//   // CHECK BACKEND
//   // ----------------------------------------------------

//   async function checkApi() {
//     setApiChecking(true);

//     try {
//       const response = await fetch(`${API_URL}/health`);

//       if (!response.ok) {
//         throw new Error("Health check failed");
//       }

//       const data = await response.json();

//       setApiStatus(
//         data.model_loaded
//           ? "Connected · Model loaded"
//           : "Connected · Model status unavailable"
//       );
//     } catch {
//       setApiStatus("Backend unavailable");
//     } finally {
//       setApiChecking(false);
//     }
//   }

//   // ----------------------------------------------------
//   // PREDICTION
//   // ----------------------------------------------------

//   async function predict() {
//     setLoading(true);
//     setPredictionError("");
//     setResult(null);

//     try {
//       const response = await fetch(`${API_URL}/predict`, {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           days_for_shipment_scheduled: Number(delay),
//           order_item_quantity: Number(quantity),
//           shipping_mode: shipping,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           data.detail || "Prediction request failed."
//         );
//       }

//       setResult(data);
//     } catch (error) {
//       setPredictionError(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ----------------------------------------------------
//   // COMPARISON HELPERS
//   // ----------------------------------------------------

//   // V2 training ranks algorithms by validation PR-AUC.
//   // Do not use test-set results to select the best model.

//   const bestModel =
//     comparison.find(
//       (model) =>
//         model.proposed === true ||
//         String(model.algorithm || "").toLowerCase().includes("proposed cost-sensitive")
//     ) || null;

//   // ----------------------------------------------------
//   // COMPARISON INSIGHTS: HIGHEST VALUE FOR EACH METRIC
//   // ----------------------------------------------------

//   // Higher is better for these performance metrics.
//   // Expected misclassification cost is handled separately because lower is better.
//   const metricDefinitions = [
//     { key: "accuracy", label: "Accuracy" },
//     { key: "precision", label: "Precision" },
//     { key: "recall", label: "Recall" },
//     { key: "f1_score", label: "F1-score" },
//     { key: "roc_auc", label: "ROC-AUC" },
//     { key: "pr_auc", label: "PR-AUC" },
//   ];

//   const proposedModel =
//     comparison.find(
//       (model) =>
//         model.proposed === true ||
//         String(model.algorithm || "").toLowerCase().includes("proposed cost-sensitive")
//     ) || null;

//   // Show a performance parameter only when the proposed system is the
//   // highest-scoring model for that parameter.
//   const metricLeaders = proposedModel
//     ? metricDefinitions
//         .map((metric) => {
//           const proposedValue = Number(proposedModel[metric.key]);
//           const validValues = comparison
//             .map((model) => Number(model[metric.key]))
//             .filter((value) => Number.isFinite(value));

//           if (
//             proposedModel[metric.key] === null ||
//             proposedModel[metric.key] === undefined ||
//             !Number.isFinite(proposedValue) ||
//             validValues.length === 0
//           ) {
//             return null;
//           }

//           const highestValue = Math.max(...validValues);
//           if (proposedValue < highestValue) return null;

//           return {
//             ...metric,
//             model: proposedModel,
//             value: proposedValue,
//           };
//         })
//         .filter(Boolean)
//     : [];

//   // Cost is a lower-is-better measure. Display it only if the proposed
//   // system has the lowest expected misclassification cost.
//   const validCostModels = comparison.filter((model) => {
//     const value = Number(model.expected_misclassification_cost);
//     return (
//       model.expected_misclassification_cost !== null &&
//       model.expected_misclassification_cost !== undefined &&
//       Number.isFinite(value)
//     );
//   });

//   const proposedCost =
//     proposedModel &&
//     proposedModel.expected_misclassification_cost !== null &&
//     proposedModel.expected_misclassification_cost !== undefined
//       ? Number(proposedModel.expected_misclassification_cost)
//       : NaN;

//   const proposedHasLowestCost =
//     Number.isFinite(proposedCost) &&
//     validCostModels.length > 0 &&
//     proposedCost <=
//       Math.min(
//         ...validCostModels.map((model) =>
//           Number(model.expected_misclassification_cost)
//         )
//       );

//   const comparisonInsight = (() => {
//     if (!proposedModel) {
//       return "The proposed Cost-Sensitive XGBoost results are unavailable. Please verify that the comparison API includes the proposed model.";
//     }

//     if (metricLeaders.length === 0 && !proposedHasLowestCost) {
//       return "The proposed Cost-Sensitive XGBoost model does not record the highest value in the displayed performance metrics or the lowest expected cost. Review its recall, precision and validation PR-AUC, then tune the cost-sensitive objective and decision threshold before deployment.";
//     }

//     const winningMetrics = metricLeaders
//       .map(
//         (item) =>
//           `${item.label} (${formatPercent(item.value)})`
//       )
//       .join(", ");

//     const statements = [];

//     if (winningMetrics) {
//       statements.push(
//         `The proposed Cost-Sensitive XGBoost achieves the highest score in: ${winningMetrics}.`
//       );
//     }

//     if (proposedHasLowestCost) {
//       statements.push(
//         `It also records the lowest expected misclassification cost (${formatNumber(proposedCost)}).`
//       );
//     }

//     statements.push(
//       "Intervention: retain the proposed model for further validation, monitor false negatives on new transactions, and periodically reassess the decision threshold and misclassification cost before operational deployment."
//     );

//     return statements.join(" ");
//   })();

//   // ----------------------------------------------------
//   // OVERVIEW PAGE
//   // ----------------------------------------------------

//   function renderOverview() {
//     return (
//       <>
//         <section className="metrics-grid">
//           <Metric
//             label="Benchmark transactions"
//             value="180,519"
//             detail="DataCo benchmark dataset"
//             icon={Boxes}
//           />

//           <Metric
//             label="Prediction engine"
//             value="XGBoost"
//             detail="Cost-sensitive weighted loss"
//             icon={BrainCircuit}
//             tone="purple"
//           />

//           <Metric
//             label="Evaluation models"
//             value="05"
//             detail="Comparative ML algorithms"
//             icon={GitCompareArrows}
//             tone="green"
//           />

//           <Metric
//             label="Risk monitoring"
//             value="Live demo"
//             detail="API-based scenario prediction"
//             icon={AlertTriangle}
//             tone="orange"
//           />
//         </section>

//         <section className="card overview-hero">
//           <div className="eyebrow">PROJECT OVERVIEW</div>

//           <h2>
//             Predicting Operational Cost Variances and Margin Compression
//           </h2>

//           <p>
//             A machine learning framework for identifying transactions
//             with negative profit ratios using operational and
//             supply-chain features.
//           </p>

//           <div className="overview-actions">
//             <button
//               className="primary-btn"
//               onClick={() => setActivePage("simulator")}
//             >
//               Open Risk Simulator
//               <ArrowUpRight size={17} />
//             </button>

//             <button
//               className="secondary-btn"
//               onClick={() => setActivePage("comparison")}
//             >
//               Compare Algorithms
//             </button>
//           </div>
//         </section>

//         <section className="bottom-grid">
//           <div className="card research-card">
//             <div className="eyebrow">RESEARCH OBJECTIVE</div>
//             <h2>Financial risk prediction</h2>

//             <div className="pipeline-item">
//               <span>01</span>
//               Identify negative-profit transactions
//             </div>

//             <div className="pipeline-item">
//               <span>02</span>
//               Control false-negative classification cost
//             </div>

//             <div className="pipeline-item">
//               <span>03</span>
//               Optimize the decision threshold
//             </div>

//             <div className="pipeline-item">
//               <span>04</span>
//               Compare conventional and proposed models
//             </div>
//           </div>

//           <div className="card research-card">
//             <div className="eyebrow">QUICK ACCESS</div>
//             <h2>Project modules</h2>

//             {NAVIGATION.slice(1).map((item) => {
//               const Icon = item.icon;

//               return (
//                 <button
//                   className="quick-link"
//                   key={item.id}
//                   onClick={() => setActivePage(item.id)}
//                 >
//                   <Icon size={17} />
//                   {item.label}
//                   <ArrowUpRight size={15} />
//                 </button>
//               );
//             })}
//           </div>
//         </section>
//       </>
//     );
//   }

//   // ----------------------------------------------------
//   // RISK SIMULATOR PAGE
//   // ----------------------------------------------------

//   function renderSimulator() {
//     const probability = Number(result?.risk_probability);

//     const validProbability = Number.isFinite(probability)
//       ? Math.max(0, Math.min(1, probability))
//       : null;

//     const riskPercent =
//       validProbability === null
//         ? "—"
//         : (validProbability * 100).toFixed(1);

//     const riskClass =
//       String(result?.risk_category || "")
//         .toLowerCase()
//         .replace(/\s+/g, "-") || "";

//     return (
//       <section className="content-grid">
//         <div className="card simulator">
//           <div className="section-heading">
//             <div>
//               <div className="eyebrow">WHAT-IF ANALYSIS</div>
//               <h2>Transaction risk simulator</h2>
//             </div>

//             <span className="pill">Interactive</span>
//           </div>

//           <p className="muted">
//             Adjust operational inputs and request a prediction from
//             the trained backend model.
//           </p>

//           <div className="control">
//             <div className="control-head">
//               <label>Scheduled shipping days</label>
//               <strong>{delay} days</strong>
//             </div>

//             <input
//               type="range"
//               min="0"
//               max="15"
//               value={delay}
//               onChange={(event) =>
//                 setDelay(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>0 days</span>
//               <span>15 days</span>
//             </div>
//           </div>

//           <div className="control">
//             <div className="control-head">
//               <label>Order item quantity</label>
//               <strong>{quantity} units</strong>
//             </div>

//             <input
//               type="range"
//               min="1"
//               max="50"
//               value={quantity}
//               onChange={(event) =>
//                 setQuantity(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>1 unit</span>
//               <span>50 units</span>
//             </div>
//           </div>

//           <div className="control">
//             <label>Shipping mode</label>

//             <select
//               value={shipping}
//               onChange={(event) => setShipping(event.target.value)}
//             >
//               <option>Standard Class</option>
//               <option>Second Class</option>
//               <option>First Class</option>
//               <option>Same Day</option>
//             </select>
//           </div>

//           <button
//             className="primary-btn"
//             onClick={predict}
//             disabled={loading}
//           >
//             {loading ? "Running model..." : "Predict financial risk"}
//             <ArrowUpRight size={17} />
//           </button>

//           {predictionError && (
//             <div className="error-box">
//               <AlertTriangle size={17} />
//               {predictionError}
//             </div>
//           )}

//           <div className="hint">
//             <CircleHelp size={15} />
//             Unspecified model features use training-set reference
//             defaults in this demonstration.
//           </div>
//         </div>

//         <div className="card result-card">
//           <div className="eyebrow">MODEL OUTPUT</div>
//           <h2>Predicted transaction risk</h2>

//           {!result ? (
//             <div className="empty-state">
//               <div className="empty-icon">
//                 <BrainCircuit size={30} />
//               </div>

//               <strong>Awaiting prediction</strong>

//               <p>
//                 Adjust the transaction inputs and run the model
//                 to view its risk estimate.
//               </p>
//             </div>
//           ) : (
//             <>
//               <div className={`risk-number ${riskClass}`}>
//                 {riskPercent}
//                 <small>%</small>
//               </div>

//               <div className={`risk-pill ${riskClass}`}>
//                 {result.risk_category || "Risk category unavailable"}
//               </div>

//               <div className="prob-track">
//                 <div
//                   style={{
//                     width:
//                       validProbability === null
//                         ? "0%"
//                         : `${validProbability * 100}%`,
//                   }}
//                 />
//               </div>

//               <div className="result-row">
//                 <span>Decision threshold</span>
//                 <strong>
//                   {result.threshold == null
//                     ? "—"
//                     : formatPercent(result.threshold)}
//                 </strong>
//               </div>

//               <div className="result-row">
//                 <span>Predicted class</span>
//                 <strong>
//                   {result.prediction === 1
//                     ? "Negative-profit risk"
//                     : result.prediction === 0
//                     ? "No negative-profit risk"
//                     : "—"}
//                 </strong>
//               </div>

//               <div className="action-box">
//                 <strong>Suggested action</strong>
//                 <p>
//                   {result.recommended_action ||
//                     "Review the transaction and its operational details."}
//                 </p>
//               </div>

//               {result.note && (
//                 <p className="fine-print">{result.note}</p>
//               )}
//             </>
//           )}
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL COMPARISON PAGE
//   // ----------------------------------------------------

//   function renderComparison() {
//     return (
//       <section className="card comparison-page">
//         <div className="comparison-heading">
//           <div>
//             <div className="eyebrow">ALGORITHM EVALUATION</div>
//             <h2>Machine Learning Model Comparison</h2>

//             <p className="muted">
//               Comparative evaluation of the five algorithms
//               using validation and held-out test metrics.
//             </p>
//           </div>

//           <button
//             className="secondary-btn refresh-comparison"
//             onClick={loadComparison}
//             disabled={comparisonLoading}
//           >
//             <RefreshCw
//               size={15}
//               className={comparisonLoading ? "spin" : ""}
//             />
//             Refresh results
//           </button>
//         </div>

//         {comparisonLoading && (
//           <div className="comparison-message">
//             Loading model evaluation results...
//           </div>
//         )}

//         {comparisonError && (
//           <div className="error-box comparison-error">
//             <AlertTriangle size={17} />
//             <div>
//               <strong>Unable to load comparison results</strong>
//               <p>{comparisonError}</p>
//               <p>
//                 Confirm that the backend comparison endpoint is
//                 available and that model_comparison.json exists.
//               </p>
//             </div>
//           </div>
//         )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length > 0 && (
//             <>
//               {bestModel && (
//                 <div className="best-model-card">
//                   <div className="best-model-label">
//                     <CheckCircle2 size={18} />
//                     PROPOSED COST-SENSITIVE MODEL
//                   </div>

//                   <h3>{bestModel.algorithm}</h3>

//                   <p>
//                     Proposed model results from the cost-sensitive
//                     training approach. The parameter highlights below show
//                     only metrics where this model leads the comparison.
//                   </p>

//                   <div className="best-model-metrics">
//                     <div>
//                       <span>Validation PR-AUC</span>
//                       <strong>
//                         {formatPercent(bestModel.validation_pr_auc)}
//                       </strong>
//                     </div>

//                     <div>
//                       <span>Test PR-AUC</span>
//                       <strong>{formatPercent(bestModel.pr_auc)}</strong>
//                     </div>

//                     <div>
//                       <span>Test F1-score</span>
//                       <strong>{formatPercent(bestModel.f1_score)}</strong>
//                     </div>

//                     <div>
//                       <span>Expected cost</span>
//                       <strong>
//                         {formatNumber(
//                           bestModel.expected_misclassification_cost
//                         )}
//                       </strong>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <div className="comparison-section-title">
//                 <div>
//                   <div className="eyebrow">HIGHEST VALUE BY PERFORMANCE PARAMETER</div>
//                   <h3>Metric Leaders</h3>
//                   <p className="muted">
//                     Only parameters where the proposed Cost-Sensitive XGBoost
//                     has the highest test-set value are displayed. Expected cost
//                     appears only when the proposed model has the lowest cost.
//                   </p>
//                 </div>
//               </div>

//               <div
//                 className="metric-leaders-grid"
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
//                   gap: "12px",
//                   margin: "16px 0 24px",
//                 }}
//               >
//                 {metricLeaders.map((item) => (
//                   <div
//                     className="card metric-leader-card"
//                     key={item.key}
//                     style={{ padding: "16px", border: "1px solid var(--border, #e5e7eb)" }}
//                   >
//                     <div className="eyebrow">{item.label} · HIGHEST</div>
//                     <h3 style={{ margin: "8px 0" }}>
//                       {formatPercent(item.value)}
//                     </h3>
//                     <p style={{ margin: 0, fontWeight: 600 }}>
//                       {item.model.algorithm}
//                     </p>
//                   </div>
//                 ))}

//                 {proposedHasLowestCost && proposedModel && (
//                   <div
//                     className="card metric-leader-card"
//                     style={{ padding: "16px", border: "1px solid var(--border, #e5e7eb)" }}
//                   >
//                     <div className="eyebrow">EXPECTED COST · LOWEST</div>
//                     <h3 style={{ margin: "8px 0" }}>
//                       {formatNumber(proposedModel.expected_misclassification_cost)}
//                     </h3>
//                     <p style={{ margin: 0, fontWeight: 600 }}>
//                       {proposedModel.algorithm}
//                     </p>
//                   </div>
//                 )}
//               </div>

//               <div className="comparison-note" style={{ marginBottom: "24px" }}>
//                 <strong>
//                   <Target size={16} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
//                   Intervention / Decision Insight
//                 </strong>
//                 <p>{comparisonInsight}</p>
//                 <p className="fine-print">
//                   These insights are generated from the displayed evaluation
//                   metrics. They are model-selection guidance, not proof that a
//                   particular operational change will reduce losses.
//                 </p>
//               </div>

//               <div className="comparison-section-title">
//                 <div>
//                   <div className="eyebrow">TEST SET PERFORMANCE</div>
//                   <h3>Experimental Performance Metrics</h3>
//                 </div>

//                 <span className="pill">
//                   {comparison.length} algorithms
//                 </span>
//               </div>

//               <div className="comparison-table-wrap">
//                 <table className="comparison-table">
//                   <thead>
//                     <tr>
//                       <th>Algorithm</th>
//                       <th>Accuracy</th>
//                       <th>Precision</th>
//                       <th>Recall</th>
//                       <th>F1-score</th>
//                       <th>ROC-AUC</th>
//                       <th>PR-AUC</th>
//                       <th>Threshold</th>
//                       <th>FP</th>
//                       <th>FN</th>
//                       <th>Cost</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {comparison.map((model) => (
//                       <tr
//                         key={model.algorithm}
//                         className={
//                           model.proposed ? "proposed-row" : ""
//                         }
//                       >
//                         <td className="algorithm-cell">
//                           {model.algorithm}

//                           {model.proposed && (
//                             <span className="proposed-tag">
//                               Proposed
//                             </span>
//                           )}
//                         </td>

//                         <td>{formatPercent(model.accuracy)}</td>
//                         <td>{formatPercent(model.precision)}</td>
//                         <td>{formatPercent(model.recall)}</td>
//                         <td>{formatPercent(model.f1_score)}</td>
//                         <td>{formatPercent(model.roc_auc)}</td>
//                         <td>{formatPercent(model.pr_auc)}</td>
//                         <td>{formatPercent(model.threshold)}</td>
//                         <td>{formatNumber(model.false_positives)}</td>
//                         <td>{formatNumber(model.false_negatives)}</td>
//                         <td>
//                           {formatNumber(
//                             model.expected_misclassification_cost
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>

//               <div className="comparison-section-title validation-title">
//                 <div>
//                   <div className="eyebrow">VALIDATION PERFORMANCE</div>
//                   <h3>Validation PR-AUC comparison</h3>
//                 </div>
//               </div>

//               <div className="validation-chart">
//                 {[...comparison]
//                   .sort(
//                     (a, b) =>
//                       Number(b.validation_pr_auc ?? 0) -
//                       Number(a.validation_pr_auc ?? 0)
//                   )
//                   .map((model) => {
//                     const score = Number(model.validation_pr_auc ?? 0);
//                     const width = Math.max(
//                       0,
//                       Math.min(100, score * 100)
//                     );

//                     return (
//                       <div
//                         className="validation-bar-row"
//                         key={model.algorithm}
//                       >
//                         <div className="validation-bar-label">
//                           <span>{model.algorithm}</span>
//                           <strong>{formatPercent(score)}</strong>
//                         </div>

//                         <div className="validation-track">
//                           <div
//                             className={
//                               model.proposed
//                                 ? "validation-fill proposed-fill"
//                                 : "validation-fill"
//                             }
//                             style={{ width: `${width}%` }}
//                           />
//                         </div>
//                       </div>
//                     );
//                   })}
//               </div>

//               <div className="comparison-note">
//                 <strong>Evaluation methodology</strong>

//                 <p>
//                   The V2 training pipeline uses a stratified
//                   70/15/15 train-validation-test split. Thresholds
//                   are selected using validation data. The ranking
//                   shown above uses validation PR-AUC rather than
//                   test-set performance.
//                 </p>

//                 <p>
//                   Class 1 represents a negative Order Item Profit
//                   Ratio. Expected misclassification cost uses the
//                   configured false-negative and false-positive costs.
//                 </p>
//               </div>
//             </>
//           )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length === 0 && (
//             <div className="empty-state comparison-empty">
//               <div className="empty-icon">
//                 <GitCompareArrows size={28} />
//               </div>

//               <strong>No evaluation results found</strong>

//               <p>
//                 Run the model training pipeline and check the
//                 generated model_comparison.json file.
//               </p>

//               <button
//                 className="primary-btn"
//                 onClick={loadComparison}
//               >
//                 Retry loading results
//               </button>
//             </div>
//           )}
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL INSIGHTS PAGE
//   // ----------------------------------------------------

//   function renderInsights() {
//     const methodology = [
//       {
//         title: "Leakage-controlled feature preparation",
//         description:
//           "Remove target-derived, post-outcome and identifying columns before model training.",
//       },
//       {
//         title: "Stratified dataset splitting",
//         description:
//           "Use training, validation and test partitions in a 70/15/15 ratio.",
//       },
//       {
//         title: "Cost-sensitive learning",
//         description:
//           "Apply a weighted binary classification objective to emphasize negative-profit transactions.",
//       },
//       {
//         title: "Threshold optimization",
//         description:
//           "Select classification thresholds using validation-set misclassification costs.",
//       },
//       {
//         title: "Comparative evaluation",
//         description:
//           "Evaluate Logistic Regression, Decision Tree, Random Forest, conventional XGBoost and proposed Cost-Sensitive XGBoost.",
//       },
//     ];

//     return (
//       <section className="card page-card">
//         <div className="eyebrow">RESEARCH METHODOLOGY</div>
//         <h2>Model Development Pipeline</h2>

//         <p className="muted">
//           The framework focuses on detecting transactions with
//           negative profit ratios while accounting for the cost
//           of classification errors.
//         </p>

//         <div className="methodology-list">
//           {methodology.map((item, index) => (
//             <div className="methodology-card" key={item.title}>
//               <div className="methodology-number">
//                 {String(index + 1).padStart(2, "0")}
//               </div>

//               <div>
//                 <h3>{item.title}</h3>
//                 <p>{item.description}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="action-box">
//           <strong>Target definition</strong>
//           <p>
//             Class 1 = Order Item Profit Ratio less than zero.
//             This represents negative-profit transaction risk.
//           </p>
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // TRANSACTIONS PAGE
//   // ----------------------------------------------------

//   function renderTransactions() {
//     return (
//       <section className="card page-card">
//         <div className="eyebrow">TRANSACTION MONITORING</div>
//         <h2>Transaction Monitoring</h2>

//         <p className="muted">
//           The current backend integration provides scenario
//           prediction through the /predict endpoint. A transaction
//           history endpoint has not yet been connected.
//         </p>

//         <div className="transaction-placeholder">
//           <div className="empty-icon">
//             <Truck size={28} />
//           </div>

//           <h3>Transaction records API required</h3>

//           <p>
//             Once a transaction-list endpoint is available,
//             this page can display transaction IDs, predicted
//             risk, probability and monitoring status.
//           </p>

//           <button
//             className="primary-btn"
//             onClick={() => setActivePage("simulator")}
//           >
//             Open Risk Simulator
//             <ArrowUpRight size={17} />
//           </button>
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // PAGE ROUTER
//   // ----------------------------------------------------

//   function renderActivePage() {
//     switch (activePage) {
//       case "simulator":
//         return renderSimulator();

//       case "comparison":
//         return renderComparison();

//       case "insights":
//         return renderInsights();

//       case "transactions":
//         return renderTransactions();

//       case "overview":
//       default:
//         return renderOverview();
//     }
//   }

//   const currentPage = pageDetails[activePage];

//   // ----------------------------------------------------
//   // MAIN LAYOUT
//   // ----------------------------------------------------

//   return (
//     <div className="app-shell">
//       <aside className="sidebar">
//         <div className="brand">
//           <div className="brand-mark">
//             <Boxes size={22} />
//           </div>

//           <div>
//             <strong>
//               FMCG<span> Intelligence</span>
//             </strong>
//             <small>SUPPLY CHAIN ANALYTICS</small>
//           </div>
//         </div>

//         <div className="side-label">WORKSPACE</div>

//         <nav className="sidebar-navigation">
//           {NAVIGATION.map(({ id, label, icon: Icon }) => (
//             <button
//               type="button"
//               key={id}
//               className={`nav-item ${
//                 activePage === id ? "active" : ""
//               }`}
//               onClick={() => setActivePage(id)}
//             >
//               <Icon size={17} />
//               <span>{label}</span>
//             </button>
//           ))}
//         </nav>

//         <div className="sidebar-bottom">
//           <div className="status-dot" />
//           <span>Research prototype</span>
//         </div>
//       </aside>

//       <main className="main-content">
//         <header className="topbar">
//           <div>
//             <div className="eyebrow">{currentPage.eyebrow}</div>
//             <h1>{currentPage.title}</h1>
//             <p>{currentPage.description}</p>
//           </div>

//           <button
//             className="secondary-btn"
//             onClick={checkApi}
//             disabled={apiChecking}
//           >
//             <RefreshCw
//               size={15}
//               className={apiChecking ? "spin" : ""}
//             />
//             {apiChecking ? "Checking..." : "Check API"}
//           </button>
//         </header>

//         <div className="api-strip">
//           <span className="status-dot" />
//           <span>Backend: {apiStatus}</span>
//           <span className="api-url">{API_URL}</span>
//         </div>

//         {renderActivePage()}

//         <footer>
//           <span>
//             FMCG Financial Risk Intelligence · Research prototype
//           </span>

//           <span>
//             Negative-profit classification proxy · Not a verified loss estimate
//           </span>
//         </footer>
//       </main>
//     </div>
//   );
// }
// ------------- second code


// import { useEffect, useState } from "react";
// import {
//   Activity,
//   AlertTriangle,
//   ArrowUpRight,
//   BrainCircuit,
//   Boxes,
//   ChartNoAxesCombined,
//   CheckCircle2,
//   CircleHelp,
//   Gauge,
//   GitCompareArrows,
//   RefreshCw,
//   Truck,
//   Target,
//   TrendingUp,
// } from "lucide-react";

// const API_URL = (
//   import.meta.env.VITE_API_URL ||
//   "https://fmcg-financial-risk-intelligence.onrender.com"
// ).replace(/\/$/, "");

// const NAVIGATION = [
//   { id: "overview", label: "Overview", icon: Gauge },
//   { id: "simulator", label: "Risk Simulator", icon: Activity },
//   { id: "comparison", label: "Model Comparison", icon: GitCompareArrows },
//   { id: "insights", label: "Model Insights", icon: BrainCircuit },
//   { id: "transactions", label: "Transactions", icon: Truck },
// ];

// const MODEL_NAMES = [
//   "Logistic Regression",
//   "Decision Tree",
//   "Random Forest",
//   "Conventional XGBoost",
//   "Proposed Cost-Sensitive XGBoost",
// ];

// function Metric({ label, value, detail, icon: Icon, tone = "blue" }) {
//   return (
//     <div className="metric card">
//       <div className={`metric-icon ${tone}`}>
//         <Icon size={19} />
//       </div>
//       <div className="metric-label">{label}</div>
//       <div className="metric-value">{value}</div>
//       <div className="metric-detail">{detail}</div>
//     </div>
//   );
// }

// function PageHeading({ eyebrow, title, description }) {
//   return (
//     <div className="page-heading">
//       <div className="eyebrow">{eyebrow}</div>
//       <h2>{title}</h2>
//       <p className="muted">{description}</p>
//     </div>
//   );
// }

// function formatPercent(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return `${(Number(value) * 100).toFixed(2)}%`;
// }

// function formatNumber(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return Number(value).toLocaleString("en-IN", {
//     maximumFractionDigits: 2,
//   });
// }

// function normalizeModel(model) {
//   const algorithm =
//     model.algorithm || model.name || "Unnamed algorithm";

//   return {
//     ...model,
//     algorithm,
//     proposed:
//       model.proposed === true ||
//       algorithm.toLowerCase().includes("proposed cost-sensitive"),
//   };
// }

// export default function App() {
//   // ----------------------------------------------------
//   // PAGE NAVIGATION
//   // ----------------------------------------------------

//   const [activePage, setActivePage] = useState("overview");

//   // ----------------------------------------------------
//   // BACKEND STATUS
//   // ----------------------------------------------------

//   const [apiStatus, setApiStatus] = useState("Not checked");
//   const [apiChecking, setApiChecking] = useState(false);

//   // ----------------------------------------------------
//   // RISK SIMULATOR
//   // ----------------------------------------------------

//   const [delay, setDelay] = useState(3);
//   const [quantity, setQuantity] = useState(5);
//   const [shipping, setShipping] = useState("Standard Class");

//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [predictionError, setPredictionError] = useState("");

//   // ----------------------------------------------------
//   // MODEL COMPARISON
//   // ----------------------------------------------------

//   const [comparison, setComparison] = useState([]);
//   const [comparisonLoading, setComparisonLoading] = useState(false);
//   const [comparisonError, setComparisonError] = useState("");
//   const [comparisonLoaded, setComparisonLoaded] = useState(false);

//   // ----------------------------------------------------
//   // PAGE DETAILS
//   // ----------------------------------------------------

//   const pageDetails = {
//     overview: {
//       eyebrow: "SUPPLY CHAIN / FINANCIAL PROTECTION",
//       title: "Financial Risk Intelligence",
//       description:
//         "Predict operational risk before it becomes a financial surprise.",
//     },

//     simulator: {
//       eyebrow: "WHAT-IF ANALYSIS",
//       title: "Risk Simulator",
//       description:
//         "Evaluate a transaction scenario using the trained prediction model.",
//     },

//     comparison: {
//       eyebrow: "ALGORITHM EVALUATION",
//       title: "Model Comparison",
//       description:
//         "Compare the five machine learning algorithms using actual evaluation results.",
//     },

//     insights: {
//       eyebrow: "FMCG FINANCIAL RISK ANALYTICS",
//       title: "Model Insights",
//       description:
//         "Interpret recall, decision threshold and model performance for negative-profit risk screening in Fast-Moving Consumer Goods supply chains.",
//     },

//     transactions: {
//       eyebrow: "TRANSACTION MONITORING",
//       title: "Transactions",
//       description:
//         "Transaction-level monitoring and prediction workflow.",
//     },
//   };

//   // ----------------------------------------------------
//   // LOAD MODEL COMPARISON RESULTS
//   // ----------------------------------------------------

//   async function loadComparison() {
//     setComparisonLoading(true);
//     setComparisonError("");

//     try {
//       const response = await fetch(`${API_URL}/model-comparison`);

//       if (!response.ok) {
//         let message = "Unable to load model comparison results.";

//         try {
//           const errorData = await response.json();
//           message = errorData.detail || message;
//         } catch {
//           // Use default error message.
//         }

//         throw new Error(message);
//       }

//       const data = await response.json();

//       if (!Array.isArray(data.models)) {
//         throw new Error(
//           "Invalid API response: expected a models array."
//         );
//       }

//       const models = data.models.map(normalizeModel);

//       setComparison(models);
//       setComparisonLoaded(true);
//     } catch (error) {
//       setComparisonError(error.message);
//       setComparison([]);
//       setComparisonLoaded(false);
//     } finally {
//       setComparisonLoading(false);
//     }
//   }

//   useEffect(() => {
//     if (
//       (activePage === "comparison" || activePage === "insights") &&
//       !comparisonLoaded
//     ) {
//       loadComparison();
//     }
//   }, [activePage, comparisonLoaded]);

//   // ----------------------------------------------------
//   // CHECK BACKEND
//   // ----------------------------------------------------

//   async function checkApi() {
//     setApiChecking(true);

//     try {
//       const response = await fetch(`${API_URL}/health`);

//       if (!response.ok) {
//         throw new Error("Health check failed");
//       }

//       const data = await response.json();

//       setApiStatus(
//         data.model_loaded
//           ? "Connected · Model loaded"
//           : "Connected · Model status unavailable"
//       );
//     } catch {
//       setApiStatus("Backend unavailable");
//     } finally {
//       setApiChecking(false);
//     }
//   }

//   // ----------------------------------------------------
//   // PREDICTION
//   // ----------------------------------------------------

//   async function predict() {
//     setLoading(true);
//     setPredictionError("");
//     setResult(null);

//     try {
//       const response = await fetch(`${API_URL}/predict`, {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           days_for_shipment_scheduled: Number(delay),
//           order_item_quantity: Number(quantity),
//           shipping_mode: shipping,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           data.detail || "Prediction request failed."
//         );
//       }

//       setResult(data);
//     } catch (error) {
//       setPredictionError(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ----------------------------------------------------
//   // COMPARISON HELPERS
//   // ----------------------------------------------------

//   // V2 training ranks algorithms by validation PR-AUC.
//   // Do not use test-set results to select the best model.

//   const bestModel =
//     comparison.length > 0
//       ? comparison.reduce((best, current) => {
//           const bestScore = Number(best.validation_pr_auc ?? -1);
//           const currentScore = Number(current.validation_pr_auc ?? -1);

//           return currentScore > bestScore ? current : best;
//         })
//       : null;

//   // ----------------------------------------------------
//   // OVERVIEW PAGE
//   // ----------------------------------------------------

//   function renderOverview() {
//     return (
//       <>
//         <section className="metrics-grid">
//           <Metric
//             label="Benchmark transactions"
//             value="180,519"
//             detail="DataCo benchmark dataset"
//             icon={Boxes}
//           />

//           <Metric
//             label="Prediction engine"
//             value="XGBoost"
//             detail="Cost-sensitive weighted loss"
//             icon={BrainCircuit}
//             tone="purple"
//           />

//           <Metric
//             label="Evaluation models"
//             value="05"
//             detail="Comparative ML algorithms"
//             icon={GitCompareArrows}
//             tone="green"
//           />

//           <Metric
//             label="Risk monitoring"
//             value="Live demo"
//             detail="API-based scenario prediction"
//             icon={AlertTriangle}
//             tone="orange"
//           />
//         </section>

//         <section className="card overview-hero">
//           <div className="eyebrow">PROJECT OVERVIEW</div>

//           <h2>
//             Predicting Operational Cost Variances and Margin Compression
//           </h2>

//           <p>
//             A machine learning framework for identifying transactions
//             with negative profit ratios using operational and
//             supply-chain features.
//           </p>

//           <div className="overview-actions">
//             <button
//               className="primary-btn"
//               onClick={() => setActivePage("simulator")}
//             >
//               Open Risk Simulator
//               <ArrowUpRight size={17} />
//             </button>

//             <button
//               className="secondary-btn"
//               onClick={() => setActivePage("comparison")}
//             >
//               Compare Algorithms
//             </button>
//           </div>
//         </section>

//         <section className="bottom-grid">
//           <div className="card research-card">
//             <div className="eyebrow">RESEARCH OBJECTIVE</div>
//             <h2>Financial risk prediction</h2>

//             <div className="pipeline-item">
//               <span>01</span>
//               Identify negative-profit transactions
//             </div>

//             <div className="pipeline-item">
//               <span>02</span>
//               Control false-negative classification cost
//             </div>

//             <div className="pipeline-item">
//               <span>03</span>
//               Optimize the decision threshold
//             </div>

//             <div className="pipeline-item">
//               <span>04</span>
//               Compare conventional and proposed models
//             </div>
//           </div>

//           <div className="card research-card">
//             <div className="eyebrow">QUICK ACCESS</div>
//             <h2>Project modules</h2>

//             {NAVIGATION.slice(1).map((item) => {
//               const Icon = item.icon;

//               return (
//                 <button
//                   className="quick-link"
//                   key={item.id}
//                   onClick={() => setActivePage(item.id)}
//                 >
//                   <Icon size={17} />
//                   {item.label}
//                   <ArrowUpRight size={15} />
//                 </button>
//               );
//             })}
//           </div>
//         </section>
//       </>
//     );
//   }

//   // ----------------------------------------------------
//   // RISK SIMULATOR PAGE
//   // ----------------------------------------------------

//   function renderSimulator() {
//     const probability = Number(result?.risk_probability);

//     const validProbability = Number.isFinite(probability)
//       ? Math.max(0, Math.min(1, probability))
//       : null;

//     const riskPercent =
//       validProbability === null
//         ? "—"
//         : (validProbability * 100).toFixed(1);

//     const riskClass =
//       String(result?.risk_category || "")
//         .toLowerCase()
//         .replace(/\s+/g, "-") || "";

//     return (
//       <section className="content-grid">
//         <div className="card simulator">
//           <div className="section-heading">
//             <div>
//               <div className="eyebrow">WHAT-IF ANALYSIS</div>
//               <h2>Transaction risk simulator</h2>
//             </div>

//             <span className="pill">Interactive</span>
//           </div>

//           <p className="muted">
//             Adjust operational inputs and request a prediction from
//             the trained backend model.
//           </p>

//           <div className="control">
//             <div className="control-head">
//               <label>Scheduled shipping days</label>
//               <strong>{delay} days</strong>
//             </div>

//             <input
//               type="range"
//               min="0"
//               max="15"
//               value={delay}
//               onChange={(event) =>
//                 setDelay(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>0 days</span>
//               <span>15 days</span>
//             </div>
//           </div>

//           <div className="control">
//             <div className="control-head">
//               <label>Order item quantity</label>
//               <strong>{quantity} units</strong>
//             </div>

//             <input
//               type="range"
//               min="1"
//               max="50"
//               value={quantity}
//               onChange={(event) =>
//                 setQuantity(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>1 unit</span>
//               <span>50 units</span>
//             </div>
//           </div>

//           <div className="control">
//             <label>Shipping mode</label>

//             <select
//               value={shipping}
//               onChange={(event) => setShipping(event.target.value)}
//             >
//               <option>Standard Class</option>
//               <option>Second Class</option>
//               <option>First Class</option>
//               <option>Same Day</option>
//             </select>
//           </div>

//           <button
//             className="primary-btn"
//             onClick={predict}
//             disabled={loading}
//           >
//             {loading ? "Running model..." : "Predict financial risk"}
//             <ArrowUpRight size={17} />
//           </button>

//           {predictionError && (
//             <div className="error-box">
//               <AlertTriangle size={17} />
//               {predictionError}
//             </div>
//           )}

//           <div className="hint">
//             <CircleHelp size={15} />
//             Unspecified model features use training-set reference
//             defaults in this demonstration.
//           </div>
//         </div>

//         <div className="card result-card">
//           <div className="eyebrow">MODEL OUTPUT</div>
//           <h2>Predicted transaction risk</h2>

//           {!result ? (
//             <div className="empty-state">
//               <div className="empty-icon">
//                 <BrainCircuit size={30} />
//               </div>

//               <strong>Awaiting prediction</strong>

//               <p>
//                 Adjust the transaction inputs and run the model
//                 to view its risk estimate.
//               </p>
//             </div>
//           ) : (
//             <>
//               <div className={`risk-number ${riskClass}`}>
//                 {riskPercent}
//                 <small>%</small>
//               </div>

//               <div className={`risk-pill ${riskClass}`}>
//                 {result.risk_category || "Risk category unavailable"}
//               </div>

//               <div className="prob-track">
//                 <div
//                   style={{
//                     width:
//                       validProbability === null
//                         ? "0%"
//                         : `${validProbability * 100}%`,
//                   }}
//                 />
//               </div>

//               <div className="result-row">
//                 <span>Decision threshold</span>
//                 <strong>
//                   {result.threshold == null
//                     ? "—"
//                     : formatPercent(result.threshold)}
//                 </strong>
//               </div>

//               <div className="result-row">
//                 <span>Predicted class</span>
//                 <strong>
//                   {result.prediction === 1
//                     ? "Negative-profit risk"
//                     : result.prediction === 0
//                     ? "No negative-profit risk"
//                     : "—"}
//                 </strong>
//               </div>

//               <div className="action-box">
//                 <strong>Suggested action</strong>
//                 <p>
//                   {result.recommended_action ||
//                     "Review the transaction and its operational details."}
//                 </p>
//               </div>

//               {result.note && (
//                 <p className="fine-print">{result.note}</p>
//               )}
//             </>
//           )}
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL COMPARISON PAGE
//   // ----------------------------------------------------

//   function renderComparison() {
//     return (
//       <section className="card comparison-page">
//         <div className="comparison-heading">
//           <div>
//             <div className="eyebrow">ALGORITHM EVALUATION</div>
//             <h2>Machine Learning Model Comparison</h2>

//             <p className="muted">
//               Comparative evaluation of the five algorithms
//               using validation and held-out test metrics.
//             </p>
//           </div>

//           <button
//             className="secondary-btn refresh-comparison"
//             onClick={loadComparison}
//             disabled={comparisonLoading}
//           >
//             <RefreshCw
//               size={15}
//               className={comparisonLoading ? "spin" : ""}
//             />
//             Refresh results
//           </button>
//         </div>

//         {comparisonLoading && (
//           <div className="comparison-message">
//             Loading model evaluation results...
//           </div>
//         )}

//         {comparisonError && (
//           <div className="error-box comparison-error">
//             <AlertTriangle size={17} />
//             <div>
//               <strong>Unable to load comparison results</strong>
//               <p>{comparisonError}</p>
//               <p>
//                 Confirm that the backend comparison endpoint is
//                 available and that model_comparison.json exists.
//               </p>
//             </div>
//           </div>
//         )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length > 0 && (
//             <>
//               {bestModel && (
//                 <div className="best-model-card">
//                   <div className="best-model-label">
//                     <CheckCircle2 size={18} />
//                     TOP MODEL BY VALIDATION PR-AUC
//                   </div>

//                   <h3>{bestModel.algorithm}</h3>

//                   <p>
//                     Selected according to validation PR-AUC,
//                     following the V2 training methodology.
//                   </p>

//                   <div className="best-model-metrics">
//                     <div>
//                       <span>Validation PR-AUC</span>
//                       <strong>
//                         {formatPercent(bestModel.validation_pr_auc)}
//                       </strong>
//                     </div>

//                     <div>
//                       <span>Test PR-AUC</span>
//                       <strong>{formatPercent(bestModel.pr_auc)}</strong>
//                     </div>

//                     <div>
//                       <span>Test F1-score</span>
//                       <strong>{formatPercent(bestModel.f1_score)}</strong>
//                     </div>

//                     <div>
//                       <span>Expected cost</span>
//                       <strong>
//                         {formatNumber(
//                           bestModel.expected_misclassification_cost
//                         )}
//                       </strong>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <div className="comparison-section-title">
//                 <div>
//                   <div className="eyebrow">TEST SET PERFORMANCE</div>
//                   <h3>Experimental Performance Metrics</h3>
//                 </div>

//                 <span className="pill">
//                   {comparison.length} algorithms
//                 </span>
//               </div>

//               <div className="comparison-table-wrap">
//                 <table className="comparison-table">
//                   <thead>
//                     <tr>
//                       <th>Algorithm</th>
//                       <th>Accuracy</th>
//                       <th>Precision</th>
//                       <th>Recall</th>
//                       <th>F1-score</th>
//                       <th>ROC-AUC</th>
//                       <th>PR-AUC</th>
//                       <th>Threshold</th>
//                       <th>FP</th>
//                       <th>FN</th>
//                       <th>Cost</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {comparison.map((model) => (
//                       <tr
//                         key={model.algorithm}
//                         className={
//                           model.proposed ? "proposed-row" : ""
//                         }
//                       >
//                         <td className="algorithm-cell">
//                           {model.algorithm}

//                           {model.proposed && (
//                             <span className="proposed-tag">
//                               Proposed
//                             </span>
//                           )}
//                         </td>

//                         <td>{formatPercent(model.accuracy)}</td>
//                         <td>{formatPercent(model.precision)}</td>
//                         <td>{formatPercent(model.recall)}</td>
//                         <td>{formatPercent(model.f1_score)}</td>
//                         <td>{formatPercent(model.roc_auc)}</td>
//                         <td>{formatPercent(model.pr_auc)}</td>
//                         <td>{formatPercent(model.threshold)}</td>
//                         <td>{formatNumber(model.false_positives)}</td>
//                         <td>{formatNumber(model.false_negatives)}</td>
//                         <td>
//                           {formatNumber(
//                             model.expected_misclassification_cost
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>

//               <div className="comparison-section-title validation-title">
//                 <div>
//                   <div className="eyebrow">VALIDATION PERFORMANCE</div>
//                   <h3>Validation PR-AUC comparison</h3>
//                 </div>
//               </div>

//               <div className="validation-chart">
//                 {[...comparison]
//                   .sort(
//                     (a, b) =>
//                       Number(b.validation_pr_auc ?? 0) -
//                       Number(a.validation_pr_auc ?? 0)
//                   )
//                   .map((model) => {
//                     const score = Number(model.validation_pr_auc ?? 0);
//                     const width = Math.max(
//                       0,
//                       Math.min(100, score * 100)
//                     );

//                     return (
//                       <div
//                         className="validation-bar-row"
//                         key={model.algorithm}
//                       >
//                         <div className="validation-bar-label">
//                           <span>{model.algorithm}</span>
//                           <strong>{formatPercent(score)}</strong>
//                         </div>

//                         <div className="validation-track">
//                           <div
//                             className={
//                               model.proposed
//                                 ? "validation-fill proposed-fill"
//                                 : "validation-fill"
//                             }
//                             style={{ width: `${width}%` }}
//                           />
//                         </div>
//                       </div>
//                     );
//                   })}
//               </div>

//               <div className="comparison-note">
//                 <strong>Evaluation methodology</strong>

//                 <p>
//                   The V2 training pipeline uses a stratified
//                   70/15/15 train-validation-test split. Thresholds
//                   are selected using validation data. The ranking
//                   shown above uses validation PR-AUC rather than
//                   test-set performance.
//                 </p>

//                 <p>
//                   Class 1 represents a negative Order Item Profit
//                   Ratio. Expected misclassification cost uses the
//                   configured false-negative and false-positive costs.
//                 </p>
//               </div>
//             </>
//           )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length === 0 && (
//             <div className="empty-state comparison-empty">
//               <div className="empty-icon">
//                 <GitCompareArrows size={28} />
//               </div>

//               <strong>No evaluation results found</strong>

//               <p>
//                 Run the model training pipeline and check the
//                 generated model_comparison.json file.
//               </p>

//               <button
//                 className="primary-btn"
//                 onClick={loadComparison}
//               >
//                 Retry loading results
//               </button>
//             </div>
//           )}
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL INSIGHTS PAGE
//   // ----------------------------------------------------

//   function renderInsights() {
//     const proposedModel = comparison.find(
//       (model) =>
//         model.proposed === true ||
//         model.algorithm.toLowerCase().includes("proposed cost-sensitive")
//     );

//     const validModels = comparison.filter((model) =>
//       Number.isFinite(Number(model.recall))
//     );

//     const highestRecallModel = validModels.reduce(
//       (best, current) =>
//         Number(current.recall) > Number(best?.recall ?? -Infinity)
//           ? current
//           : best,
//       null
//     );

//     const highestPRAUCModel = comparison.reduce(
//       (best, current) =>
//         Number(current.pr_auc ?? -Infinity) >
//         Number(best?.pr_auc ?? -Infinity)
//           ? current
//           : best,
//       null
//     );

//     const lowestCostModel = comparison.reduce(
//       (best, current) =>
//         Number(current.expected_misclassification_cost ?? Infinity) <
//         Number(best?.expected_misclassification_cost ?? Infinity)
//           ? current
//           : best,
//       null
//     );

//     const methodology = [
//       {
//         title: "FMCG supply-chain risk identification",
//         description:
//           "Identify transactions associated with a negative Order Item Profit Ratio. The output can help FMCG teams prioritise orders for operational and financial review.",
//       },
//       {
//         title: "Leakage-controlled feature preparation",
//         description:
//           "Exclude target-derived, post-outcome and identifying fields so the model does not rely on information that would not be legitimately available at prediction time.",
//       },
//       {
//         title: "Stratified dataset splitting",
//         description:
//           "Use separate training, validation and test partitions in a 70/15/15 ratio. Validation data is used for threshold selection and model selection; test data is reserved for final evaluation.",
//       },
//       {
//         title: "Cost-sensitive learning",
//         description:
//           "Increase the learning emphasis on negative-profit transactions because missing a potentially loss-making transaction may be more costly than raising an alert that later proves unnecessary.",
//       },
//       {
//         title: "Decision threshold optimisation",
//         description:
//           "Choose a probability cut-off using validation-set misclassification cost. A threshold is a decision rule, not a performance score; changing it affects false positives and false negatives.",
//       },
//       {
//         title: "Comparative model evaluation",
//         description:
//           "Compare Logistic Regression, Decision Tree, Random Forest, Conventional XGBoost and Proposed Cost-Sensitive XGBoost using common evaluation measures.",
//       },
//     ];

//     return (
//       <section className="card page-card">
//         <div className="eyebrow">FMCG FINANCIAL RISK ANALYTICS</div>
//         <h2>Model Insights and Business Interpretation</h2>

//         <p className="muted">
//           FMCG stands for Fast-Moving Consumer Goods. FMCG businesses manage
//           frequent orders, inventory movement, fulfilment and distribution.
//           This project uses machine learning to screen supply-chain
//           transactions for a negative profit ratio, helping teams identify
//           transactions that may require closer financial and operational review.
//         </p>

//         {comparisonLoading && (
//           <div className="comparison-message">
//             Loading model results for the insights page...
//           </div>
//         )}

//         {comparisonError && (
//           <div className="error-box comparison-error">
//             <AlertTriangle size={17} />
//             <div>
//               <strong>Model results are currently unavailable</strong>
//               <p>{comparisonError}</p>
//               <button className="primary-btn" onClick={loadComparison}>
//                 Retry loading results
//               </button>
//             </div>
//           </div>
//         )}

//         {proposedModel ? (
//           <>
//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">PROPOSED COST-SENSITIVE XGBOOST</div>
//                 <h3>Key Screening Parameters</h3>
//               </div>
//               <span className="pill">Proposed model</span>
//             </div>

//             <div className="metrics-grid">
//               <Metric
//                 label="Recall"
//                 value={formatPercent(proposedModel.recall)}
//                 detail="Share of negative-profit cases detected"
//                 icon={Target}
//                 tone="green"
//               />
//               <Metric
//                 label="Decision threshold"
//                 value={formatPercent(proposedModel.threshold)}
//                 detail="Probability cut-off used for classification"
//                 icon={Gauge}
//                 tone="purple"
//               />
//               <Metric
//                 label="False negatives"
//                 value={formatNumber(proposedModel.false_negatives)}
//                 detail="Negative-profit cases missed"
//                 icon={AlertTriangle}
//                 tone="orange"
//               />
//               <Metric
//                 label="False positives"
//                 value={formatNumber(proposedModel.false_positives)}
//                 detail="Alerts requiring verification"
//                 icon={Activity}
//                 tone="blue"
//               />
//             </div>

//             <div className="action-box">
//               <strong>What the recall value means for FMCG operations</strong>
//               <p>
//                 The proposed model's recall is {formatPercent(proposedModel.recall)}.
//                 Recall measures the proportion of actual negative-profit
//                 transactions that the model successfully identifies. A high
//                 recall is useful when the business wants to reduce the number
//                 of potential margin-risk transactions that go unnoticed.
//               </p>
//               <p>
//                 However, recall does not indicate how many alerts are correct.
//                 Review precision and false-positive volume as well before
//                 assigning staff or taking operational action.
//               </p>
//             </div>

//             <div className="action-box">
//               <strong>How to interpret the selected threshold</strong>
//               <p>
//                 The selected threshold is {formatPercent(proposedModel.threshold)}.
//                 A transaction is classified as negative-profit risk when its
//                 predicted probability meets or exceeds this cut-off. The
//                 threshold was selected using validation-set error costs and
//                 then evaluated on held-out test data.
//               </p>
//               <p>
//                 A higher threshold is not automatically better. Raising it
//                 generally reduces the number of positive alerts but can miss
//                 more negative-profit cases; lowering it can detect more cases
//                 but may increase false alerts. The preferred operating point
//                 depends on the business cost of each type of error.
//               </p>
//             </div>

//             <div className="action-box">
//               <strong>FMCG intervention recommendation</strong>
//               <p>
//                 Use the model as an early-warning screening tool. Prioritise
//                 flagged transactions for review of fulfilment delays, order
//                 quantities, shipping mode, inventory handling and related
//                 operational costs. Confirm the underlying business situation
//                 before changing supplier, pricing, logistics or fulfilment
//                 decisions.
//               </p>
//             </div>

//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">ERROR ANALYSIS</div>
//                 <h3>Operational Trade-off</h3>
//               </div>
//             </div>

//             <div className="methodology-list">
//               <div className="methodology-card">
//                 <div className="methodology-number">01</div>
//                 <div>
//                   <h3>Missed negative-profit transactions</h3>
//                   <p>
//                     The proposed model reports {formatNumber(proposedModel.false_negatives)}
//                     {" "}false negatives. These are actual negative-profit
//                     transactions that were not flagged by the model. FMCG
//                     teams may use this measure to assess the risk of
//                     undetected margin pressure.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">02</div>
//                 <div>
//                   <h3>Alerts requiring verification</h3>
//                   <p>
//                     The proposed model reports {formatNumber(proposedModel.false_positives)}
//                     {" "}false positives. These transactions are flagged by
//                     the model but do not belong to the negative-profit class
//                     in the test labels. They create a review workload and
//                     should not be treated as confirmed losses.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">03</div>
//                 <div>
//                   <h3>Weighted misclassification cost</h3>
//                   <p>
//                     The proposed model's reported weighted error cost is{" "}
//                     {formatNumber(proposedModel.expected_misclassification_cost)}.
//                     This is calculated from configured false-negative and
//                     false-positive weights. It is a comparative cost score,
//                     not a directly measured monetary loss unless those
//                     weights are calibrated to actual FMCG business costs.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </>
//         ) : (
//           !comparisonLoading && !comparisonError && (
//             <div className="comparison-message">
//               Proposed Cost-Sensitive XGBoost was not found in the API
//               response. Check that model_comparison.json includes the
//               proposed model and its metrics.
//             </div>
//           )
//         )}

//         {comparison.length > 0 && (
//           <>
//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">CROSS-MODEL EVALUATION</div>
//                 <h3>How the algorithms compare</h3>
//               </div>
//             </div>

//             <div className="methodology-list">
//               <div className="methodology-card">
//                 <div className="methodology-number">01</div>
//                 <div>
//                   <h3>Highest recall</h3>
//                   <p>
//                     {highestRecallModel?.algorithm || "Not available"} has the
//                     highest reported recall
//                     {highestRecallModel
//                       ? ` of ${formatPercent(highestRecallModel.recall)}`
//                       : ""}. This comparison identifies the model that
//                     detects the largest share of negative-profit cases at
//                     its selected threshold.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">02</div>
//                 <div>
//                   <h3>Highest test PR-AUC</h3>
//                   <p>
//                     {highestPRAUCModel?.algorithm || "Not available"} has the
//                     highest test PR-AUC
//                     {highestPRAUCModel
//                       ? ` of ${formatPercent(highestPRAUCModel.pr_auc)}`
//                       : ""}. PR-AUC summarises the precision-recall trade-off
//                     across probability cut-offs and is useful when the
//                     positive class is less common.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">03</div>
//                 <div>
//                   <h3>Lowest weighted error cost</h3>
//                   <p>
//                     {lowestCostModel?.algorithm || "Not available"} has the
//                     lowest reported weighted misclassification cost
//                     {lowestCostModel
//                       ? ` of ${formatNumber(lowestCostModel.expected_misclassification_cost)}`
//                       : ""}. This helps compare the consequences of false
//                     negatives and false positives under the configured
//                     error-cost weights.
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="action-box">
//               <strong>Recommended FMCG risk-management approach</strong>
//               <p>
//                 Use recall to understand how effectively potential
//                 negative-profit transactions are detected, threshold to
//                 define the alerting rule, PR-AUC to compare ranking quality,
//                 and weighted error cost to assess the configured error
//                 trade-off. No single metric should determine deployment
//                 readiness on its own.
//               </p>
//             </div>
//           </>
//         )}

//         <div className="comparison-section-title">
//           <div>
//             <div className="eyebrow">RESEARCH METHODOLOGY</div>
//             <h3>Model Development Pipeline</h3>
//           </div>
//         </div>

//         <div className="methodology-list">
//           {methodology.map((item, index) => (
//             <div className="methodology-card" key={item.title}>
//               <div className="methodology-number">
//                 {String(index + 1).padStart(2, "0")}
//               </div>
//               <div>
//                 <h3>{item.title}</h3>
//                 <p>{item.description}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="action-box">
//           <strong>Target definition</strong>
//           <p>
//             Class 1 = Order Item Profit Ratio less than zero. This is the
//             project's proxy label for a negative-profit transaction; it
//             should not be interpreted as a verified absolute monetary loss.
//           </p>
//         </div>

//         <p className="fine-print">
//           Dataset limitation: the DataCo Smart Supply Chain Dataset is a
//           general supply-chain benchmark, not an FMCG-only corporate dataset.
//           Findings should be treated as benchmark evidence and validated
//           using organisation-specific FMCG data before operational use.
//         </p>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // TRANSACTIONS PAGE
//   // ----------------------------------------------------

//   function renderTransactions() {
//     return (
//       <section className="card page-card">
//         <div className="eyebrow">TRANSACTION MONITORING</div>
//         <h2>Transaction Monitoring</h2>

//         <p className="muted">
//           The current backend integration provides scenario
//           prediction through the /predict endpoint. A transaction
//           history endpoint has not yet been connected.
//         </p>

//         <div className="transaction-placeholder">
//           <div className="empty-icon">
//             <Truck size={28} />
//           </div>

//           <h3>Transaction records API required</h3>

//           <p>
//             Once a transaction-list endpoint is available,
//             this page can display transaction IDs, predicted
//             risk, probability and monitoring status.
//           </p>

//           <button
//             className="primary-btn"
//             onClick={() => setActivePage("simulator")}
//           >
//             Open Risk Simulator
//             <ArrowUpRight size={17} />
//           </button>
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // PAGE ROUTER
//   // ----------------------------------------------------

//   function renderActivePage() {
//     switch (activePage) {
//       case "simulator":
//         return renderSimulator();

//       case "comparison":
//         return renderComparison();

//       case "insights":
//         return renderInsights();

//       case "transactions":
//         return renderTransactions();

//       case "overview":
//       default:
//         return renderOverview();
//     }
//   }

//   const currentPage = pageDetails[activePage];

//   // ----------------------------------------------------
//   // MAIN LAYOUT
//   // ----------------------------------------------------

//   return (
//     <div className="app-shell">
//       <aside className="sidebar">
//         <div className="brand">
//           <div className="brand-mark">
//             <Boxes size={22} />
//           </div>

//           <div>
//             <strong>
//               FMCG<span> Intelligence</span>
//             </strong>
//             <small>SUPPLY CHAIN ANALYTICS</small>
//           </div>
//         </div>

//         <div className="side-label">WORKSPACE</div>

//         <nav className="sidebar-navigation">
//           {NAVIGATION.map(({ id, label, icon: Icon }) => (
//             <button
//               type="button"
//               key={id}
//               className={`nav-item ${
//                 activePage === id ? "active" : ""
//               }`}
//               onClick={() => setActivePage(id)}
//             >
//               <Icon size={17} />
//               <span>{label}</span>
//             </button>
//           ))}
//         </nav>

//         <div className="sidebar-bottom">
//           <div className="status-dot" />
//           <span>Research prototype</span>
//         </div>
//       </aside>

//       <main className="main-content">
//         <header className="topbar">
//           <div>
//             <div className="eyebrow">{currentPage.eyebrow}</div>
//             <h1>{currentPage.title}</h1>
//             <p>{currentPage.description}</p>
//           </div>

//           <button
//             className="secondary-btn"
//             onClick={checkApi}
//             disabled={apiChecking}
//           >
//             <RefreshCw
//               size={15}
//               className={apiChecking ? "spin" : ""}
//             />
//             {apiChecking ? "Checking..." : "Check API"}
//           </button>
//         </header>

//         <div className="api-strip">
//           <span className="status-dot" />
//           <span>Backend: {apiStatus}</span>
//           <span className="api-url">{API_URL}</span>
//         </div>

//         {renderActivePage()}

//         <footer>
//           <span>
//             FMCG Financial Risk Intelligence · Research prototype
//           </span>

//           <span>
//             Negative-profit classification proxy · Not a verified loss estimate
//           </span>
//         </footer>
//       </main>
//     </div>
//   );
// }
// --------------third code


// import { useEffect, useState } from "react";
// import {
//   Activity,
//   AlertTriangle,
//   ArrowUpRight,
//   BrainCircuit,
//   Boxes,
//   ChartNoAxesCombined,
//   CheckCircle2,
//   CircleHelp,
//   Gauge,
//   GitCompareArrows,
//   RefreshCw,
//   Truck,
//   Target,
//   TrendingUp,
// } from "lucide-react";

// const API_URL = (
//   import.meta.env.VITE_API_URL ||
//   "https://fmcg-financial-risk-intelligence.onrender.com"
// ).replace(/\/$/, "");

// const NAVIGATION = [
//   { id: "overview", label: "Overview", icon: Gauge },
//   { id: "simulator", label: "Risk Simulator", icon: Activity },
//   { id: "comparison", label: "Model Comparison", icon: GitCompareArrows },
//   { id: "insights", label: "Model Insights", icon: BrainCircuit },
//   { id: "transactions", label: "Transactions", icon: Truck },
// ];

// const MODEL_NAMES = [
//   "Logistic Regression",
//   "Decision Tree",
//   "Random Forest",
//   "Conventional XGBoost",
//   "Proposed Cost-Sensitive XGBoost",
// ];

// function Metric({ label, value, detail, icon: Icon, tone = "blue" }) {
//   return (
//     <div className="metric card">
//       <div className={`metric-icon ${tone}`}>
//         <Icon size={19} />
//       </div>
//       <div className="metric-label">{label}</div>
//       <div className="metric-value">{value}</div>
//       <div className="metric-detail">{detail}</div>
//     </div>
//   );
// }

// function PageHeading({ eyebrow, title, description }) {
//   return (
//     <div className="page-heading">
//       <div className="eyebrow">{eyebrow}</div>
//       <h2>{title}</h2>
//       <p className="muted">{description}</p>
//     </div>
//   );
// }

// function formatPercent(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return `${(Number(value) * 100).toFixed(2)}%`;
// }

// function formatNumber(value) {
//   if (value === null || value === undefined || !Number.isFinite(Number(value))) {
//     return "—";
//   }

//   return Number(value).toLocaleString("en-IN", {
//     maximumFractionDigits: 2,
//   });
// }

// function normalizeModel(model) {
//   const algorithm =
//     model.algorithm || model.name || "Unnamed algorithm";

//   return {
//     ...model,
//     algorithm,
//     proposed:
//       model.proposed === true ||
//       algorithm.toLowerCase().includes("proposed cost-sensitive"),
//   };
// }

// export default function App() {
//   // ----------------------------------------------------
//   // PAGE NAVIGATION
//   // ----------------------------------------------------

//   const [activePage, setActivePage] = useState("overview");

//   // ----------------------------------------------------
//   // BACKEND STATUS
//   // ----------------------------------------------------

//   const [apiStatus, setApiStatus] = useState("Not checked");
//   const [apiChecking, setApiChecking] = useState(false);

//   // ----------------------------------------------------
//   // RISK SIMULATOR
//   // ----------------------------------------------------

//   const [delay, setDelay] = useState(3);
//   const [quantity, setQuantity] = useState(5);
//   const [shipping, setShipping] = useState("Standard Class");

//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [predictionError, setPredictionError] = useState("");

//   // ----------------------------------------------------
//   // MODEL COMPARISON
//   // ----------------------------------------------------

//   const [comparison, setComparison] = useState([]);
//   const [comparisonLoading, setComparisonLoading] = useState(false);
//   const [comparisonError, setComparisonError] = useState("");
//   const [comparisonLoaded, setComparisonLoaded] = useState(false);

//   // ----------------------------------------------------
//   // PAGE DETAILS
//   // ----------------------------------------------------

//   const pageDetails = {
//     overview: {
//       eyebrow: "SUPPLY CHAIN / FINANCIAL PROTECTION",
//       title: "Financial Risk Intelligence",
//       description:
//         "Predict operational risk before it becomes a financial surprise.",
//     },

//     simulator: {
//       eyebrow: "WHAT-IF ANALYSIS",
//       title: "Risk Simulator",
//       description:
//         "Evaluate a transaction scenario using the trained prediction model.",
//     },

//     comparison: {
//       eyebrow: "ALGORITHM EVALUATION",
//       title: "Model Comparison",
//       description:
//         "Compare the five machine learning algorithms using actual evaluation results.",
//     },

//     insights: {
//       eyebrow: "FMCG FINANCIAL RISK ANALYTICS",
//       title: "Model Insights",
//       description:
//         "Interpret recall, decision threshold and model performance for negative-profit risk screening in Fast-Moving Consumer Goods supply chains.",
//     },

//     transactions: {
//       eyebrow: "TRANSACTION MONITORING",
//       title: "Transactions",
//       description:
//         "Transaction-level monitoring and prediction workflow.",
//     },
//   };

//   // ----------------------------------------------------
//   // LOAD MODEL COMPARISON RESULTS
//   // ----------------------------------------------------

//   async function loadComparison() {
//     setComparisonLoading(true);
//     setComparisonError("");

//     try {
//       const response = await fetch(`${API_URL}/model-comparison`);

//       if (!response.ok) {
//         let message = "Unable to load model comparison results.";

//         try {
//           const errorData = await response.json();
//           message = errorData.detail || message;
//         } catch {
//           // Use default error message.
//         }

//         throw new Error(message);
//       }

//       const data = await response.json();

//       if (!Array.isArray(data.models)) {
//         throw new Error(
//           "Invalid API response: expected a models array."
//         );
//       }

//       const models = data.models.map(normalizeModel);

//       setComparison(models);
//       setComparisonLoaded(true);
//     } catch (error) {
//       setComparisonError(error.message);
//       setComparison([]);
//       setComparisonLoaded(false);
//     } finally {
//       setComparisonLoading(false);
//     }
//   }

//   useEffect(() => {
//     if (
//       (activePage === "comparison" || activePage === "insights") &&
//       !comparisonLoaded
//     ) {
//       loadComparison();
//     }
//   }, [activePage, comparisonLoaded]);

//   // ----------------------------------------------------
//   // CHECK BACKEND
//   // ----------------------------------------------------

//   async function checkApi() {
//     setApiChecking(true);

//     try {
//       const response = await fetch(`${API_URL}/health`);

//       if (!response.ok) {
//         throw new Error("Health check failed");
//       }

//       const data = await response.json();

//       setApiStatus(
//         data.model_loaded
//           ? "Connected · Model loaded"
//           : "Connected · Model status unavailable"
//       );
//     } catch {
//       setApiStatus("Backend unavailable");
//     } finally {
//       setApiChecking(false);
//     }
//   }

//   // ----------------------------------------------------
//   // PREDICTION
//   // ----------------------------------------------------

//   async function predict() {
//     setLoading(true);
//     setPredictionError("");
//     setResult(null);

//     try {
//       const response = await fetch(`${API_URL}/predict`, {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           days_for_shipment_scheduled: Number(delay),
//           order_item_quantity: Number(quantity),
//           shipping_mode: shipping,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           data.detail || "Prediction request failed."
//         );
//       }

//       setResult(data);
//     } catch (error) {
//       setPredictionError(error.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ----------------------------------------------------
//   // COMPARISON HELPERS
//   // ----------------------------------------------------

//   // V2 training ranks algorithms by validation PR-AUC.
//   // Do not use test-set results to select the best model.

//   const bestModel =
//     comparison.length > 0
//       ? comparison.reduce((best, current) => {
//           const bestScore = Number(best.validation_pr_auc ?? -1);
//           const currentScore = Number(current.validation_pr_auc ?? -1);

//           return currentScore > bestScore ? current : best;
//         })
//       : null;

//   // ----------------------------------------------------
//   // OVERVIEW PAGE
//   // ----------------------------------------------------

//   function renderOverview() {
//     return (
//       <>
//         <section className="metrics-grid">
//           <Metric
//             label="Benchmark transactions"
//             value="180,519"
//             detail="DataCo benchmark dataset"
//             icon={Boxes}
//           />

//           <Metric
//             label="Prediction engine"
//             value="XGBoost"
//             detail="Cost-sensitive weighted loss"
//             icon={BrainCircuit}
//             tone="purple"
//           />

//           <Metric
//             label="Evaluation models"
//             value="05"
//             detail="Comparative ML algorithms"
//             icon={GitCompareArrows}
//             tone="green"
//           />

//           <Metric
//             label="Risk monitoring"
//             value="Live demo"
//             detail="API-based scenario prediction"
//             icon={AlertTriangle}
//             tone="orange"
//           />
//         </section>

//         <section className="card overview-hero">
//           <div className="eyebrow">PROJECT OVERVIEW</div>

//           <h2>
//             Predicting Operational Cost Variances and Margin Compression
//           </h2>

//           <p>
//             A machine learning framework for identifying transactions
//             with negative profit ratios using operational and
//             supply-chain features.
//           </p>

//           <div className="overview-actions">
//             <button
//               className="primary-btn"
//               onClick={() => setActivePage("simulator")}
//             >
//               Open Risk Simulator
//               <ArrowUpRight size={17} />
//             </button>

//             <button
//               className="secondary-btn"
//               onClick={() => setActivePage("comparison")}
//             >
//               Compare Algorithms
//             </button>
//           </div>
//         </section>

//         <section className="bottom-grid">
//           <div className="card research-card">
//             <div className="eyebrow">RESEARCH OBJECTIVE</div>
//             <h2>Financial risk prediction</h2>

//             <div className="pipeline-item">
//               <span>01</span>
//               Identify negative-profit transactions
//             </div>

//             <div className="pipeline-item">
//               <span>02</span>
//               Control false-negative classification cost
//             </div>

//             <div className="pipeline-item">
//               <span>03</span>
//               Optimize the decision threshold
//             </div>

//             <div className="pipeline-item">
//               <span>04</span>
//               Compare conventional and proposed models
//             </div>
//           </div>

//           <div className="card research-card">
//             <div className="eyebrow">QUICK ACCESS</div>
//             <h2>Project modules</h2>

//             {NAVIGATION.slice(1).map((item) => {
//               const Icon = item.icon;

//               return (
//                 <button
//                   className="quick-link"
//                   key={item.id}
//                   onClick={() => setActivePage(item.id)}
//                 >
//                   <Icon size={17} />
//                   {item.label}
//                   <ArrowUpRight size={15} />
//                 </button>
//               );
//             })}
//           </div>
//         </section>
//       </>
//     );
//   }

//   // ----------------------------------------------------
//   // RISK SIMULATOR PAGE
//   // ----------------------------------------------------

//   function renderSimulator() {
//     const probability = Number(result?.risk_probability);

//     const validProbability = Number.isFinite(probability)
//       ? Math.max(0, Math.min(1, probability))
//       : null;

//     const riskPercent =
//       validProbability === null
//         ? "—"
//         : (validProbability * 100).toFixed(1);

//     const riskClass =
//       String(result?.risk_category || "")
//         .toLowerCase()
//         .replace(/\s+/g, "-") || "";

//     return (
//       <section className="content-grid">
//         <div className="card simulator">
//           <div className="section-heading">
//             <div>
//               <div className="eyebrow">WHAT-IF ANALYSIS</div>
//               <h2>Transaction risk simulator</h2>
//             </div>

//             <span className="pill">Interactive</span>
//           </div>

//           <p className="muted">
//             Adjust operational inputs and request a prediction from
//             the trained backend model.
//           </p>

//           <div className="control">
//             <div className="control-head">
//               <label>Scheduled shipping days</label>
//               <strong>{delay} days</strong>
//             </div>

//             <input
//               type="range"
//               min="0"
//               max="15"
//               value={delay}
//               onChange={(event) =>
//                 setDelay(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>0 days</span>
//               <span>15 days</span>
//             </div>
//           </div>

//           <div className="control">
//             <div className="control-head">
//               <label>Order item quantity</label>
//               <strong>{quantity} units</strong>
//             </div>

//             <input
//               type="range"
//               min="1"
//               max="50"
//               value={quantity}
//               onChange={(event) =>
//                 setQuantity(Number(event.target.value))
//               }
//             />

//             <div className="range-labels">
//               <span>1 unit</span>
//               <span>50 units</span>
//             </div>
//           </div>

//           <div className="control">
//             <label>Shipping mode</label>

//             <select
//               value={shipping}
//               onChange={(event) => setShipping(event.target.value)}
//             >
//               <option>Standard Class</option>
//               <option>Second Class</option>
//               <option>First Class</option>
//               <option>Same Day</option>
//             </select>
//           </div>

//           <button
//             className="primary-btn"
//             onClick={predict}
//             disabled={loading}
//           >
//             {loading ? "Running model..." : "Predict financial risk"}
//             <ArrowUpRight size={17} />
//           </button>

//           {predictionError && (
//             <div className="error-box">
//               <AlertTriangle size={17} />
//               {predictionError}
//             </div>
//           )}

//           <div className="hint">
//             <CircleHelp size={15} />
//             Unspecified model features use training-set reference
//             defaults in this demonstration.
//           </div>
//         </div>

//         <div className="card result-card">
//           <div className="eyebrow">MODEL OUTPUT</div>
//           <h2>Predicted transaction risk</h2>

//           {!result ? (
//             <div className="empty-state">
//               <div className="empty-icon">
//                 <BrainCircuit size={30} />
//               </div>

//               <strong>Awaiting prediction</strong>

//               <p>
//                 Adjust the transaction inputs and run the model
//                 to view its risk estimate.
//               </p>
//             </div>
//           ) : (
//             <>
//               <div className={`risk-number ${riskClass}`}>
//                 {riskPercent}
//                 <small>%</small>
//               </div>

//               <div className={`risk-pill ${riskClass}`}>
//                 {result.risk_category || "Risk category unavailable"}
//               </div>

//               <div className="prob-track">
//                 <div
//                   style={{
//                     width:
//                       validProbability === null
//                         ? "0%"
//                         : `${validProbability * 100}%`,
//                   }}
//                 />
//               </div>

//               <div className="result-row">
//                 <span>Decision threshold</span>
//                 <strong>
//                   {result.threshold == null
//                     ? "—"
//                     : formatPercent(result.threshold)}
//                 </strong>
//               </div>

//               <div className="result-row">
//                 <span>Predicted class</span>
//                 <strong>
//                   {result.prediction === 1
//                     ? "Negative-profit risk"
//                     : result.prediction === 0
//                     ? "No negative-profit risk"
//                     : "—"}
//                 </strong>
//               </div>

//               <div className="action-box">
//                 <strong>Suggested action</strong>
//                 <p>
//                   {result.recommended_action ||
//                     "Review the transaction and its operational details."}
//                 </p>
//               </div>

//               {result.note && (
//                 <p className="fine-print">{result.note}</p>
//               )}
//             </>
//           )}
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL COMPARISON PAGE
//   // ----------------------------------------------------

//   function renderComparison() {
//     return (
//       <section className="card comparison-page">
//         <div className="comparison-heading">
//           <div>
//             <div className="eyebrow">ALGORITHM EVALUATION</div>
//             <h2>Machine Learning Model Comparison</h2>

//             <p className="muted">
//               Comparative evaluation of the five algorithms
//               using validation and held-out test metrics.
//             </p>
//           </div>

//           <button
//             className="secondary-btn refresh-comparison"
//             onClick={loadComparison}
//             disabled={comparisonLoading}
//           >
//             <RefreshCw
//               size={15}
//               className={comparisonLoading ? "spin" : ""}
//             />
//             Refresh results
//           </button>
//         </div>

//         {comparisonLoading && (
//           <div className="comparison-message">
//             Loading model evaluation results...
//           </div>
//         )}

//         {comparisonError && (
//           <div className="error-box comparison-error">
//             <AlertTriangle size={17} />
//             <div>
//               <strong>Unable to load comparison results</strong>
//               <p>{comparisonError}</p>
//               <p>
//                 Confirm that the backend comparison endpoint is
//                 available and that model_comparison.json exists.
//               </p>
//             </div>
//           </div>
//         )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length > 0 && (
//             <>
//               {bestModel && (
//                 <div className="best-model-card">
//                   <div className="best-model-label">
//                     <CheckCircle2 size={18} />
//                     TOP MODEL BY VALIDATION PR-AUC
//                   </div>

//                   <h3>{bestModel.algorithm}</h3>

//                   <p>
//                     Selected according to validation PR-AUC,
//                     following the V2 training methodology.
//                   </p>

//                   <div className="best-model-metrics">
//                     <div>
//                       <span>Validation PR-AUC</span>
//                       <strong>
//                         {formatPercent(bestModel.validation_pr_auc)}
//                       </strong>
//                     </div>

//                     <div>
//                       <span>Test PR-AUC</span>
//                       <strong>{formatPercent(bestModel.pr_auc)}</strong>
//                     </div>

//                     <div>
//                       <span>Test F1-score</span>
//                       <strong>{formatPercent(bestModel.f1_score)}</strong>
//                     </div>

//                     <div>
//                       <span>Expected cost</span>
//                       <strong>
//                         {formatNumber(
//                           bestModel.expected_misclassification_cost
//                         )}
//                       </strong>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <div className="comparison-section-title">
//                 <div>
//                   <div className="eyebrow">TEST SET PERFORMANCE</div>
//                   <h3>Experimental Performance Metrics</h3>
//                 </div>

//                 <span className="pill">
//                   {comparison.length} algorithms
//                 </span>
//               </div>

//               <div className="comparison-table-wrap">
//                 <table className="comparison-table">
//                   <thead>
//                     <tr>
//                       <th>Algorithm</th>
//                       <th>Accuracy</th>
//                       <th>Precision</th>
//                       <th>Recall</th>
//                       <th>F1-score</th>
//                       <th>ROC-AUC</th>
//                       <th>PR-AUC</th>
//                       <th>Threshold</th>
//                       <th>FP</th>
//                       <th>FN</th>
//                       <th>Cost</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {comparison.map((model) => (
//                       <tr
//                         key={model.algorithm}
//                         className={
//                           model.proposed ? "proposed-row" : ""
//                         }
//                       >
//                         <td className="algorithm-cell">
//                           {model.algorithm}

//                           {model.proposed && (
//                             <span className="proposed-tag">
//                               Proposed
//                             </span>
//                           )}
//                         </td>

//                         <td>{formatPercent(model.accuracy)}</td>
//                         <td>{formatPercent(model.precision)}</td>
//                         <td>{formatPercent(model.recall)}</td>
//                         <td>{formatPercent(model.f1_score)}</td>
//                         <td>{formatPercent(model.roc_auc)}</td>
//                         <td>{formatPercent(model.pr_auc)}</td>
//                         <td>{formatPercent(model.threshold)}</td>
//                         <td>{formatNumber(model.false_positives)}</td>
//                         <td>{formatNumber(model.false_negatives)}</td>
//                         <td>
//                           {formatNumber(
//                             model.expected_misclassification_cost
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>

//               <div className="comparison-section-title validation-title">
//                 <div>
//                   <div className="eyebrow">VALIDATION PERFORMANCE</div>
//                   <h3>Validation PR-AUC comparison</h3>
//                 </div>
//               </div>

//               <div className="validation-chart">
//                 {[...comparison]
//                   .sort(
//                     (a, b) =>
//                       Number(b.validation_pr_auc ?? 0) -
//                       Number(a.validation_pr_auc ?? 0)
//                   )
//                   .map((model) => {
//                     const score = Number(model.validation_pr_auc ?? 0);
//                     const width = Math.max(
//                       0,
//                       Math.min(100, score * 100)
//                     );

//                     return (
//                       <div
//                         className="validation-bar-row"
//                         key={model.algorithm}
//                       >
//                         <div className="validation-bar-label">
//                           <span>{model.algorithm}</span>
//                           <strong>{formatPercent(score)}</strong>
//                         </div>

//                         <div className="validation-track">
//                           <div
//                             className={
//                               model.proposed
//                                 ? "validation-fill proposed-fill"
//                                 : "validation-fill"
//                             }
//                             style={{ width: `${width}%` }}
//                           />
//                         </div>
//                       </div>
//                     );
//                   })}
//               </div>

//               <div className="comparison-note">
//                 <strong>Evaluation methodology</strong>

//                 <p>
//                   The V2 training pipeline uses a stratified
//                   70/15/15 train-validation-test split. Thresholds
//                   are selected using validation data. The ranking
//                   shown above uses validation PR-AUC rather than
//                   test-set performance.
//                 </p>

//                 <p>
//                   Class 1 represents a negative Order Item Profit
//                   Ratio. Expected misclassification cost uses the
//                   configured false-negative and false-positive costs.
//                 </p>
//               </div>
//             </>
//           )}

//         {!comparisonLoading &&
//           !comparisonError &&
//           comparison.length === 0 && (
//             <div className="empty-state comparison-empty">
//               <div className="empty-icon">
//                 <GitCompareArrows size={28} />
//               </div>

//               <strong>No evaluation results found</strong>

//               <p>
//                 Run the model training pipeline and check the
//                 generated model_comparison.json file.
//               </p>

//               <button
//                 className="primary-btn"
//                 onClick={loadComparison}
//               >
//                 Retry loading results
//               </button>
//             </div>
//           )}
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // MODEL INSIGHTS PAGE
//   // ----------------------------------------------------

//   function renderInsights() {
//     const proposedModel = comparison.find(
//       (model) =>
//         model.proposed === true ||
//         model.algorithm.toLowerCase().includes("proposed cost-sensitive")
//     );

//     const validModels = comparison.filter((model) =>
//       Number.isFinite(Number(model.recall))
//     );

//     const highestRecallModel = validModels.reduce(
//       (best, current) =>
//         Number(current.recall) > Number(best?.recall ?? -Infinity)
//           ? current
//           : best,
//       null
//     );

//     const highestPRAUCModel = comparison.reduce(
//       (best, current) =>
//         Number(current.pr_auc ?? -Infinity) >
//         Number(best?.pr_auc ?? -Infinity)
//           ? current
//           : best,
//       null
//     );

//     const lowestCostModel = comparison.reduce(
//       (best, current) =>
//         Number(current.expected_misclassification_cost ?? Infinity) <
//         Number(best?.expected_misclassification_cost ?? Infinity)
//           ? current
//           : best,
//       null
//     );

//     // Parameter-level comparison: explain observed strengths and weaknesses
//     // using the metrics returned by the backend. Threshold is a decision rule,
//     // not a score, so it is intentionally not ranked as better/worse.
//     const metricDefinitions = [
//       {
//         key: "accuracy",
//         label: "Accuracy",
//         direction: "higher",
//         business: "Overall correctness. In an imbalanced supply-chain dataset, do not use accuracy alone to judge loss-risk detection.",
//       },
//       {
//         key: "precision",
//         label: "Precision",
//         direction: "higher",
//         business: "Higher precision means a larger share of risk alerts are genuine negative-profit transactions, reducing unnecessary review work for finance and operations teams.",
//       },
//       {
//         key: "recall",
//         label: "Recall",
//         direction: "higher",
//         business: "Higher recall means fewer actual negative-profit transactions are missed, helping FMCG teams identify more potential margin-risk orders.",
//       },
//       {
//         key: "f1_score",
//         label: "F1-score",
//         direction: "higher",
//         business: "Balances precision and recall, showing whether a model can detect loss-risk orders without generating an excessive number of incorrect alerts.",
//       },
//       {
//         key: "roc_auc",
//         label: "ROC-AUC",
//         direction: "higher",
//         business: "Measures how well the model separates negative-profit and non-negative-profit transactions across thresholds.",
//       },
//       {
//         key: "pr_auc",
//         label: "PR-AUC",
//         direction: "higher",
//         business: "Summarises precision and recall across thresholds. It is especially informative when negative-profit transactions are the minority class.",
//       },
//       {
//         key: "false_positives",
//         label: "False positives",
//         direction: "lower",
//         business: "Lower values mean fewer non-loss transactions are unnecessarily sent for manual financial review.",
//       },
//       {
//         key: "false_negatives",
//         label: "False negatives",
//         direction: "lower",
//         business: "Lower values mean fewer genuinely negative-profit transactions escape the risk-screening process.",
//       },
//       {
//         key: "expected_misclassification_cost",
//         label: "Weighted error cost",
//         direction: "lower",
//         business: "Lower values indicate a more favourable balance of missed loss-risk cases and unnecessary alerts under the configured error-cost weights.",
//       },
//     ];

//     const metricWinners = metricDefinitions.map((metric) => {
//       const available = comparison.filter((model) =>
//         Number.isFinite(Number(model[metric.key]))
//       );
//       const winner = available.reduce((best, current) => {
//         if (!best) return current;
//         const currentValue = Number(current[metric.key]);
//         const bestValue = Number(best[metric.key]);
//         return metric.direction === "higher"
//           ? currentValue > bestValue ? current : best
//           : currentValue < bestValue ? current : best;
//       }, null);
//       const weakest = available.reduce((worst, current) => {
//         if (!worst) return current;
//         const currentValue = Number(current[metric.key]);
//         const worstValue = Number(worst[metric.key]);
//         return metric.direction === "higher"
//           ? currentValue < worstValue ? current : worst
//           : currentValue > worstValue ? current : worst;
//       }, null);
//       return { ...metric, winner, weakest, available };
//     });

//     const methodology = [
//       {
//         title: "FMCG supply-chain risk identification",
//         description:
//           "Identify transactions associated with a negative Order Item Profit Ratio. The output can help FMCG teams prioritise orders for operational and financial review.",
//       },
//       {
//         title: "Leakage-controlled feature preparation",
//         description:
//           "Exclude target-derived, post-outcome and identifying fields so the model does not rely on information that would not be legitimately available at prediction time.",
//       },
//       {
//         title: "Stratified dataset splitting",
//         description:
//           "Use separate training, validation and test partitions in a 70/15/15 ratio. Validation data is used for threshold selection and model selection; test data is reserved for final evaluation.",
//       },
//       {
//         title: "Cost-sensitive learning",
//         description:
//           "Increase the learning emphasis on negative-profit transactions because missing a potentially loss-making transaction may be more costly than raising an alert that later proves unnecessary.",
//       },
//       {
//         title: "Decision threshold optimisation",
//         description:
//           "Choose a probability cut-off using validation-set misclassification cost. A threshold is a decision rule, not a performance score; changing it affects false positives and false negatives.",
//       },
//       {
//         title: "Comparative model evaluation",
//         description:
//           "Compare Logistic Regression, Decision Tree, Random Forest, Conventional XGBoost and Proposed Cost-Sensitive XGBoost using common evaluation measures.",
//       },
//     ];

//     return (
//       <section className="card page-card">
//         <div className="eyebrow">FMCG FINANCIAL RISK ANALYTICS</div>
//         <h2>Model Insights and Business Interpretation</h2>

//         <p className="muted">
//           FMCG stands for Fast-Moving Consumer Goods. FMCG businesses manage
//           frequent orders, inventory movement, fulfilment and distribution.
//           This project uses machine learning to screen supply-chain
//           transactions for a negative profit ratio, helping teams identify
//           transactions that may require closer financial and operational review.
//         </p>

//         {comparisonLoading && (
//           <div className="comparison-message">
//             Loading model results for the insights page...
//           </div>
//         )}

//         {comparisonError && (
//           <div className="error-box comparison-error">
//             <AlertTriangle size={17} />
//             <div>
//               <strong>Model results are currently unavailable</strong>
//               <p>{comparisonError}</p>
//               <button className="primary-btn" onClick={loadComparison}>
//                 Retry loading results
//               </button>
//             </div>
//           </div>
//         )}

//         {proposedModel ? (
//           <>
//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">PROPOSED COST-SENSITIVE XGBOOST</div>
//                 <h3>Key Screening Parameters</h3>
//               </div>
//               <span className="pill">Proposed model</span>
//             </div>

//             <div className="metrics-grid">
//               <Metric
//                 label="Recall"
//                 value={formatPercent(proposedModel.recall)}
//                 detail="Share of negative-profit cases detected"
//                 icon={Target}
//                 tone="green"
//               />
//               <Metric
//                 label="Decision threshold"
//                 value={formatPercent(proposedModel.threshold)}
//                 detail="Probability cut-off used for classification"
//                 icon={Gauge}
//                 tone="purple"
//               />
//               <Metric
//                 label="False negatives"
//                 value={formatNumber(proposedModel.false_negatives)}
//                 detail="Negative-profit cases missed"
//                 icon={AlertTriangle}
//                 tone="orange"
//               />
//               <Metric
//                 label="False positives"
//                 value={formatNumber(proposedModel.false_positives)}
//                 detail="Alerts requiring verification"
//                 icon={Activity}
//                 tone="blue"
//               />
//             </div>

//             <div className="action-box">
//               <strong>What the recall value means for FMCG operations</strong>
//               <p>
//                 The proposed model's recall is {formatPercent(proposedModel.recall)}.
//                 Recall measures the proportion of actual negative-profit
//                 transactions that the model successfully identifies. A high
//                 recall is useful when the business wants to reduce the number
//                 of potential margin-risk transactions that go unnoticed.
//               </p>
//               <p>
//                 However, recall does not indicate how many alerts are correct.
//                 Review precision and false-positive volume as well before
//                 assigning staff or taking operational action.
//               </p>
//             </div>

//             <div className="action-box">
//               <strong>How to interpret the selected threshold</strong>
//               <p>
//                 The selected threshold is {formatPercent(proposedModel.threshold)}.
//                 A transaction is classified as negative-profit risk when its
//                 predicted probability meets or exceeds this cut-off. The
//                 threshold was selected using validation-set error costs and
//                 then evaluated on held-out test data.
//               </p>
//               <p>
//                 A higher threshold is not automatically better. Raising it
//                 generally reduces the number of positive alerts but can miss
//                 more negative-profit cases; lowering it can detect more cases
//                 but may increase false alerts. The preferred operating point
//                 depends on the business cost of each type of error.
//               </p>
//             </div>

//             <div className="action-box">
//               <strong>FMCG intervention recommendation</strong>
//               <p>
//                 Use the model as an early-warning screening tool. Prioritise
//                 flagged transactions for review of fulfilment delays, order
//                 quantities, shipping mode, inventory handling and related
//                 operational costs. Confirm the underlying business situation
//                 before changing supplier, pricing, logistics or fulfilment
//                 decisions.
//               </p>
//             </div>

//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">ERROR ANALYSIS</div>
//                 <h3>Operational Trade-off</h3>
//               </div>
//             </div>

//             <div className="methodology-list">
//               <div className="methodology-card">
//                 <div className="methodology-number">01</div>
//                 <div>
//                   <h3>Missed negative-profit transactions</h3>
//                   <p>
//                     The proposed model reports {formatNumber(proposedModel.false_negatives)}
//                     {" "}false negatives. These are actual negative-profit
//                     transactions that were not flagged by the model. FMCG
//                     teams may use this measure to assess the risk of
//                     undetected margin pressure.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">02</div>
//                 <div>
//                   <h3>Alerts requiring verification</h3>
//                   <p>
//                     The proposed model reports {formatNumber(proposedModel.false_positives)}
//                     {" "}false positives. These transactions are flagged by
//                     the model but do not belong to the negative-profit class
//                     in the test labels. They create a review workload and
//                     should not be treated as confirmed losses.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">03</div>
//                 <div>
//                   <h3>Weighted misclassification cost</h3>
//                   <p>
//                     The proposed model's reported weighted error cost is{" "}
//                     {formatNumber(proposedModel.expected_misclassification_cost)}.
//                     This is calculated from configured false-negative and
//                     false-positive weights. It is a comparative cost score,
//                     not a directly measured monetary loss unless those
//                     weights are calibrated to actual FMCG business costs.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </>
//         ) : (
//           !comparisonLoading && !comparisonError && (
//             <div className="comparison-message">
//               Proposed Cost-Sensitive XGBoost was not found in the API
//               response. Check that model_comparison.json includes the
//               proposed model and its metrics.
//             </div>
//           )
//         )}

//         {comparison.length > 0 && (
//           <>
//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">CROSS-MODEL EVALUATION</div>
//                 <h3>How the algorithms compare</h3>
//               </div>
//             </div>

//             <div className="methodology-list">
//               <div className="methodology-card">
//                 <div className="methodology-number">01</div>
//                 <div>
//                   <h3>Highest recall</h3>
//                   <p>
//                     {highestRecallModel?.algorithm || "Not available"} has the
//                     highest reported recall
//                     {highestRecallModel
//                       ? ` of ${formatPercent(highestRecallModel.recall)}`
//                       : ""}. This comparison identifies the model that
//                     detects the largest share of negative-profit cases at
//                     its selected threshold.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">02</div>
//                 <div>
//                   <h3>Highest test PR-AUC</h3>
//                   <p>
//                     {highestPRAUCModel?.algorithm || "Not available"} has the
//                     highest test PR-AUC
//                     {highestPRAUCModel
//                       ? ` of ${formatPercent(highestPRAUCModel.pr_auc)}`
//                       : ""}. PR-AUC summarises the precision-recall trade-off
//                     across probability cut-offs and is useful when the
//                     positive class is less common.
//                   </p>
//                 </div>
//               </div>
//               <div className="methodology-card">
//                 <div className="methodology-number">03</div>
//                 <div>
//                   <h3>Lowest weighted error cost</h3>
//                   <p>
//                     {lowestCostModel?.algorithm || "Not available"} has the
//                     lowest reported weighted misclassification cost
//                     {lowestCostModel
//                       ? ` of ${formatNumber(lowestCostModel.expected_misclassification_cost)}`
//                       : ""}. This helps compare the consequences of false
//                     negatives and false positives under the configured
//                     error-cost weights.
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">PARAMETER-WISE MODEL DIAGNOSIS</div>
//                 <h3>Why each algorithm performed stronger or weaker</h3>
//               </div>
//             </div>

//             <p className="muted">
//               The explanations below are based on the measured comparison results.
//               “Strongest” and “weakest” refer only to the algorithms in this run.
//               A metric shows what happened; it does not by itself prove the internal
//               reason why an algorithm behaved that way.
//             </p>

//             <div className="methodology-list">
//               {metricWinners.map((metric, index) => (
//                 <div className="methodology-card" key={metric.key}>
//                   <div className="methodology-number">
//                     {String(index + 1).padStart(2, "0")}
//                   </div>
//                   <div>
//                     <h3>{metric.label}</h3>
//                     {metric.winner ? (
//                       <p>
//                         <strong>Strongest:</strong> {metric.winner.algorithm} ({
//                           ["false_positives", "false_negatives", "expected_misclassification_cost"].includes(metric.key)
//                             ? formatNumber(metric.winner[metric.key])
//                             : formatPercent(metric.winner[metric.key])
//                         }). {metric.business}
//                       </p>
//                     ) : (
//                       <p>Metric not supplied by the comparison API.</p>
//                     )}
//                     {metric.weakest && metric.weakest.algorithm !== metric.winner?.algorithm && (
//                       <p>
//                         <strong>Weakest:</strong> {metric.weakest.algorithm} ({
//                           ["false_positives", "false_negatives", "expected_misclassification_cost"].includes(metric.key)
//                             ? formatNumber(metric.weakest[metric.key])
//                             : formatPercent(metric.weakest[metric.key])
//                         }). Compared with the strongest result, this indicates a less favourable result for this particular measure. For FMCG operations, the practical consequence is reflected in the metric explanation above.
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <div className="comparison-section-title">
//               <div>
//                 <div className="eyebrow">ALGORITHM-LEVEL INTERPRETATION</div>
//                 <h3>What the differences mean for FMCG</h3>
//               </div>
//             </div>

//             <div className="methodology-list">
//               {comparison.map((model, index) => {
//                 const strengths = metricWinners
//                   .filter((metric) => metric.winner?.algorithm === model.algorithm)
//                   .map((metric) => metric.label);
//                 const weaknesses = metricWinners
//                   .filter((metric) => metric.weakest?.algorithm === model.algorithm)
//                   .map((metric) => metric.label);
//                 return (
//                   <div className="methodology-card" key={model.algorithm}>
//                     <div className="methodology-number">
//                       {String(index + 1).padStart(2, "0")}
//                     </div>
//                     <div>
//                       <h3>{model.algorithm}{model.proposed ? " · Proposed model" : ""}</h3>
//                       <p>
//                         <strong>Relative strengths:</strong> {strengths.length
//                           ? strengths.join(", ")
//                           : "No metric-leading result in this comparison"}.
//                       </p>
//                       <p>
//                         <strong>Relative weaknesses:</strong> {weaknesses.length
//                           ? weaknesses.join(", ")
//                           : "No metric ranked lowest in this comparison"}.
//                       </p>
//                       <p>
//                         {model.proposed
//                           ? "The cost-sensitive approach is designed to place additional learning emphasis on negative-profit cases. Its value should be judged by the measured recall, precision, PR-AUC and weighted error cost together—not by its proposed label alone."
//                           : "This model should be judged by its observed metric profile. If its recall is lower, more loss-making transactions may be missed; if its precision is lower, more non-loss transactions may be sent for review; if its PR-AUC is lower, its overall precision-recall trade-off is weaker across thresholds."}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>

//             <div className="action-box">
//               <strong>How to interpret why a model is weaker</strong>
//               <p>
//                 The comparison metrics establish which model is weaker on each
//                 parameter and the likely FMCG operational consequence. They do not
//                 prove the technical cause. To identify causes such as underfitting,
//                 overfitting, feature interactions or class-imbalance sensitivity,
//                 examine validation-versus-test performance, confusion matrices,
//                 learning curves and feature-level explanations (for example SHAP).
//               </p>
//             </div>

//             <div className="action-box">
//               <strong>Recommended FMCG risk-management approach</strong>
//               <p>
//                 Use recall to understand how effectively potential
//                 negative-profit transactions are detected, threshold to
//                 define the alerting rule, PR-AUC to compare ranking quality,
//                 and weighted error cost to assess the configured error
//                 trade-off. No single metric should determine deployment
//                 readiness on its own.
//               </p>
//             </div>
//           </>
//         )}

//         <div className="comparison-section-title">
//           <div>
//             <div className="eyebrow">RESEARCH METHODOLOGY</div>
//             <h3>Model Development Pipeline</h3>
//           </div>
//         </div>

//         <div className="methodology-list">
//           {methodology.map((item, index) => (
//             <div className="methodology-card" key={item.title}>
//               <div className="methodology-number">
//                 {String(index + 1).padStart(2, "0")}
//               </div>
//               <div>
//                 <h3>{item.title}</h3>
//                 <p>{item.description}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="action-box">
//           <strong>Target definition</strong>
//           <p>
//             Class 1 = Order Item Profit Ratio less than zero. This is the
//             project's proxy label for a negative-profit transaction; it
//             should not be interpreted as a verified absolute monetary loss.
//           </p>
//         </div>

//         <p className="fine-print">
//           Dataset limitation: the DataCo Smart Supply Chain Dataset is a
//           general supply-chain benchmark, not an FMCG-only corporate dataset.
//           Findings should be treated as benchmark evidence and validated
//           using organisation-specific FMCG data before operational use.
//         </p>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // TRANSACTIONS PAGE
//   // ----------------------------------------------------

//   function renderTransactions() {
//     return (
//       <section className="card page-card">
//         <div className="eyebrow">TRANSACTION MONITORING</div>
//         <h2>Transaction Monitoring</h2>

//         <p className="muted">
//           The current backend integration provides scenario
//           prediction through the /predict endpoint. A transaction
//           history endpoint has not yet been connected.
//         </p>

//         <div className="transaction-placeholder">
//           <div className="empty-icon">
//             <Truck size={28} />
//           </div>

//           <h3>Transaction records API required</h3>

//           <p>
//             Once a transaction-list endpoint is available,
//             this page can display transaction IDs, predicted
//             risk, probability and monitoring status.
//           </p>

//           <button
//             className="primary-btn"
//             onClick={() => setActivePage("simulator")}
//           >
//             Open Risk Simulator
//             <ArrowUpRight size={17} />
//           </button>
//         </div>
//       </section>
//     );
//   }

//   // ----------------------------------------------------
//   // PAGE ROUTER
//   // ----------------------------------------------------

//   function renderActivePage() {
//     switch (activePage) {
//       case "simulator":
//         return renderSimulator();

//       case "comparison":
//         return renderComparison();

//       case "insights":
//         return renderInsights();

//       case "transactions":
//         return renderTransactions();

//       case "overview":
//       default:
//         return renderOverview();
//     }
//   }

//   const currentPage = pageDetails[activePage];

//   // ----------------------------------------------------
//   // MAIN LAYOUT
//   // ----------------------------------------------------

//   return (
//     <div className="app-shell">
//       <aside className="sidebar">
//         <div className="brand">
//           <div className="brand-mark">
//             <Boxes size={22} />
//           </div>

//           <div>
//             <strong>
//               FMCG<span> Intelligence</span>
//             </strong>
//             <small>SUPPLY CHAIN ANALYTICS</small>
//           </div>
//         </div>

//         <div className="side-label">WORKSPACE</div>

//         <nav className="sidebar-navigation">
//           {NAVIGATION.map(({ id, label, icon: Icon }) => (
//             <button
//               type="button"
//               key={id}
//               className={`nav-item ${
//                 activePage === id ? "active" : ""
//               }`}
//               onClick={() => setActivePage(id)}
//             >
//               <Icon size={17} />
//               <span>{label}</span>
//             </button>
//           ))}
//         </nav>

//         <div className="sidebar-bottom">
//           <div className="status-dot" />
//           <span>Research prototype</span>
//         </div>
//       </aside>

//       <main className="main-content">
//         <header className="topbar">
//           <div>
//             <div className="eyebrow">{currentPage.eyebrow}</div>
//             <h1>{currentPage.title}</h1>
//             <p>{currentPage.description}</p>
//           </div>

//           <button
//             className="secondary-btn"
//             onClick={checkApi}
//             disabled={apiChecking}
//           >
//             <RefreshCw
//               size={15}
//               className={apiChecking ? "spin" : ""}
//             />
//             {apiChecking ? "Checking..." : "Check API"}
//           </button>
//         </header>

//         <div className="api-strip">
//           <span className="status-dot" />
//           <span>Backend: {apiStatus}</span>
//           <span className="api-url">{API_URL}</span>
//         </div>

//         {renderActivePage()}

//         <footer>
//           <span>
//             FMCG Financial Risk Intelligence · Research prototype
//           </span>

//           <span>
//             Negative-profit classification proxy · Not a verified loss estimate
//           </span>
//         </footer>
//       </main>
//     </div>
//   );
// }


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
  const algorithm =
    model.algorithm || model.name || "Unnamed algorithm";

  return {
    ...model,
    algorithm,
    proposed:
      model.proposed === true ||
      algorithm.toLowerCase().includes("proposed cost-sensitive"),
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
      eyebrow: "FMCG FINANCIAL RISK ANALYTICS",
      title: "Model Insights",
      description:
        "Interpret recall, decision threshold and model performance for negative-profit risk screening in Fast-Moving Consumer Goods supply chains.",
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
    if (
      (activePage === "comparison" || activePage === "insights") &&
      !comparisonLoaded
    ) {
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
    const proposedModel = comparison.find(
      (model) =>
        model.proposed === true ||
        model.algorithm.toLowerCase().includes("proposed cost-sensitive")
    );

    const metricCards = proposedModel
      ? [
          { label: "Recall", value: formatPercent(proposedModel.recall), detail: "Negative-profit transactions detected", icon: Target, tone: "green" },
          { label: "Precision", value: formatPercent(proposedModel.precision), detail: "Risk alerts that are genuine", icon: Gauge, tone: "purple" },
          { label: "PR-AUC", value: formatPercent(proposedModel.pr_auc), detail: "Precision-recall performance", icon: Activity, tone: "blue" },
          { label: "Decision threshold", value: formatPercent(proposedModel.threshold), detail: "Probability cut-off", icon: Gauge, tone: "purple" },
          { label: "False negatives", value: formatNumber(proposedModel.false_negatives), detail: "Loss-making cases missed", icon: AlertTriangle, tone: "orange" },
          { label: "False positives", value: formatNumber(proposedModel.false_positives), detail: "Alerts needing verification", icon: Activity, tone: "blue" },
          { label: "Weighted error cost", value: formatNumber(proposedModel.expected_misclassification_cost), detail: "Cost under configured error weights", icon: Target, tone: "green" },
        ]
      : [];

    return (
      <section className="card page-card">
        <div className="eyebrow">FMCG FINANCIAL RISK ANALYTICS</div>
        <h2>Proposed Model – Efficiency Insights</h2>
        <p className="muted">
          The proposed Cost-Sensitive XGBoost model screens supply-chain transactions
          for negative-profit risk. Its purpose is to help FMCG teams identify
          transactions that may need a closer review of pricing, discounts,
          fulfilment and distribution costs.
        </p>

        {comparisonLoading && (
          <div className="comparison-message">Loading proposed model results...</div>
        )}
        {comparisonError && (
          <div className="error-box comparison-error">
            <AlertTriangle size={17} />
            <div>
              <strong>Model results are unavailable</strong>
              <p>{comparisonError}</p>
              <button className="primary-btn" onClick={loadComparison}>Retry loading results</button>
            </div>
          </div>
        )}

        {proposedModel ? (
          <>
            <div className="comparison-section-title">
              <div><div className="eyebrow">PROPOSED COST-SENSITIVE XGBOOST</div><h3>Key Performance Parameters</h3></div>
              <span className="pill">Proposed model</span>
            </div>
            <div className="metrics-grid">
              {metricCards.map((metric) => (
                <Metric key={metric.label} {...metric} />
              ))}
            </div>

            <div className="action-box">
              <strong>Detection efficiency</strong>
              <p>
                The model achieves {formatPercent(proposedModel.recall)} recall,
                meaning it identifies this proportion of actual negative-profit
                transactions in the evaluation data. This supports early
                identification of possible margin risks in FMCG orders.
              </p>
            </div>

            <div className="action-box">
              <strong>Alert quality</strong>
              <p>
                Precision is {formatPercent(proposedModel.precision)}. This indicates
                the proportion of flagged transactions that are genuinely
                negative-profit cases. The {formatNumber(proposedModel.false_positives)}
                false-positive alerts may require verification, so teams should
                prioritise reviews using transaction value and business context.
              </p>
            </div>

            <div className="action-box">
              <strong>Decision threshold</strong>
              <p>
                The selected threshold is {formatPercent(proposedModel.threshold)}.
                Transactions at or above this predicted probability are flagged
                as negative-profit risk. This threshold controls the balance
                between detecting more loss-making transactions and generating
                additional alerts.
              </p>
            </div>

            <div className="action-box">
              <strong>Missed-risk assessment</strong>
              <p>
                The model reports {formatNumber(proposedModel.false_negatives)}
                false negatives: actual negative-profit transactions that were
                not detected. Reducing these missed cases can help FMCG teams
                investigate margin leakage earlier.
              </p>
            </div>

            <div className="action-box">
              <strong>Overall efficiency</strong>
              <p>
                The reported weighted misclassification cost is
                {" "}{formatNumber(proposedModel.expected_misclassification_cost)}.
                It reflects the configured relative costs of missed risks and
                unnecessary alerts. It is not a monetary loss unless the weights
                are calibrated to actual business costs.
              </p>
              <p>
                PR-AUC of {formatPercent(proposedModel.pr_auc)} summarises the
                precision-recall trade-off across thresholds, while F1-score
                {" "}{formatPercent(proposedModel.f1_score)} summarises the balance
                between precision and recall.
              </p>
            </div>

            <div className="comparison-section-title">
              <div><div className="eyebrow">FMCG BUSINESS APPLICATION</div><h3>Recommended Actions</h3></div>
            </div>
            <div className="methodology-list">
              <div className="methodology-card"><div className="methodology-number">01</div><div><h3>Review product margins</h3><p>Investigate flagged orders for products with recurring negative profit ratios.</p></div></div>
              <div className="methodology-card"><div className="methodology-number">02</div><div><h3>Control discounts and pricing</h3><p>Check whether promotional discounts or selling prices are contributing to margin pressure.</p></div></div>
              <div className="methodology-card"><div className="methodology-number">03</div><div><h3>Monitor fulfilment and distribution</h3><p>Review shipping, handling and fulfilment costs associated with flagged transactions.</p></div></div>
            </div>
          </>
        ) : (
          !comparisonLoading && !comparisonError && (
            <div className="comparison-message">
              Proposed Cost-Sensitive XGBoost results were not found. Check that
              the comparison API returns the proposed model and its evaluation metrics.
            </div>
          )
        )}

        <p className="fine-print">
          Class 1 represents transactions with Order Item Profit Ratio below zero.
          The DataCo Smart Supply Chain Dataset is a general supply-chain benchmark,
          not an FMCG-only dataset. Validate the model using company-specific FMCG
          data before operational deployment.
        </p>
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
