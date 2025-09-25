document.addEventListener("DOMContentLoaded", () => {
    // --- DOM Elements ---
    const stateSelect = document.getElementById("stateSelect");
    const resultsContainer = document.getElementById("resultsContainer");
    const apiUrl = "https://api.rootnet.in/covid19-in/stats/latest";

    let statesData = []; // To store the fetched data

    // --- Functions ---

    /**
     * Toggles the display of a loading spinner.
     * @param {boolean} isLoading - True to show the spinner, false to hide.
     */
    const showLoading = (isLoading) => {
        if (isLoading) {
            resultsContainer.innerHTML = '<div class="spinner"></div>';
        } else {
            resultsContainer.innerHTML = "";
        }
    };

    /**
     * Displays an error message in the results container.
     * @param {string} message - The error message to display.
     */
    const showError = (message) => {
        resultsContainer.innerHTML = `<div class="placeholder-text"><p>${message}</p></div>`;
    };

    /**
     * Populates the state select dropdown with options.
     * @param {Array} states - An array of state data objects.
     */
    const populateDropdown = (states) => {
        // Add a disabled, default option first
        stateSelect.innerHTML = '<option value="" disabled selected>Select a State...</option>';
        
        // Sort states alphabetically for better UX
        states.sort((a, b) => a.loc.localeCompare(b.loc));
        
        states.forEach(state => {
            const option = document.createElement("option");
            option.value = state.loc;
            option.textContent = state.loc;
            stateSelect.appendChild(option);
        });
    };

    /**
     * Displays the data for a selected state in a formatted card.
     * @param {object} state - The data object for the selected state.
     */
    const displayStateData = (state) => {
        // Use toLocaleString for comma-separated numbers
        const totalConfirmed = state.totalConfirmed.toLocaleString('en-IN');
        const discharged = state.discharged.toLocaleString('en-IN');
        const deaths = state.deaths.toLocaleString('en-IN');

        resultsContainer.innerHTML = `
            <div class="data-card">
                <div class="card-header">
                    <h2>${state.loc}</h2>
                </div>
                <div class="stats-grid">
                    <div class="stat-item total">
                        <div class="icon"><i class="fa-solid fa-virus"></i></div>
                        <h3>Total Cases</h3>
                        <p>${totalConfirmed}</p>
                    </div>
                    <div class="stat-item discharged">
                        <div class="icon"><i class="fa-solid fa-shield-heart"></i></div>
                        <h3>Recovered</h3>
                        <p>${discharged}</p>
                    </div>
                    <div class="stat-item deaths">
                        <div class="icon"><i class="fa-solid fa-book-skull"></i></div>
                        <h3>Deaths</h3>
                        <p>${deaths}</p>
                    </div>
                </div>
            </div>
        `;
    };

    // --- Main Initialization Logic ---

    /**
     * Fetches data from the API and initializes the application.
     */
    const initializeApp = async () => {
        showLoading(true);
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`API error: ${response.statusText}`);
            }
            const data = await response.json();
            
            if (data.success && data.data && data.data.regional) {
                statesData = data.data.regional;
                populateDropdown(statesData);
                showError("Please select a state to view its data."); // Show initial prompt
            } else {
                throw new Error("Invalid data format received from the API.");
            }
        } catch (error) {
            console.error("Failed to fetch data:", error);
            showError("Could not load data. Please try again later.");
        } finally {
            // No need to call showLoading(false) here because showError or the prompt takes its place.
        }
    };

    // --- Event Listeners ---

    stateSelect.addEventListener("change", (event) => {
        const selectedStateName = event.target.value;
        if (selectedStateName) {
            const selectedStateData = statesData.find(state => state.loc === selectedStateName);
            if (selectedStateData) {
                displayStateData(selectedStateData);
            }
        }
    });

    // --- Start the App ---
    initializeApp();
});