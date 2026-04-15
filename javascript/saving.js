
function savePlayer(player) {
  const serializablePlayer = JSON.parse(JSON.stringify(player));
  return JSON.stringify(serializablePlayer);
}

function loadPlayer(saveString) {
  const parsed = JSON.parse(saveString);
  function toDecimal(obj) {
    if (typeof obj === 'string' && !isNaN(obj)) {
      return new Decimal(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(toDecimal);
    }
    if (obj && typeof obj === 'object') {
      const result = {};
      for (let key in obj) {
        result[key] = toDecimal(obj[key]);
      }
      return result;
    }
    return obj;
  }
  return toDecimal(parsed);
}

async function exportSave() {
  text = btoa(savePlayer(player));
  try {
    await navigator.clipboard.writeText(text);
    alert('Text successfully copied to clipboard');
  } catch (err) {
    console.log(text)
    alert('Failed to copy text: ', err);
  }
}
async function loadSave(saveData) {
  for(let i in player){
    if(player[i] instanceof Decimal || typeof player[i] !== "object") {
      if(saveData[i]) player[i] = saveData[i]
      continue;
    }
    for(let j in player[i]) if(saveData[i] && saveData[i][j]) player[i][j] = saveData[i][j]
  }
}
function importSave(){
  let save = prompt("save?");
  let saveData = loadPlayer(atob(save));
  if(saveData && typeof saveData == "object")
    loadSave(saveData);
}
function downloadFile(fileName, content) {
    content = btoa(savePlayer(player));

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url); // Clean up
}

let saveInterval = setInterval(function(){
    if(loadStage < 2) return;
    let saveData = loadPlayer(localStorage.getItem("save"));
    if(saveData && typeof saveData == "object")
      loadSave(saveData);
    
    setInterval(function(){
        localStorage.setItem("save", savePlayer(player));
    }, 3000)
    
    clearInterval(saveInterval);
},33)

loadStage = 1;