/* ========================================== */
/* CALENDAR SYSTEM - Professional Booking     */
/* ========================================== */

class CalendarBooking {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.currentDate = new Date();
        this.selectedDate = null;
        this.selectedTime = null;
        
        // Available hours: Mon-Fri 8-12 AM and 2-5 PM (50 min sessions)
        this.availableHours = {
            morning: ['08:00', '08:50', '09:40', '10:30', '11:20'],
            afternoon: ['14:00', '14:50', '15:40', '16:30']
        };
        
        this.init();
    }
    
    init() {
        this.render();
        this.attachEventListeners();
    }
    
    render() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        
        const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        
        let html = `
            <div class="calendar-wrapper">
                <div class="calendar-header">
                    <h3>Selecciona Fecha y Hora</h3>
                    <div class="calendar-nav">
                        <button class="btn-prev" aria-label="Mes anterior">‹</button>
                        <span class="current-month">${monthNames[month]} ${year}</span>
                        <button class="btn-next" aria-label="Mes siguiente">›</button>
                    </div>
                </div>
                
                <div class="calendar-grid">
        `;
        
        // Day headers
        dayNames.forEach(day => {
            html += `<div class="calendar-day-header">${day}</div>`;
        });
        
        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            html += `<div class="calendar-day other-month"><span class="calendar-day-number">${day}</span></div>`;
        }
        
        // Current month days
        const today = new Date();
        for (let day = 1; day <= daysInMonth; day++) {
            const currentDay = new Date(year, month, day);
            const dayOfWeek = currentDay.getDay();
            const isPast = currentDay < new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const isToday = currentDay.toDateString() === today.toDateString();
            const isSelected = this.selectedDate && currentDay.toDateString() === this.selectedDate.toDateString();
            
            let classes = 'calendar-day';
            if (isPast || isWeekend) classes += ' disabled';
            if (isToday) classes += ' today';
            if (isSelected) classes += ' selected';
            if (!isPast && !isWeekend) classes += ' has-slots';
            
            html += `
                <div class="${classes}" data-date="${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}">
                    <span class="calendar-day-number">${day}</span>
                </div>
            `;
        }
        
        // Next month days
        const totalCells = firstDay + daysInMonth;
        const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let day = 1; day <= remainingCells; day++) {
            html += `<div class="calendar-day other-month"><span class="calendar-day-number">${day}</span></div>`;
        }
        
        html += `</div>`; // close calendar-grid
        
        // Time slots
        if (this.selectedDate) {
            html += this.renderTimeSlots();
        }
        
        html += `</div>`; // close calendar-wrapper
        
        this.container.innerHTML = html;
    }
    
    renderTimeSlots() {
        const allSlots = [...this.availableHours.morning, ...this.availableHours.afternoon];
        
        let html = `
            <div class="time-slots">
                <h4>Horarios Disponibles</h4>
                <div class="time-slots-grid">
        `;
        
        allSlots.forEach(time => {
            const isSelected = this.selectedTime === time;
            const classes = isSelected ? 'time-slot selected' : 'time-slot';
            html += `<div class="${classes}" data-time="${time}">${time}</div>`;
        });
        
        html += `
                </div>
            </div>
        `;
        
        return html;
    }
    
    attachEventListeners() {
        // Navigation buttons
        this.container.querySelector('.btn-prev')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.render();
            this.attachEventListeners();
        });
        
        this.container.querySelector('.btn-next')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.render();
            this.attachEventListeners();
        });
        
        // Day selection
        this.container.querySelectorAll('.calendar-day:not(.disabled):not(.other-month)').forEach(day => {
            day.addEventListener('click', (e) => {
                const dateStr = e.currentTarget.dataset.date;
                this.selectedDate = new Date(dateStr + 'T12:00:00');
                this.selectedTime = null;
                this.render();
                this.attachEventListeners();
                this.updateFormFields();
            });
        });
        
        // Time slot selection
        this.container.querySelectorAll('.time-slot:not(.unavailable)').forEach(slot => {
            slot.addEventListener('click', (e) => {
                this.selectedTime = e.currentTarget.dataset.time;
                this.render();
                this.attachEventListeners();
                this.updateFormFields();
            });
        });
    }
    
    updateFormFields() {
        if (this.selectedDate && this.selectedTime) {
            const dateInput = document.getElementById('bdate');
            const timeInput = document.getElementById('btime');
            
            if (dateInput) {
                const year = this.selectedDate.getFullYear();
                const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
                const day = String(this.selectedDate.getDate()).padStart(2, '0');
                dateInput.value = `${year}-${month}-${day}`;
            }
            
            if (timeInput) {
                timeInput.value = this.selectedTime;
            }
            
            const confirmDiv = document.getElementById('booking-confirmation');
            if (confirmDiv) {
                const dateStr = this.selectedDate.toLocaleDateString('es-CO', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                });
                confirmDiv.innerHTML = `
                    <div style="background: var(--complementary--100); padding: 1rem; border-radius: 8px; margin-top: 1rem; border-left: 4px solid var(--primary);">
                        <strong>✓ Selección:</strong> ${dateStr} a las ${this.selectedTime}
                    </div>
                `;
            }
        }
    }
}

// Initialize calendar
document.addEventListener('DOMContentLoaded', () => {
    const calendarContainer = document.getElementById('calendar-booking');
    if (calendarContainer) {
        window.bookingCalendar = new CalendarBooking('calendar-booking');
    }
});
