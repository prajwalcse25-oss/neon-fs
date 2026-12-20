
/* ==========================================
   NEON LINKED FILE ALLOCATION SIMULATOR
   JAVASCRIPT ENGINE
========================================== */

// TOTAL DISK BLOCKS
const TOTAL_BLOCKS = 32;

// MAIN DATA
let disk = [];
let files = {};
let selectedFile = null;

// ALGORITHM DATA
let currentStep = 0;
let playTimer = null;


// ==========================================
// INITIALIZE DISK
// ==========================================

function initializeDisk() {

    disk = [];

    for (let i = 0; i < TOTAL_BLOCKS; i++) {

        disk.push({
            id: i,
            allocated: false,
            fileName: null,
            next: null
        });

    }

    renderDisk();
    updateStatistics();
}


// ==========================================
// GENERATE DISK BLOCKS
// ==========================================

function renderDisk() {

    const grid = document.getElementById("diskGrid");

    grid.innerHTML = "";

    disk.forEach(block => {

        const element = document.createElement("div");

        element.className = "disk-block";

        if (block.allocated) {
            element.classList.add("allocated");
        }

        if (
            selectedFile &&
            files[selectedFile] &&
            files[selectedFile].blocks.includes(block.id)
        ) {
            element.classList.add("selected");
        }

        element.innerHTML = `
            <strong>${block.id}</strong>
            <small>${block.allocated ? "USED" : "FREE"}</small>
        `;

        element.title = block.allocated
            ? "File: " + block.fileName
            : "Free disk block";

        element.addEventListener("click", () => {

            if (block.allocated) {
                searchFile(block.fileName);
            }

        });

        grid.appendChild(element);

    });

}


// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {

    const used = disk.filter(
        block => block.allocated
    ).length;

    const free = TOTAL_BLOCKS - used;

    const percentage = Math.round(
        (used / TOTAL_BLOCKS) * 100
    );

    document.getElementById("totalBlocks").textContent =
        TOTAL_BLOCKS;

    document.getElementById("usedBlocks").textContent =
        used;

    document.getElementById("freeBlocks").textContent =
        free;

    document.getElementById("utilization").textContent =
        percentage + "%";

}


// ==========================================
// SHOW MESSAGE
// ==========================================

function showMessage(message, type = "normal") {

    const element = document.getElementById("message");

    element.textContent = message;

    if (type === "error") {
        element.style.color = "#ff5277";
    } else if (type === "success") {
        element.style.color = "#00ffa3";
    } else {
        element.style.color = "#00e5ff";
    }

}


// ==========================================
// NEON BLOCK ACTIVATION ANIMATION
// ==========================================

function animateAllocatedBlocks(blockIds) {

    const grid = document.getElementById("diskGrid");

    blockIds.forEach((id, index) => {

        const block = grid.children[id];

        if (!block) return;

        block.classList.remove("just-allocated");

        block.style.animationDelay = (index * 0.18) + "s";

        // Restart animation
        void block.offsetWidth;

        block.classList.add("just-allocated");

    });

}

// ==========================================
// ALLOCATE FILE
// ==========================================

function allocateFile() {

    const name = document.getElementById("fileName")
        .value.trim();

    const count = Number(
        document.getElementById("blockCount").value
    );

    if (name === "") {

        showMessage("Please enter a file name.", "error");
        return;

    }

    if (Object.prototype.hasOwnProperty.call(files, name)) {

        showMessage("File already exists.", "error");
        return;

    }

    if (!Number.isInteger(count) || count < 1) {

        showMessage("Enter a valid block count.", "error");
        return;

    }

    const freeBlocks = disk.filter(
        block => !block.allocated
    );

    if (count > freeBlocks.length) {

        showMessage("Not enough free disk blocks.", "error");
        return;

    }

    // SELECT FREE BLOCKS
    const allocatedBlocks = freeBlocks
        .slice(0, count)
        .map(block => block.id);

    // CREATE LINKED CHAIN
    allocatedBlocks.forEach((blockId, index) => {

        disk[blockId].allocated = true;

        disk[blockId].fileName = name;

        disk[blockId].next =
            allocatedBlocks[index + 1] ?? null;

    });

    // SAVE FILE INFORMATION
    files[name] = {
        blocks: allocatedBlocks,
        head: allocatedBlocks[0],
        tail: allocatedBlocks[allocatedBlocks.length - 1]
    };

    selectedFile = name;

    // CLEAR INPUTS
    document.getElementById("fileName").value = "";

    document.getElementById("blockCount").value = "";

   // UPDATE WEBSITE
renderDisk();

// START NEON BLOCK ANIMATION
animateAllocatedBlocks(allocatedBlocks);

updateStatistics();
    renderDirectory();

    renderPointerChain(name);
    startAlgorithmDemo(name);

    showMessage(
        "File '" + name + "' allocated successfully!",
        "success"
    );

}


