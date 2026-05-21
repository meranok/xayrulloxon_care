// ============================================
// Xayrulloxon Care - Main Application Logic
// Version: 2.0
// Theme: Feruza Rang (Turquoise)
// For: Kamolov Xayrulloxon & Ra'no Kamolova
// ============================================

// Global variables
let sugarReadings = [];
let checklist = {
    medicine: false,
    walked: false,
    water: false,
    feet: false,
    noSweets: false,
    earlyDinner: false
};

let checklistOrder = [
    { id: 'medicine', label: '💊 Dori ichdim', emoji: '💊' },
    { id: 'walked', label: '🚶 15 daqiqa yurdim', emoji: '🚶' },
    { id: 'water', label: '💧 6 stakan suv ichdim', emoji: '💧' },
    { id: 'feet', label: '👣 Oyoqlarimni tekshirdim', emoji: '👣' },
    { id: 'noSweets', label: '🍬 Shirinlik yemadim', emoji: '🍬' },
    { id: 'earlyDinner', label: '🌙 Kechki ovqat 20:00 dan oldin', emoji: '🌙' }
];

let chart = null;
let streakDays = 0;

// ============================================
// LOAD & SAVE FUNCTIONS
// ============================================

function loadData() {
    const savedSugar = localStorage.getItem('xayrulloxon_sugar');
    if (savedSugar) {
        sugarReadings = JSON.parse(savedSugar);
    }
    
    const savedChecklist = localStorage.getItem('xayrulloxon_checklist');
    if (savedChecklist) {
        checklist = JSON.parse(savedChecklist);
    }
    
    // Daily reset for checklist
    const lastDate = localStorage.getItem('xayrulloxon_last_date');
    const today = new Date().toDateString();
    if (lastDate !== today) {
        for (let key in checklist) {
            checklist[key] = false;
        }
        localStorage.setItem('xayrulloxon_checklist', JSON.stringify(checklist));
        localStorage.setItem('xayrulloxon_last_date', today);
    }
    
    // Calculate streak
    calculateStreak();
}

function saveSugar() {
    localStorage.setItem('xayrulloxon_sugar', JSON.stringify(sugarReadings));
    checkHighSugarAndNotify();
    updateAllDisplays();
}

function saveChecklist() {
    localStorage.setItem('xayrulloxon_checklist', JSON.stringify(checklist));
    updateAllDisplays();
}

// ============================================
// STREAK CALCULATION
// ============================================

function calculateStreak() {
    if (sugarReadings.length === 0) {
        streakDays = 0;
        return;
    }
    
    let streak = 0;
    const today = new Date().toDateString();
    const readingsByDate = {};
    
    for (let i = 0; i < sugarReadings.length; i++) {
        const reading = sugarReadings[i];
        const date = new Date(reading.date).toDateString();
        if (!readingsByDate[date]) {
            readingsByDate[date] = [];
        }
        readingsByDate[date].push(reading.value);
    }
    
    // Check today
    if (readingsByDate[today]) {
        streak = 1;
        // Check previous days
        let checkDate = new Date();
        for (let i = 1; i <= 30; i++) {
            checkDate.setDate(checkDate.getDate() - 1);
            const dateStr = checkDate.toDateString();
            if (readingsByDate[dateStr]) {
                streak++;
            } else {
                break;
            }
        }
    }
    
    streakDays = streak;
    localStorage.setItem('xayrulloxon_streak', streakDays);
}

// ============================================
// NOTIFICATION SYSTEM
// ============================================

