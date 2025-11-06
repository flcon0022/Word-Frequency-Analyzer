document.getElementById("analyzeForm").addEventListener("submit", function(e) {
    e.preventDefault();
    let formData = new FormData(this);

    fetch("/analyze", { method: "POST", body: formData })
        .then(res => res.json())
        .then(data => handleResponse(data));
});

function handleResponse(data) {
    if (data.error) {
        alert(data.error);
        return;
    }
    document.getElementById("results").classList.remove("d-none");
    renderCharts(data.top_words);
    renderWordCloud(data.all_words);
    renderTable(data.all_words);
}

// Render charts
function renderCharts(topWords) {
    let labels = topWords.map(item => item[0]);
    let counts = topWords.map(item => item[1]);
    let colors = labels.map(() => `hsl(${Math.random() * 360}, 70%, 60%)`);

    new Chart(document.getElementById("barChart"), {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{ label: "Word Frequency", data: counts, backgroundColor: colors }]
        }
    });

    new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{ data: counts, backgroundColor: colors }]
        }
    });
}

// Word Cloud (QuickChart API)
function renderWordCloud(words) {
    let container = document.getElementById("wordcloud");
    let topWords = words.slice(0, 50).map(([w, c]) => `${w}:${c}`).join(",");
    container.src = `https://quickchart.io/wordcloud?text=${encodeURIComponent(topWords)}`;
}

// DataTable with pagination + search
function renderTable(allWords) {
    if ($.fn.DataTable.isDataTable("#freqTable")) {
        $("#freqTable").DataTable().clear().destroy();
    }

    let tableBody = document.querySelector("#freqTable tbody");
    tableBody.innerHTML = "";
    allWords.forEach(([word, count]) => {
        let row = `<tr><td>${word}</td><td>${count}</td></tr>`;
        tableBody.insertAdjacentHTML("beforeend", row);
    });

    $("#freqTable").DataTable({
        pageLength: 10,
        lengthMenu: [10, 25, 50, 100],
        order: [[1, "desc"]]
    });
}