// ==========================================
// DELETE FILE
// ==========================================

function deleteFile() {

    const name = document.getElementById("searchName")
        .value.trim();

    if (name === "") {

        showMessage("Enter a file name to delete.", "error");
        return;

    }

    if (!Object.prototype.hasOwnProperty.call(files, name)) {

        showMessage("File not found.", "error");
        return;

    }

    // RELEASE ALL BLOCKS
    files[name].blocks.forEach(blockId => {

        disk[blockId].allocated = false;

        disk[blockId].fileName = null;

        disk[blockId].next = null;

    });

    // REMOVE FILE
    delete files[name];

    if (selectedFile === name) {
        selectedFile = null;
    }

    document.getElementById("searchName").value = "";

    renderDisk();

    updateStatistics();

    renderDirectory();

    renderPointerChain(null);

    showMessage(
        "File '" + name + "' deleted successfully!",
        "success"
    );

}


// ==========================================
// SEARCH FILE
// ==========================================

function searchFile(name) {

    name = name.trim();

    if (name === "") {

        showMessage("Enter a file name to search.", "error");
        return;

    }

    if (!Object.prototype.hasOwnProperty.call(files, name)) {

        showMessage("File not found.", "error");

        selectedFile = null;

        renderDisk();

        renderPointerChain(null);
        startAlgorithmDemo(name);

        return;

    }

    selectedFile = name;

renderDisk();

renderPointerChain(name);

// START ALGORITHM DEMONSTRATION
startAlgorithmDemo(name);

    showMessage(
        "File '" + name + "' found successfully!",
        "success"
    );

}


// ==========================================
// RENDER POINTER CHAIN
// ==========================================

function renderPointerChain(name) {

    const container = document.getElementById("pointerChain");

    container.innerHTML = "";

    if (!name || !files[name]) {

        container.textContent = "No file selected.";

        return;

    }

    const file = files[name];

    // HEAD
    const head = document.createElement("div");

    head.className = "pointer-node";

    head.textContent = "HEAD";

    container.appendChild(head);

    file.blocks.forEach(blockId => {

        // ARROW
        const arrow = document.createElement("span");

        arrow.className = "pointer-arrow";

        arrow.textContent = "➜";

        container.appendChild(arrow);

        // BLOCK
        const node = document.createElement("div");

        node.className = "pointer-node";

        node.textContent = "BLOCK " + blockId;

        container.appendChild(node);

    });

    // FINAL ARROW
    const arrow = document.createElement("span");

    arrow.className = "pointer-arrow";

    arrow.textContent = "➜";

    container.appendChild(arrow);

    // NULL
    const tail = document.createElement("div");

    tail.className = "pointer-node";

    tail.textContent = "NULL";

    container.appendChild(tail);

}


// ==========================================
// FILE DIRECTORY
// ==========================================