function checkHighSugarAndNotify() {
    if (sugarReadings.length === 0) return;
    
    const last = sugarReadings[sugarReadings.length - 1].value;
    const dadPhone = localStorage.getItem('dad_phone');
    
    // Check for alert banner on page
    let alertBanner = document.getElementById('highSugarAlert');
    
    // High sugar alert (>10 mmol/L)
    if (last > 10) {
        if (alertBanner) {
            alertBanner.style.display = 'block';
            alertBanner.innerHTML = '⚠️ OGOHLANTIRISH! Qon shakaringiz juda yuqori (' + last + ' mmol/L)!';
        }
        
        console.log("📱 ALERT to " + dadPhone + ": Sugar is " + last + " mmol/L - HIGH!");
        
        // Store alert in history
        const alerts = JSON.parse(localStorage.getItem('xayrulloxon_alerts') || '[]');
        alerts.push({
            type: 'high_sugar',
            value: last,
            date: new Date().toISOString(),
            acknowledged: false
        });
        localStorage.setItem('xayrulloxon_alerts', JSON.stringify(alerts.slice(-50)));
    } 
    // Low sugar alert (<4 mmol/L)
    else if (last < 4) {
        if (alertBanner) {
            alertBanner.style.display = 'block';
            alertBanner.innerHTML = '🚨 DIQQAT! Qon shakaringiz juda past (' + last + ' mmol/L)! Darhol shirin choy iching!';
        }
        
        console.log("📱 ALERT to " + dadPhone + ": Sugar is " + last + " mmol/L - LOW!");
        
        const alerts = JSON.parse(localStorage.getItem('xayrulloxon_alerts') || '[]');
        alerts.push({
            type: 'low_sugar',
            value: last,
            date: new Date().toISOString(),
            acknowledged: false
        });
        localStorage.setItem('xayrulloxon_alerts', JSON.stringify(alerts.slice(-50)));
    } 
    else {
        if (alertBanner) {
            alertBanner.style.display = 'none';
        }
    }
}

// ============================================
// UI UPDATE FUNCTIONS
// ============================================

function updateAllDisplays() {
    updateHomeScreen();
    updateChart();
    updateStats();
    updateChecklistProgress();
    updateAIInsight();
}

function updateHomeScreen() {
    const last = sugarReadings.length > 0 ? sugarReadings[sugarReadings.length - 1].value : null;
    const lastValueElem = document.getElementById('lastSugarValue');
    const statusElem = document.getElementById('sugarStatus');
    const quickLastSugar = document.getElementById('quickLastSugar');
    
    if (last !== null) {
        if (lastValueElem) lastValueElem.innerText = last + ' mmol/L';
        if (quickLastSugar) quickLastSugar.innerText = last + ' mmol/L';
        
        let colorClass = 'sugar-normal';
        let statusText = '✅ Yaxshi (4-7 mmol/L)';
        
        if (last > 10) {
            colorClass = 'sugar-danger';
            statusText = '⚠️ JUDA YUQORI! Darhol shifokorga murojaat qiling!';
        } else if (last > 7) {
            colorClass = 'sugar-warning';
            statusText = '⚠️ Yuqori (7-10) - Ehtiyot bo\'ling';
        } else if (last < 4) {
            colorClass = 'sugar-danger';
            statusText = '⚠️ PAST! Darhol shirin narsa bering!';
        }
        
        if (lastValueElem) lastValueElem.className = 'sugar-value ' + colorClass;
        if (statusElem) {
            statusElem.innerHTML = '<div class="sugar-status-badge" style="background: ' + (last > 10 ? '#fee' : '#e8f5e9') + ';">' + statusText + '</div>';
        }
    } else {
        if (lastValueElem) {
            lastValueElem.innerText = '—';
            lastValueElem.className = 'sugar-value';
        }
        if (quickLastSugar) quickLastSugar.innerText = '—';
        if (statusElem) statusElem.innerHTML = '';
    }
    
    // Render checklist
    const container = document.getElementById('checklistContainer');
    if (container) {
        container.innerHTML = '';
        for (let i = 0; i < checklistOrder.length; i++) {
            const item = checklistOrder[i];
            const div = document.createElement('div');
            div.className = 'checklist-item';
            div.innerHTML = '<input type="checkbox" id="chk_' + item.id + '" ' + (checklist[item.id] ? 'checked' : '') + '><label for="chk_' + item.id + '">' + item.label + '</label>';
            
            const chk = div.querySelector('input');
            chk.onclick = function(e) {
                checklist[item.id] = e.target.checked;
                saveChecklist();
                updateAllDisplays();
            };
            container.appendChild(div);
        }
    }
}

