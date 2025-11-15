// Load data dari localStorage
let goals = JSON.parse(localStorage.getItem('goals')) || [];
let currentGoalId = null;

// Format rupiah
function formatRupiah(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
}

// Set goal amount from quick buttons
function setGoalAmount(type, value) {
    const inputId = 'goalTarget';
    document.getElementById(inputId).value = value;
    // Add visual feedback
    const input = document.getElementById(inputId);
    input.classList.add('border-purple-500', 'ring-2', 'ring-purple-200');
    setTimeout(() => {
        input.classList.remove('border-purple-500', 'ring-2', 'ring-purple-200');
    }, 300);
}

// Set progress amount from quick buttons
function setProgressAmount(value) {
    document.getElementById('progressAmount').value = value;
    const input = document.getElementById('progressAmount');
    input.classList.add('border-green-500', 'ring-2', 'ring-green-200');
    setTimeout(() => {
        input.classList.remove('border-green-500', 'ring-2', 'ring-green-200');
    }, 300);
}

// Open progress modal
function openProgressModal(id) {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    
    currentGoalId = id;
    
    // Set modal content
    document.getElementById('modalGoalName').textContent = goal.name;
    document.getElementById('modalCurrentProgress').textContent = formatRupiah(goal.current);
    document.getElementById('modalTargetAmount').textContent = formatRupiah(goal.target);
    document.getElementById('progressAmount').value = '';
    
    // Show modal
    const modal = document.getElementById('progressModal');
    modal.classList.remove('hidden');
}

// Close progress modal
function closeProgressModal() {
    const modal = document.getElementById('progressModal');
    modal.classList.add('hidden');
    currentGoalId = null;
    document.getElementById('progressAmount').value = '';
}

// Submit progress
function submitProgress() {
    const amount = parseFloat(document.getElementById('progressAmount').value);
    
    if (isNaN(amount) || amount <= 0) {
        alert('Mohon masukkan jumlah yang valid!');
        return;
    }
    
    const goal = goals.find(g => g.id === currentGoalId);
    if (!goal) {
        alert('Target tidak ditemukan!');
        return;
    }
    
    goal.current += amount;
    
    if (goal.current > goal.target) {
        goal.current = goal.target;
    }
    
    localStorage.setItem('goals', JSON.stringify(goals));
    renderGoals();
    closeProgressModal();
    
    if (goal.current >= goal.target) {
        showConfetti();
        showNotification(`Selamat! Target "${goal.name}" sudah tercapai! 🎉`, 'success');
    } else {
        showNotification('Progress berhasil ditambahkan! 💪');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const bgColor = type === 'success' ? 'bg-green-500' : 'bg-blue-500';
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 ${bgColor} text-white shadow-xl rounded-lg p-4 transform transition-all duration-500 z-50 flex items-center space-x-2`;
    notification.innerHTML = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        <p class="font-semibold">${message}</p>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => notification.remove(), 500);
    }, 2000);
}

// Simple confetti effect
function showConfetti() {
    const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#00bcd4', '#009688', '#4caf50', '#ffeb3b'];
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                top: -10px;
                left: ${Math.random() * 100}%;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                transform: rotate(${Math.random() * 360}deg);
                animation: fall ${2 + Math.random() * 2}s linear;
                z-index: 9999;
            `;
            document.body.appendChild(confetti);
            setTimeout(() => confetti.remove(), 4000);
        }, i * 30);
    }
}

// Add CSS animation for confetti
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Tambah progress ke goal
function addProgress(id) {
    openProgressModal(id);
}

// Hapus goal
function deleteGoal(id) {
    if (confirm('Yakin ingin menghapus target ini?')) {
        goals = goals.filter(g => g.id !== id);
        localStorage.setItem('goals', JSON.stringify(goals));
        showNotification('Target berhasil dihapus! 🗑️');
        renderGoals();
    }
}

// Reset progress goal
function resetGoal(id) {
    if (confirm('Yakin ingin reset progress target ini?')) {
        const goal = goals.find(g => g.id === id);
        if (goal) {
            goal.current = 0;
            localStorage.setItem('goals', JSON.stringify(goals));
            showNotification('Progress berhasil direset! 🔄');
            renderGoals();
        }
    }
}