function renderDirectory() {

    const body = document.getElementById("directoryBody");

    body.innerHTML = "";

    const names = Object.keys(files);

    if (names.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 4;

        cell.textContent = "No files allocated yet.";

        row.appendChild(cell);

        body.appendChild(row);

        return;

    }

    names.forEach(name => {

        const file = files[name];

        const row = document.createElement("tr");

        const values = [
            name,
            file.head,
            file.blocks.length,
            file.blocks.join(" → ")
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        body.appendChild(row);

    });

}




/* ==========================================
   DYNAMIC ALGORITHM DEMONSTRATION
========================================== */

let activeDemoFile = null;
let algorithmSteps = [];

function startAlgorithmDemo(fileName) {

    if (!files[fileName]) {
        activeDemoFile = null;
        algorithmSteps = [];
        currentStep = 0;
        stopAlgorithm();
        showAlgorithmStep();
        return;
    }

    stopAlgorithm();

    activeDemoFile = fileName;

    const file = files[fileName];
    const blocks = [...file.blocks];

    algorithmSteps = [

        {
            title: "STEP 1 - INITIALIZE DISK",
            description:
                "Initialize all 32 disk blocks. Initially, all blocks are free.",
            allocated: [],
            current: null,
            chain: false
        },

        {
            title: "STEP 2 - SELECT FILE",
            description:
                `The file "${fileName}" is selected. It requires ${blocks.length} disk blocks.`,
            allocated: [],
            current: null,
            chain: false
        },

        {
            title: "STEP 3 - SEARCH FREE BLOCKS",
            description:
                `The system searches for ${blocks.length} free blocks for "${fileName}".`,
            allocated: [],
            current: null,
            chain: false
        },

        {
            title: "STEP 4 - ALLOCATE BLOCKS",
            description:
                `The file "${fileName}" is allocated to blocks: ${blocks.join(", ")}.`,
            allocated: [...blocks],
            current: blocks[0],
            chain: false
        },

        {
            title: "STEP 5 - CONNECT POINTERS",
            description:
                `Each block points to the next allocated block. The last block points to NULL.`,
            allocated: [...blocks],
            current: blocks[blocks.length - 1],
            chain: true
        },

        {
            title: "STEP 6 - ALLOCATION COMPLETE",
            description:
                `File "${fileName}" successfully allocated. HEAD points to block ${file.head}, and the chain ends at NULL.`,
            allocated: [...blocks],
            current: null,
            chain: true
        }

    ];

    currentStep = 0;

    showAlgorithmStep();
}


/* ==========================================
   DISPLAY ALGORITHM VISUALIZATION
========================================== */


function showAlgorithmStep() {

    const visual = document.getElementById("algorithmVisual");
    const explanation = document.getElementById("algorithmExplanation");

    visual.innerHTML = "";

    if (!activeDemoFile || algorithmSteps.length === 0) {

        explanation.textContent =
            "Please allocate or search for a file to see its algorithm demonstration.";

        visual.textContent = "No file selected.";

        return;
    }

    const step = algorithmSteps[currentStep];
    const file = files[activeDemoFile];

    if (!file) {
        explanation.textContent = "Selected file no longer exists.";
        visual.textContent = "No file selected.";
        return;
    }

    // CREATE MAIN STAGE
    const stage = document.createElement("div");
    stage.className = "algorithm-stage";

    // STEP HEADING
    const heading = document.createElement("h2");
    heading.textContent = step.title;
    stage.appendChild(heading);

    // FILE INFORMATION
    const fileInfo = document.createElement("p");

    fileInfo.textContent =
        "FILE: " + activeDemoFile +
        " | BLOCKS REQUIRED: " + file.blocks.length;

    stage.appendChild(fileInfo);

    // PROGRESS TEXT
    const progressText = document.createElement("p");

    progressText.style.color = "#00e5ff";

    progressText.textContent =
        "EXECUTION STAGE " +
        (currentStep + 1) +
        " / " +
        algorithmSteps.length;

    stage.appendChild(progressText);

    // PROGRESS BAR
    const progress = document.createElement("div");
    progress.className = "algorithm-progress";

    const progressBar = document.createElement("div");
    progressBar.className = "algorithm-progress-bar";

    progressBar.style.width =
        ((currentStep + 1) / algorithmSteps.length * 100) + "%";

    progress.appendChild(progressBar);
    stage.appendChild(progress);

    // GENERATE DISK BLOCKS
    const grid = document.createElement("div");
    grid.className = "algorithm-disk";

    for (let i = 0; i < TOTAL_BLOCKS; i++) {

        const block = document.createElement("div");
        block.className = "algorithm-block";

        if (step.allocated.includes(i)) {
            block.classList.add("active");
        }

        if (step.current === i) {
            block.classList.add("current");
        }

        const number = document.createElement("strong");
        number.textContent = i;

        const status = document.createElement("small");

        status.textContent =
            step.allocated.includes(i) ? "USED" : "FREE";

        block.appendChild(number);
        block.appendChild(status);

        grid.appendChild(block);
    }

    stage.appendChild(grid);

    // POINTER CHAIN WITH ANIMATED ARROWS
    if (step.chain) {

        const chain = document.createElement("div");
        chain.className = "algorithm-chain";

        const nodes = [
            "HEAD",
            ...file.blocks.map(id => "BLOCK " + id),
            "NULL"
        ];

        nodes.forEach((node, index) => {

            const element = document.createElement("div");

            element.className = "algorithm-node";
            element.textContent = node;

            chain.appendChild(element);

            if (index < nodes.length - 1) {

                const arrow = document.createElement("span");

                arrow.className = "algorithm-arrow animated-arrow";
                arrow.textContent = "➜";

                arrow.style.animationDelay =
                    (index * 0.3) + "s";

                chain.appendChild(arrow);
            }

        });

        stage.appendChild(chain);
    }

    // DISPLAY COMPLETE ALGORITHM STAGE
    visual.appendChild(stage);

    // DISPLAY STEP EXPLANATION
    explanation.textContent = step.description;

}

// NEXT STEP

function nextStep() {

    stopAlgorithm();

    if (currentStep < algorithmSteps.length - 1) {

        currentStep++;

        showAlgorithmStep();
    }
}

// ==========================================
// PREVIOUS STEP
// ==========================================

function previousStep() {

    stopAlgorithm();

    if (currentStep > 0) {

        currentStep--;

        showAlgorithmStep();

    }

}


// ==========================================
// RESET DEMONSTRATION
// ==========================================

function resetAlgorithm() {

    stopAlgorithm();

    currentStep = 0;

    showAlgorithmStep();

}


// ==========================================
// PLAY / PAUSE DEMONSTRATION
// ==========================================

function playAlgorithm() {

    if (playTimer !== null) {

        stopAlgorithm();

        return;

    }

    if (currentStep === algorithmSteps.length - 1) {

        currentStep = 0;

        showAlgorithmStep();

    }

    const button = document.getElementById("playBtn");

    button.textContent = "Pause";

    playTimer = setInterval(() => {

        if (currentStep < algorithmSteps.length - 1) {

            currentStep++;

            showAlgorithmStep();

        } else {

            stopAlgorithm();

        }

    }, 2200);

}


// ==========================================
// STOP PLAYBACK
// ==========================================

function stopAlgorithm() {

    if (playTimer !== null) {

        clearInterval(playTimer);

        playTimer = null;

    }

    const button = document.getElementById("playBtn");

    if (button) {

        button.textContent = "Play";

    }

}


// ==========================================
// CONNECT BUTTONS
// ==========================================

document.getElementById("allocateBtn")
    .addEventListener("click", allocateFile);


document.getElementById("deleteBtn")
    .addEventListener("click", deleteFile);


document.getElementById("searchBtn")
    .addEventListener("click", () => {

        const name = document.getElementById("searchName").value;

        searchFile(name);

    });


document.getElementById("nextBtn")
    .addEventListener("click", nextStep);


document.getElementById("previousBtn")
    .addEventListener("click", previousStep);


document.getElementById("resetBtn")
    .addEventListener("click", resetAlgorithm);


document.getElementById("playBtn")
    .addEventListener("click", playAlgorithm);


// ==========================================
// CHECK BACKEND CONNECTION
// ==========================================

async function checkBackend() {

    try {

        const response = await fetch("/api/status");

        if (!response.ok) {
            throw new Error("Backend response failed");
        }

        const data = await response.json();

        console.log("Backend connected:", data);

    } catch (error) {

        console.error("Backend connection error:", error);

    }

}


// ==========================================
// START SIMULATOR
// ==========================================

initializeDisk();

renderDirectory();

showAlgorithmStep();

checkBackend();

console.log("NEON LINKED FILE ALLOCATION READY");

