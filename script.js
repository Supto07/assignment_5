const loginForm = document.getElementById('login-form');
const issueGrid = document.getElementById('issue-grid');
const loader = document.getElementById('loader');
const issueCountEl = document.getElementById('issue-count');
const modalOverlay = document.getElementById('issue-modal-overlay');

let allIssues = [];


loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('login-page').classList.add('hidden');
        document.getElementById('dashboard-page').classList.remove('hidden');
        fetchIssues();
    } else {
        alert('Wrong username or password!');
    }
});


async function fetchIssues() {
    showLoader(true);
    try {
        const response = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
        const data = await response.json();

        allIssues = Array.isArray(data) ? data : (data.data || []);
        displayIssues(allIssues);
    } catch (error) {
        console.error("API Error:", error);
        issueGrid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:red;">data loading failed!</p>`;
    } finally {
        showLoader(false);
    }
}


function displayIssues(issues) {
    issueGrid.innerHTML = '';
    issueCountEl.innerText = `${issues.length} Issues`;

    issues.forEach(issue => {
        const status = (issue.status || 'open').toLowerCase();
        const priority = (issue.priority || 'low').toLowerCase();


        const labelsList = Array.isArray(issue.labels) ? issue.labels : [];

        const card = document.createElement('div');
        card.className = `issue-card ${status === 'open' ? 'card-open' : 'card-closed'}`;


        const tagsHTML = labelsList.map(l => {
            const labelStr = (l || '').toString().toLowerCase().trim();
            let icon = 'fa-info-circle';
            let tagClass = 'tag-enhancement';

            if (labelStr.includes('bug')) {
                icon = 'fa-bug';
                tagClass = 'tag-bug';
            } else if (labelStr.includes('help') || labelStr.includes('wanted')) {
                icon = 'fa-life-ring';
                tagClass = 'tag-helpwanted';
            }


            return `<span class="tag ${tagClass}"><i class="fas ${icon}"></i> ${labelStr.toUpperCase()}</span>`;
        }).join('');

        card.innerHTML = `
            <div class="card-top">
                <i class="fas ${status === 'open' ? 'fa-dot-circle' : 'fa-check-circle'}" 
                   style="color: ${status === 'open' ? '#22c55e' : '#4f46e5'}"></i>
                <span class="prio-badge ${priority === 'high' ? '' : (priority === 'medium' ? 'prio-medium' : 'prio-low')}">
                    ${priority.toUpperCase()}
                </span>
            </div>
            <div class="card-main">
                <h3>${issue.title || 'No Title'}</h3>
                <p>${(issue.description || '').substring(0, 80)}...</p>
                <div class="tag-row">${tagsHTML}</div>
            </div>
            <div class="card-footer">
                #${issue.id} by ${issue.author || 'Anonymous'} <br>
                ${issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'Date N/A'}
            </div>
        `;
        card.onclick = () => openModal(issue.id);
        issueGrid.appendChild(card);
    });
}


document.querySelectorAll('.tab').forEach(btn => {
    btn.onclick = (e) => {
        document.querySelector('.tab.active').classList.remove('active');
        e.target.classList.add('active');
        const status = e.target.dataset.status;


        const filtered = status === 'all' ?
            allIssues :
            allIssues.filter(i => (i.status || '').toLowerCase() === status);

        displayIssues(filtered);
    };
});


document.getElementById('search-btn').onclick = async() => {
    const q = document.getElementById('search-input').value.toLowerCase().trim();

    if (q === "") {
        displayIssues(allIssues);
        return;
    }

    showLoader(true);
    try {

        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${q}`);
        const result = await res.json();


        const searchResults = result.data || [];
        displayIssues(searchResults);


        if (document.getElementById('issue-count')) {
            document.getElementById('issue-count').innerText = `${searchResults.length} Issues Found`;
        }
    } catch (error) {
        console.error("Search Error:", error);
        alert("Error occurred while searching!");
    } finally {
        showLoader(false);
    }
};


async function openModal(id) {
    showLoader(true);
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
        const data = await res.json();


        const issue = data.data || data;

        const content = document.getElementById('modal-content');
        const status = (issue.status || 'open').toLowerCase();
        const priority = (issue.priority || 'low').toLowerCase();
        const labelsList = Array.isArray(issue.labels) ? issue.labels : [];


        const modalTagsHTML = labelsList.map(l => {
            const labelStr = (l || '').toString().toLowerCase().trim();
            let icon = 'fa-info-circle';
            let tagClass = 'tag-enhancement';
            if (labelStr.includes('bug')) {
                icon = 'fa-bug';
                tagClass = 'tag-bug';
            } else if (labelStr.includes('help') || labelStr.includes('wanted')) {
                icon = 'fa-life-ring';
                tagClass = 'tag-helpwanted';
            }
            return `<span class="tag ${tagClass}"><i class="fas ${icon}"></i> ${labelStr.toUpperCase()}</span>`;
        }).join('');

        content.innerHTML = `
            <div class="modal-body">
                <h1 class="modal-title">${issue.title || 'No Title'}</h1>
                
                <div class="modal-meta-row">
                    <span class="status-badge ${status === 'open' ? 'status-open' : 'status-closed'}">
                        <i class="fas fa-circle" style="font-size: 8px; margin-right: 5px;"></i>
                        ${status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                    <span class="modal-author-info">
                         Opened by <strong>${issue.author || 'Anonymous'}</strong> • 
                        ${issue.createdAt ? new Date(issue.createdAt).toLocaleDateString('en-GB') : ''}
                    </span>
                </div>

                <div class="tag-row" style="margin-top: 15px; display: flex; gap: 10px;">
                    ${modalTagsHTML}
                </div>

                <div class="modal-description">
                    ${issue.description || 'No description available for this issue.'}
                </div>

                <div class="modal-info-card">
                    <div class="info-item">
                        <span class="info-label">Assignee:</span>
                        <span class="info-value">${issue.assignee || issue.author || 'N/A'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Priority:</span>
                        <span class="prio-badge ${priority === 'high' ? '' : (priority === 'medium' ? 'prio-medium' : 'prio-low')}">
                            ${priority.toUpperCase()}
                        </span>
                    </div>
                </div>

                <div class="modal-actions">
                    <button class="modal-close-btn" onclick="closeModal()">Close</button>
                </div>
            </div>
        `;
        modalOverlay.classList.remove('hidden');
    } catch (e) {
        console.error(e);
        alert("Issue details not found!");
    } finally {
        showLoader(false);
    }
}

function closeModal() { modalOverlay.classList.add('hidden'); }

function showLoader(v) { if (loader) v ? loader.classList.remove('hidden') : loader.classList.add('hidden'); }