function updateStats() {
    const avgSugarElem = document.getElementById('avgSugar');
    const checklistProgressElem = document.getElementById('checklistProgress');
    const streakElem = document.getElementById('streakDays');
    
    if (avgSugarElem) {
        const last7 = sugarReadings.slice(-7);
        if (last7.length > 0) {
            let sum = 0;
            for (let i = 0; i < last7.length; i++) {
                sum = sum + last7[i].value;
            }
            const avg = (sum / last7.length).toFixed(1);
            avgSugarElem.innerText = avg;
        } else {
            avgSugarElem.innerText = '—';
        }
    }
    
    if (checklistProgressElem) {
        let completed = 0;
        for (let key in checklist) {
            if (checklist[key]) completed++;
        }
        const percent = Math.round((completed / checklistOrder.length) * 100);
        checklistProgressElem.innerText = percent + '%';
    }
    
    if (streakElem) {
        streakElem.innerText = streakDays;
    }
}

function updateChecklistProgress() {
    let completed = 0;
    for (let key in checklist) {
        if (checklist[key]) completed++;
    }
    const percent = (completed / checklistOrder.length) * 100;
    const progressFill = document.getElementById('checklistProgressFill');
    if (progressFill) {
        progressFill.style.width = percent + '%';
    }
    
    // Update medication status
    const medStatus = document.getElementById('medicationStatus');
    if (medStatus) {
        if (checklist.medicine) {
            medStatus.innerHTML = "✅ Bugun dori qabul qilingan";
        } else {
            medStatus.innerHTML = "⏳ Dori hali qabul qilinmagan";
        }
    }
}

function updateChart() {
    const canvas = document.getElementById('sugarChart');
    if (!canvas) return;
    
    const last7 = sugarReadings.slice(-7);
    const labels = [];
    const values = [];
    
    for (let i = 0; i < last7.length; i++) {
        const date = new Date(last7[i].date);
        labels.push((date.getMonth() + 1) + '/' + date.getDate());
        values.push(last7[i].value);
    }
    
    const ctx = canvas.getContext('2d');
    if (chart) chart.destroy();
    
    if (labels.length === 0) {
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Maʼlumot yo\'q'],
                datasets: [{
                    label: 'Qon shakar (mmol/L)',
                    data: [0],
                    borderColor: '#20B2AA',
                    backgroundColor: 'rgba(32, 178, 170, 0.1)',
                    borderWidth: 3
                }]
            },
            options: { responsive: true, maintainAspectRatio: true }
        });
        return;
    }
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Qon shakar (mmol/L)',
                data: values,
                borderColor: '#20B2AA',
                backgroundColor: 'rgba(32, 178, 170, 0.1)',
                borderWidth: 3,
                tension: 0.3,
                fill: true,
                pointBackgroundColor: '#20B2AA',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' },
                tooltip: { 
                    callbacks: { 
                        label: function(context) {
                            return context.raw + ' mmol/L';
                        } 
                    } 
                }
            },
            scales: {
                y: {
                    min: 2,
                    max: 18,
                    title: { display: true, text: 'mmol/L' }
                }
            }
        }
    });
}

