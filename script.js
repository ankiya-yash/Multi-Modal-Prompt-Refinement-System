
// Drag-drop enhancements
const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("fileInput");

dropzone.addEventListener("click", () => fileInput.click());
dropzone.addEventListener("dragover", e => {
  e.preventDefault();
  dropzone.classList.add("dragover");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", e => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  fileInput.files = e.dataTransfer.files;
});

async function processInputs() {
  const text = document.getElementById("textInput").value;
  const files = fileInput.files;

  const fileSummary = [];
  for (let f of files) {
    fileSummary.push({ name: f.name, type: f.type, size: f.size });
  }

  const refined = refineData(text, fileSummary);
  document.getElementById("result").innerText = JSON.stringify(refined, null, 2);
  window.latestRefined = refined;
}

function refineData(text, files) {
  return {
    product_intent: extractIntent(text),
    requirements: extractRequirements(text),
    constraints: extractConstraints(text),
    deliverables: extractDeliverables(text),
    attachments: files,
    missing: missingCheck(text)
  };
}

function extractIntent(t){
  const m=t.match(/(?:build|create|design|develop)\s+(.*)/i);
  return m?m[1]:"Not specified";
}
function extractRequirements(t){
  const req=["must","should","include","needs","require"];
  return req.filter(w=>t.toLowerCase().includes(w));
}
function extractConstraints(t){
  const c=["power","size","cost","performance","speed","material"];
  return c.filter(w=>t.toLowerCase().includes(w));
}
function extractDeliverables(t){
  const d=["diagram","api","code","architecture","report"];
  return d.filter(w=>t.toLowerCase().includes(w));
}
function missingCheck(t){
  return {
    intent: t.trim()==""?"Missing":"Present",
    requirements: extractRequirements(t).length? "Present":"Missing"
  }
}
function exportJSON(){
  const data = JSON.stringify(window.latestRefined || {}, null, 2);
  const blob=new Blob([data],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="refined_prompt.json";
  a.click();
}
