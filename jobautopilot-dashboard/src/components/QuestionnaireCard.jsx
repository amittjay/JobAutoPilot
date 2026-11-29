export default function QuestionnaireCard({ answers }) {
  if (!answers || Object.keys(answers).length === 0) return (<div className="card"><h3>Questionnaire — Your Answers</h3><p style={{ color: "#94a3b8" }}>No answers found in SQL.</p></div>);
  const rows = [
    ["DOB", answers.dob], ["Location", answers.current_location], ["Expected CTC", answers.expected_ctc],
    ["Notice", answers.notice_period], ["Night Shift", answers.open_to_night_shift], ["Weekend", answers.open_to_weekend],
    ["Team Size", answers.team_size], ["Python", answers.exp_python], [" .NET Core", answers.exp_dotnet_core],
    ["React", answers.exp_react], ["Angular", answers.exp_angular], ["Azure", answers.exp_azure],
    ["Flask", answers.exp_flask], ["FastAPI", answers.exp_fastapi], ["Microservices", answers.exp_microservices],
  ];
  return (<div className="card"><h3>Questionnaire — Your Answers</h3>{rows.map(([k, v]) => (<div key={k} className="q-row"><span>{k}</span><b>{v || "-"}</b></div>))}<small>From SQL Answers table • PAN / Aadhar never auto-filled</small></div>);
}