// Render goals
function renderGoals() {
    const goalList = document.getElementById('goalList');
    
    if (goals.length === 0) {
        goalList.innerHTML = `
            <div class="text-center py-12">
                <div class="text-6xl mb-4">🎯</div>
                <p class="text-gray-400 font-medium">Belum ada target</p>
                <p class="text-gray-400 text-sm mt-2">Buat target pertamamu dan mulai menabung!</p>
            </div>
        `;
        return;
    }

    goalList.innerHTML = goals.map(goal => {
        const percentage = Math.min((goal.current / goal.target) * 100, 100);
        const isCompleted = goal.current >= goal.target;
        
        return `
            <div class="bg-gradient-to-br ${isCompleted ? 'from-green-50 to-emerald-50 border-green-300' : 'from-indigo-50 to-purple-50 border-indigo-200'} border-2 rounded-2xl p-6 transform hover:scale-[1.02] transition-all duration-300 hover:shadow-xl">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-2xl font-bold text-gray-800 flex items-center">
                            ${goal.name}
                            ${isCompleted ? '<span class="ml-2 text-3xl">✅</span>' : ''}
                        </h3>
                        <p class="text-gray-600 mt-1 flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            Target: <span class="font-bold ml-1">${formatRupiah(goal.target)}</span>
                        </p>
                    </div>
                    ${isCompleted ? `
                        <span class="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold">
                            Tercapai!
                        </span>
                    ` : ''}
                </div>

                <div class="space-y-2 mb-4">
                    <div class="w-full bg-gray-200 rounded-full h-6 overflow-hidden shadow-inner">
                        <div class="bg-gradient-to-r ${isCompleted ? 'from-green-500 to-emerald-600' : 'from-indigo-500 to-purple-600'} h-full rounded-full transition-all duration-1000 flex items-center justify-end pr-2" 
                             style="width: ${percentage}%">
                            ${percentage > 10 ? `<span class="text-white text-xs font-bold">${percentage.toFixed(0)}%</span>` : ''}
                        </div>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600 font-semibold">
                            <span class="${isCompleted ? 'text-green-600' : 'text-indigo-600'} font-bold">${formatRupiah(goal.current)}</span> terkumpul
                        </span>
                        <span class="text-gray-500">
                            ${percentage.toFixed(1)}%
                        </span>
                    </div>
                </div>

                <div class="flex flex-wrap gap-2">
                    ${!isCompleted ? `
                        <button onclick="addProgress(${goal.id})" 
                            class="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-2 px-4 rounded-xl transition-all transform hover:scale-105 flex items-center justify-center">
                            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                            </svg>
                            Tambah Progress
                        </button>
                    ` : ''}
                    <button onclick="resetGoal(${goal.id})" 
                        class="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-xl transition-all transform hover:scale-105">
                        Reset
                    </button>
                    <button onclick="deleteGoal(${goal.id})" 
                        class="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-xl transition-all transform hover:scale-105">
                        Hapus
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Initialize - Setup event listeners when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Handle goal form submit
    document.getElementById('goalForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('goalName').value.trim();
        const target = parseFloat(document.getElementById('goalTarget').value);

        if (!name || !target || target <= 0) {
            alert('Mohon isi nama dan target dengan benar!');
            return;
        }

        const goal = {
            id: Date.now(),
            name,
            target,
            current: 0,
            createdAt: new Date().toLocaleDateString('id-ID')
        };

        goals.push(goal);
        localStorage.setItem('goals', JSON.stringify(goals));
        
        // Reset form
        document.getElementById('goalName').value = '';
        document.getElementById('goalTarget').value = '';
        
        showNotification('Target berhasil dibuat! 🎯');
        renderGoals();
    });

    // Handle progress form submit
    document.getElementById('progressForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const amount = parseFloat(document.getElementById('progressAmount').value);
        
        if (isNaN(amount) || amount <= 0) {
            alert('Jumlah tidak valid!');
            return;
        }
        
        const goal = goals.find(g => g.id === currentGoalId);
        if (goal) {
            goal.current += amount;
            
            if (goal.current > goal.target) {
                goal.current = goal.target;
            }
            
            localStorage.setItem('goals', JSON.stringify(goals));
            renderGoals();
            closeProgressModal();
            
            if (goal.current >= goal.target) {
                showConfetti();
                showNotification(`Selamat! Target "${goal.name}" sudah tercapai! 🎉`, 'success');
            } else {
                showNotification('Progress berhasil ditambahkan! 💪');
            }
        }
    });

    // Initial render
    renderGoals();
});