function updateAIInsight() {
    const insightDiv = document.getElementById('aiInsight');
    if (!insightDiv) return;
    
    const last = sugarReadings.length > 0 ? sugarReadings[sugarReadings.length - 1].value : null;
    let completed = 0;
    for (let key in checklist) {
        if (checklist[key]) completed++;
    }
    
    if (last === null) {
        insightDiv.innerHTML = "🌟 Xush kelibsiz! Birinchi qon shakar o'lchovini qo'shing, men sizga maslahat beraman.";
        return;
    }
    
    if (last > 10) {
        insightDiv.innerHTML = "⚠️ Qon shakaringiz me'yordan yuqori. Ko'p suv iching va shifokoringizga murojaat qiling. Ra'no sizga yordam beradi.";
    } else if (last > 7) {
        insightDiv.innerHTML = "📈 Qon shakaringiz biroz yuqori. 15 daqiqa sayr qilish yoki ko'k choy ichish yordam berishi mumkin.";
    } else if (last < 4) {
        insightDiv.innerHTML = "🍬 Qon shakaringiz past! Darhol bir stakan shirin choy yoki shakar bering va 15 daqiqadan keyin qayta o'lchang.";
    } else {
        const encouragements = [
            "🌟 Ajoyib! Qon shakaringiz normal. Shu tarzda davom eting!",
            "💪 Sog'lig'ingiz yaxshi yo'nalishda. Ra'no siz bilan faxrlanadi.",
            "🥗 Kunlik vazifalarni bajaring va sog'lom ovqatlaning.",
            "❤️ Har bir to'g'ri tanlov uzoq umr garovidir."
        ];
        const randomIndex = Math.floor(Math.random() * encouragements.length);
        insightDiv.innerHTML = encouragements[randomIndex];
    }
    
    if (completed === checklistOrder.length) {
        insightDiv.innerHTML += "<br><br>🎉 Bugun barcha vazifalarni bajardingiz! Siz ajoyibsiz!";
    } else if (completed > 0) {
        insightDiv.innerHTML += "<br><br>✅ Bugun " + completed + " ta vazifa bajarildi. Davom eting!";
    }
}

// ============================================
// SUGAR LOGGING MODAL
// ============================================

function setupSugarModal() {
    const saveBtn = document.getElementById('saveSugarBtn');
    if (saveBtn) {
        saveBtn.onclick = function() {
            const sugarInput = document.getElementById('sugarInput');
            const val = parseFloat(sugarInput.value);
            
            if (isNaN(val) || val < 1 || val > 30) {
                alert("Iltimos, 1-30 oralig'ida son kiriting (mmol/L)");
                return;
            }
            
            const mealSelect = document.getElementById('mealTime');
            const meal = mealSelect ? mealSelect.value : 'before';
            
            const notesTextarea = document.getElementById('sugarNotes');
            const notes = notesTextarea ? notesTextarea.value : '';
            
            sugarReadings.push({
                value: val,
                date: new Date().toISOString(),
                meal: meal,
                notes: notes
            });
            
            saveSugar();
            
            const modal = document.getElementById('sugarModal');
            if (modal) modal.style.display = 'none';
            
            if (sugarInput) sugarInput.value = '';
            if (notesTextarea) notesTextarea.value = '';
            
            alert("✅ Qon shakar " + val + " mmol/L sifatida qayd etildi. Sog'lig'ingiz kuzatuv ostida.");
        };
    }
    
    const closeBtn = document.getElementById('closeModalBtn');
    if (closeBtn) {
        closeBtn.onclick = function() {
            const modal = document.getElementById('sugarModal');
            if (modal) modal.style.display = 'none';
        };
    }
    
    const quickLogBtn = document.getElementById('quickLogBtn');
    if (quickLogBtn) {
        quickLogBtn.onclick = function() {
            const modal = document.getElementById('sugarModal');
            if (modal) modal.style.display = 'flex';
        };
    }
    
    const showLogBtn = document.getElementById('showLogBtn');
    if (showLogBtn) {
        showLogBtn.onclick = function() {
            const modal = document.getElementById('sugarModal');
            if (modal) modal.style.display = 'flex';
        };
    }
}

// ============================================
// MEDICATION FUNCTIONS
// ============================================

function setupMedicationReminder() {
    const takeBtn = document.getElementById('takeMedicineBtn');
    if (takeBtn) {
        takeBtn.onclick = function() {
            checklist.medicine = true;
            saveChecklist();
            updateAllDisplays();
            
            const medStatus = document.getElementById('medicationStatus');
            if (medStatus) medStatus.innerHTML = "✅ Bugun dori qabul qilingan";
            
            alert("✅ Dori qabul qilinganligi qayd etildi. Ertaga yana eslataman.");
        };
    }
}

// ============================================
// EXPORT FUNCTIONS
// ============================================

