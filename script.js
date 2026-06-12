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

function createTable() {
    const nameInput = document.getElementById("newTableName");
    const itemsInput = document.getElementById("newTableItems");
    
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

    // Split by comma, trim whitespace, remove empty items
    const items = itemsText.split(',').map(item => item.trim()).filter(item => item.length > 0);

    if (items.length === 0) {
        alert("Please provide valid items separated by commas.");
        return;
    }

    tables[name] = items;
    saveTables();
    updateSelect();

    // Clear inputs
    nameInput.value = '';
    itemsInput.value = '';
    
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
    
    if (!tableName || !tables[tableName] || tables[tableName].length === 0) {
        document.getElementById("result").innerText = "No table selected or table is empty.";
        return;
    }

    const currentTable = tables[tableName];
    
    // Pick a random number between 0 and the total number of items in the list
    const randomIndex = Math.floor(Math.random() * currentTable.length);

    // Display the result on the screen
    document.getElementById("result").innerText = currentTable[randomIndex];
}

// Initialize on page load
window.onload = loadTables;

