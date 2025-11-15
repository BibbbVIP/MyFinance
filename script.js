// Load data dari localStorage
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Format rupiah
function formatRupiah(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
}

// Set amount from quick buttons
function setAmount(value) {
    document.getElementById('amount').value = value;
    // Add visual feedback
    const amountInput = document.getElementById('amount');
    amountInput.classList.add('border-indigo-500', 'ring-2', 'ring-indigo-200');
    setTimeout(() => {
        amountInput.classList.remove('border-indigo-500', 'ring-2', 'ring-indigo-200');
    }, 300);
}

// Tambah transaksi
function addTransaction(type) {
    const description = document.getElementById('description').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;

    if (!description || !amount || amount <= 0 || !category) {
        alert('Mohon isi semua field dengan benar!');
        return;
    }

    const transaction = {
        id: Date.now(),
        description,
        amount,
        category,
        type,
        date: new Date().toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    };

    transactions.unshift(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    // Reset form
    document.getElementById('description').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('category').value = '';
    
    // Show success animation
    showNotification(type === 'income' ? 'Pemasukan berhasil ditambahkan! 💚' : 'Pengeluaran berhasil dicatat! 📝');
    
    updateUI();
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-20 right-4 bg-white border-l-4 border-green-500 shadow-xl rounded-lg p-4 transform transition-all duration-500 z-50';
    notification.innerHTML = `
        <p class="text-gray-800 font-semibold">${message}</p>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => notification.remove(), 500);
    }, 2000);
}

// Hapus transaksi
function deleteTransaction(id) {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
        transactions = transactions.filter(t => t.id !== id);
        localStorage.setItem('transactions', JSON.stringify(transactions));
        showNotification('Transaksi berhasil dihapus! 🗑️');
        updateUI();
    }
}

// Get category icon
function getCategoryIcon(category) {
    const icons = {
        'Makanan': '🍔',
        'Transport': '🚗',
        'Kost': '🏠',
        'Kuliah': '📚',
        'Hiburan': '🎮',
        'Uang Bulanan': '💰',
        'Lainnya': '📦'
    };
    return icons[category] || '📦';
}

// Update UI
function updateUI() {
    // Hitung total
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    // Update summary dengan animasi
    document.getElementById('balance').textContent = formatRupiah(balance);
    document.getElementById('income').textContent = formatRupiah(income);
    document.getElementById('expense').textContent = formatRupiah(expense);

    // Update transaction list
    const transactionList = document.getElementById('transactionList');
    
    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <div class="text-center py-12">
                <div class="text-6xl mb-4">📊</div>
                <p class="text-gray-400 font-medium">Belum ada transaksi</p>
            </div>
        `;
        return;
    }

    transactionList.innerHTML = transactions.map(t => `
        <div class="bg-gradient-to-r ${t.type === 'income' ? 'from-green-50 to-emerald-50 border-green-200' : 'from-red-50 to-pink-50 border-red-200'} border-l-4 ${t.type === 'income' ? 'border-l-green-500' : 'border-l-red-500'} rounded-xl p-4 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02]">
            <div class="flex justify-between items-start">
                <div class="flex items-start space-x-3 flex-1">
                    <span class="text-2xl">${getCategoryIcon(t.category)}</span>
                    <div class="flex-1">
                        <h4 class="font-bold text-gray-800 text-lg">${t.description}</h4>
                        <p class="text-sm text-gray-600 mt-1">
                            <span class="inline-flex items-center">
                                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
                                </svg>
                                ${t.category}
                            </span>
                            <span class="mx-2">•</span>
                            <span class="inline-flex items-center">
                                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                                </svg>
                                ${t.date}
                            </span>
                        </p>
                    </div>
                </div>
                <div class="flex flex-col items-end space-y-2">
                    <span class="text-xl font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}">
                        ${t.type === 'income' ? '+' : '-'} ${formatRupiah(t.amount)}
                    </span>
                    <button onclick="deleteTransaction(${t.id})" 
                        class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-semibold transition-all transform hover:scale-105">
                        Hapus
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Initialize
if (document.getElementById('transactionList')) {
    updateUI();
}