function exportReport() {
    const last7 = sugarReadings.slice(-7);
    let avg = 'maʼlumot yo\'q';
    if (last7.length > 0) {
        let sum = 0;
        for (let i = 0; i < last7.length; i++) {
            sum = sum + last7[i].value;
        }
        avg = (sum / last7.length).toFixed(1);
    }
    
    const last = sugarReadings.length > 0 ? sugarReadings[sugarReadings.length - 1].value : 'yo\'q';
    
    let completed = 0;
    for (let key in checklist) {
        if (checklist[key]) completed++;
    }
    
    const report = "╔══════════════════════════════════════╗\n";
    report += "║     XAYRULLOXON CARE HISOBOTI         ║\n";
    report += "╠══════════════════════════════════════╣\n";
    report += "║ Sana: " + new Date().toLocaleDateString('uz-UZ') + "\n";
    report += "║ Bemor: Kamolov Xayrulloxon\n";
    report += "║ Vasiy: Ra'no Kamolova\n";
    report += "╠══════════════════════════════════════╣\n";
    report += "║ 📊 QON SHAKAR MA'LUMOTLARI:\n";
    report += "║   • Oxirgi qiymat: " + last + " mmol/L\n";
    report += "║   • 7 kunlik o'rtacha: " + avg + " mmol/L\n";
    report += "║   • Ketma-ket kun: " + streakDays + " kun\n";
    report += "╠══════════════════════════════════════╣\n";
    report += "║ ✅ VAZIFALAR BAJARILISHI:\n";
    report += "║   • Bajarilgan: " + completed + "/" + checklistOrder.length + "\n";
    report += "╠══════════════════════════════════════╣\n";
    report += "║ 💊 DORI: " + (checklist.medicine ? '✅ Qabul qilingan' : '❌ Qabul qilinmagan') + "\n";
    report += "║ 🚶 YURISH: " + (checklist.walked ? '✅' : '❌') + "\n";
    report += "║ 💧 SUV: " + (checklist.water ? '✅' : '❌') + "\n";
    report += "║ 👣 OYOQ: " + (checklist.feet ? '✅' : '❌') + "\n";
    report += "║ 🍬 SHIRINLIK: " + (checklist.noSweets ? '✅ Yemagan' : '❌ Yegan') + "\n";
    report += "║ 🌙 KECHKI OVQAT: " + (checklist.earlyDinner ? '✅ Vaqtida' : '❌ Kech') + "\n";
    report += "╠══════════════════════════════════════╣\n";
    report += "║ 🩺 TAVSIYALAR:\n";
    report += "║   • Normal qiymat: 4-7 mmol/L\n";
    report += "║   • Kuniga 6-8 stakan suv\n";
    report += "║   • Kuniga 15-30 daqiqa yurish\n";
    report += "║   • Shirinlik va oq undan saqlanish\n";
    report += "╚══════════════════════════════════════╝";
    
    alert(report);
    console.log(report);
    return report;
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadData();
    updateAllDisplays();
    setupMedicationReminder();
    setupSugarModal();
    
    // Setup export button
    const exportBtn = document.getElementById('exportPDFBtn');
    if (exportBtn) {
        exportBtn.onclick = exportReport;
    }
    
    // Setup clear data button (if on report page)
    const clearBtn = document.getElementById('clearDataBtn');
    if (clearBtn) {
        clearBtn.onclick = function() {
            if (confirm("⚠️ Ogohlantirish: Barcha ma'lumotlar butunlay o'chiriladi.\nBu amalni qaytarib bo'lmaydi.\n\nDavom etilsinmi?")) {
                sugarReadings = [];
                for (let key in checklist) {
                    checklist[key] = false;
                }
                saveSugar();
                saveChecklist();
                localStorage.removeItem('xayrulloxon_sugar');
                localStorage.removeItem('xayrulloxon_checklist');
                localStorage.removeItem('xayrulloxon_streak');
                localStorage.removeItem('xayrulloxon_water_count');
                updateAllDisplays();
                alert("✅ Barcha ma'lumotlar tozalandi.");
            }
        };
    }
});