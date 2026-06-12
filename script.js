let tables = {};

// Load tables from local storage on startup
function loadTables() {
    const storedTables = localStorage.getItem('rollerTables');
    if (storedTables) {
        tables = JSON.parse(storedTables);
    } else {
        // Default table, if none exist
        tables = {
            "Default Table": [
                "Rusty Sword",
                "Healing Potion",
                "Bag of Gold",
                "Old Boot"
            ]
        };
        saveTables();
    }
    updateSelect();
}

// Save tables to local storage
function saveTables() {
    localStorage.setItem('rollerTables', JSON.stringify(tables));
}

function toggleAdvancedInput() {
    const isAdv = document.getElementById("isAdvanced").checked;
    const itemsInput = document.getElementById("newTableItems");
    const createAdvOpts = document.getElementById("createAdvancedOptions");
    if (isAdv) {
        itemsInput.placeholder = "Range,Header1,Header2\n1-5,Result1,Value1\n6-10,Result2,Value2";
        createAdvOpts.style.display = "block";
    } else {
        itemsInput.placeholder = "Items (comma-separated)";
        createAdvOpts.style.display = "none";
    }
}

function updateSelect() {
    const select = document.getElementById("tableSelect");
    select.innerHTML = ''; // Clear options
    
    for (let tableName in tables) {
        const option = document.createElement("option");
        option.value = tableName;
        option.innerText = tableName;
        select.appendChild(option);
    }

    // Disable roll/delete if no tables exist
    const disableButtons = Object.keys(tables).length === 0;
    document.getElementById("rollButton").disabled = disableButtons;
    document.querySelector(".delete-btn").disabled = disableButtons;
}

function parseCSVLine(str) {
    let result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < str.length; i++) {
        let char = str[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(cur.replace(/^"|"$/g, '').trim());
            cur = '';
        } else {
            cur += char;
        }
    }
    result.push(cur.replace(/^"|"$/g, '').trim());
    return result;
}

function createTable() {
    const nameInput = document.getElementById("newTableName");
    const itemsInput = document.getElementById("newTableItems");
    const isAdv = document.getElementById("isAdvanced").checked;
    
    const name = nameInput.value.trim();
    const itemsText = itemsInput.value;

    if (!name) {
        alert("Please provide a name for the table.");
        return;
    }

    if (!itemsText.trim()) {
        alert("Please provide some items for the table.");
        return;
    }

    if (isAdv) {
        // Parse CSV-like structure
        const lines = itemsText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        if (lines.length < 2) {
            alert("Advanced tables need at least a header row and one data row.");
            return;
        }
        
        const headers = parseCSVLine(lines[0]).slice(1);
        const rows = [];
        
        for (let i = 1; i < lines.length; i++) {
            const cols = parseCSVLine(lines[i]);
            const rangeStr = cols[0];
            const values = cols.slice(1);
            
            let min, max;
            if (rangeStr.includes('-')) {
                const parts = rangeStr.split('-');
                min = parseInt(parts[0], 10);
                max = parseInt(parts[1], 10);
            } else {
                min = max = parseInt(rangeStr, 10);
            }
            
            if (isNaN(min) || isNaN(max)) {
                alert(`Invalid range on line ${i+1}: ${rangeStr}`);
                return;
            }
            rows.push({ min, max, values });
        }
        
        const rollMode = document.getElementById("createRollMode").value;
        
        tables[name] = {
            isAdvanced: true,
            headers: headers,
            rows: rows,
            rollMode: rollMode
        };
    } else {
        const items = itemsText.split(',').map(item => item.trim()).filter(item => item.length > 0);
        if (items.length === 0) {
            alert("Please provide valid items separated by commas.");
            return;
        }
        tables[name] = items;
    }

    saveTables();
    updateSelect();

    // Clear inputs
    nameInput.value = '';
    itemsInput.value = '';
    document.getElementById("isAdvanced").checked = false;
    toggleAdvancedInput();
    
    // Select the newly created table
    document.getElementById("tableSelect").value = name;
    document.getElementById("result").innerText = "Table created!";
}

function deleteTable() {
    const select = document.getElementById("tableSelect");
    const tableName = select.value;
    
    if (tableName) {
        if(confirm(`Are you sure you want to delete the table "${tableName}"?`)) {
            delete tables[tableName];
            saveTables();
            updateSelect();
            document.getElementById("result").innerText = "Table deleted.";
        }
    }
}

function rollOnTable() {
    const select = document.getElementById("tableSelect");
    const tableName = select.value;
    
    if (!tableName || !tables[tableName]) {
        document.getElementById("result").innerText = "No table selected.";
        return;
    }

    const currentTable = tables[tableName];
    
    if (currentTable.isAdvanced) {
        const mode = currentTable.rollMode || "standard";
        const maxRoll = Math.max(...currentTable.rows.map(r => r.max));
        
        if (mode === "standard") {
            const roll = Math.floor(Math.random() * maxRoll) + 1;
            const row = currentTable.rows.find(r => roll >= r.min && roll <= r.max);
            if (row) {
                formatAdvancedOutput(currentTable.headers, row.values);
            } else {
                document.getElementById("result").innerText = "No matching row for roll " + roll;
            }
        } else {
            // Mix & Match
            const mixedValues = [];
            for (let i = 0; i < currentTable.headers.length; i++) {
                const roll = Math.floor(Math.random() * maxRoll) + 1;
                const row = currentTable.rows.find(r => roll >= r.min && roll <= r.max);
                mixedValues.push(row && row.values[i] ? row.values[i] : "Unknown");
            }
            formatAdvancedOutput(currentTable.headers, mixedValues);
        }
    } else {
        if (currentTable.length === 0) return;
        const randomIndex = Math.floor(Math.random() * currentTable.length);
        document.getElementById("result").innerText = currentTable[randomIndex];
    }
}

function formatAdvancedOutput(headers, values) {
    let html = "";
    if (headers.length > 0 && values.length > 0) {
        html += `<div><strong>Result:</strong> ${values[0]}</div>`;
    }
    
    for (let i = 1; i < headers.length; i++) {
        const header = headers[i] || `Column ${i+1}`;
        const val = values[i] || "";
        html += `<div style="margin-top: 5px;"><strong>${header}:</strong> ${val}</div>`;
    }
    
    document.getElementById("result").innerHTML = html;
}

// Initialize on page load
window.onload = loadTables;

