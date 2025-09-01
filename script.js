class ItineraryPlanner {
    constructor() {
        this.cards = [];
        this.todos = [];
        this.cardIdCounter = 1;
        this.todoIdCounter = 1;
        this.editingTodoId = null; // Track which TODO is being edited
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.loadFromStorage();
        this.bindEvents();
        
        // Add a default card if none exist
        if (this.cards.length === 0) {
            this.addCard();
        }
    }

    bindEvents() {
        // Header buttons
        const addBtn = document.getElementById('addCardBtn');
        const todoBtn = document.getElementById('todoToggleBtn');
        const exportBtn = document.getElementById('exportBtn');
        const importFile = document.getElementById('importFile');
        
        if (addBtn) addBtn.addEventListener('click', () => this.addCard());
        if (todoBtn) todoBtn.addEventListener('click', () => this.toggleTodoPanel());
        if (exportBtn) exportBtn.addEventListener('click', () => this.exportData());
        if (importFile) importFile.addEventListener('change', (e) => this.importData(e));

        // Modal events
        const closeModal = document.getElementById('closeModal');
        const closeTodoModal = document.getElementById('closeTodoModal');
        const editForm = document.getElementById('editForm');
        const deleteCardBtn = document.getElementById('deleteCardBtn');
        const addTodoBtn = document.getElementById('addTodoBtn');
        const todoForm = document.getElementById('todoForm');
        
        if (closeModal) closeModal.addEventListener('click', () => this.closeEditModal());
        if (closeTodoModal) closeTodoModal.addEventListener('click', () => this.closeTodoModal());
        if (editForm) editForm.addEventListener('submit', (e) => this.handleSaveCard(e));
        if (deleteCardBtn) deleteCardBtn.addEventListener('click', () => this.deleteCurrentCard());
        if (addTodoBtn) addTodoBtn.addEventListener('click', () => this.openTodoModal());
        if (todoForm) todoForm.addEventListener('submit', (e) => this.handleAddTodo(e));

        // Close modals when clicking outside
        const editModal = document.getElementById('editModal');
        const todoModal = document.getElementById('todoModal');
        
        if (editModal) {
            editModal.addEventListener('click', (e) => {
                if (e.target.id === 'editModal') this.closeEditModal();
            });
        }
        if (todoModal) {
            todoModal.addEventListener('click', (e) => {
                if (e.target.id === 'todoModal') this.closeTodoModal();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case '=':
                case '+':
                    e.preventDefault();
                    this.addCard();
                    break;
                case 's':
                    e.preventDefault();
                    this.exportData();
                    break;
            }
        }
        
        if (e.key === 'Escape') {
            this.closeEditModal();
            this.closeTodoModal();
        }
    }

    addCard() {
        const newCard = {
            id: this.cardIdCounter++,
            dayNumber: `Day ${this.cards.length + 1}`,
            cityName: '',
            itinerary: [],
            restaurants: [],
            thingsToEnsure: []
        };

        this.cards.push(newCard);
        this.renderCards();
        this.saveToStorage();
        
        // Auto-save to Google Drive if connected
        this.autoSaveToGoogleDrive();
        
        // Auto-open edit modal for new card
        this.editCard(newCard.id);
    }

    editCard(cardId) {
        const card = this.cards.find(c => c.id === cardId);
        if (!card) return;

        // Populate form with current data
        document.getElementById('dayNumber').value = card.dayNumber;
        document.getElementById('cityName').value = card.cityName;
        document.getElementById('itinerary').value = card.itinerary.join('\n');
        document.getElementById('restaurants').value = card.restaurants.join('\n');
        document.getElementById('thingsToEnsure').value = card.thingsToEnsure.join('\n');

        // Store current card ID for saving
        document.getElementById('editForm').dataset.cardId = cardId;
        
        // Show modal
        document.getElementById('editModal').classList.add('active');
        document.getElementById('dayNumber').focus();
    }

    handleSaveCard(e) {
        e.preventDefault();
        const cardId = parseInt(document.getElementById('editForm').dataset.cardId);
        const card = this.cards.find(c => c.id === cardId);
        
        if (!card) return;

        // Update card data
        card.dayNumber = document.getElementById('dayNumber').value.trim();
        card.cityName = document.getElementById('cityName').value.trim();
        card.itinerary = this.parseTextareaLines(document.getElementById('itinerary').value);
        card.restaurants = this.parseTextareaLines(document.getElementById('restaurants').value);
        card.thingsToEnsure = this.parseTextareaLines(document.getElementById('thingsToEnsure').value);

        this.renderCards();
        this.closeEditModal();
        this.saveToStorage();
        
        // Auto-save to Google Drive if connected
        this.autoSaveToGoogleDrive();
    }

    parseTextareaLines(text) {
        return text.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
    }

    deleteCurrentCard() {
        const cardId = parseInt(document.getElementById('editForm').dataset.cardId);
        const cardIndex = this.cards.findIndex(c => c.id === cardId);
        
        if (cardIndex === -1) return;
        
        if (this.cards.length === 1) {
            alert('Cannot delete the last remaining card. Add another card first.');
            return;
        }

        if (confirm('Are you sure you want to delete this day?')) {
            this.cards.splice(cardIndex, 1);
            
            this.renderCards();
            this.closeEditModal();
            this.saveToStorage();
        }
    }

    closeEditModal() {
        document.getElementById('editModal').classList.remove('active');
    }

    duplicateCard(cardId) {
        const card = this.cards.find(c => c.id === cardId);
        if (!card) return;

        const duplicatedCard = {
            id: this.cardIdCounter++,
            dayNumber: `${card.dayNumber} (Copy)`,
            cityName: card.cityName,
            itinerary: [...card.itinerary],
            restaurants: [...card.restaurants],
            thingsToEnsure: [...card.thingsToEnsure]
        };

        this.cards.push(duplicatedCard);
        this.renderCards();
        this.updateNavigation();
        this.saveToStorage();
    }

    renderCards() {
        const container = document.getElementById('cardsContainer');
        container.innerHTML = '';

        this.cards.forEach((card, index) => {
            const cardElement = this.createCardElement(card, index);
            container.appendChild(cardElement);
        });
        
        // Reset all card styling after render
        setTimeout(() => {
            const cards = document.querySelectorAll('.itinerary-card');
            cards.forEach(card => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            });
        }, 100);
    }

    createCardElement(card, index) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'itinerary-card fade-in';
        // Show all cards vertically
        cardDiv.style.display = 'block';

        const itineraryItems = card.itinerary.map(item => {
            const timeMatch = item.match(/^(\d{1,2}:\d{2})\s*-\s*(.+)$/);
            if (timeMatch) {
                return `<li><span class="time-prefix">${timeMatch[1]}</span> ${timeMatch[2]}</li>`;
            }
            return `<li>${item}</li>`;
        }).join('');

        const restaurantItems = card.restaurants.map(item => `<li>${item}</li>`).join('');
        const thingsToEnsureItems = card.thingsToEnsure.map(item => `<li>${item}</li>`).join('');

        cardDiv.innerHTML = `
            <div class="card-header">
                <div class="day-number">${card.dayNumber}</div>
                <h2 class="city-name">${card.cityName || 'Enter City Name'}</h2>
                <div class="card-actions">
                    <button onclick="app.editCard(${card.id})" title="Edit Day">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="app.duplicateCard(${card.id})" title="Duplicate Day">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
            </div>

            <div class="card-section">
                <h3 class="section-title">
                    <i class="fas fa-clock"></i> Itinerary
                </h3>
                <div class="section-content itinerary">
                    ${itineraryItems ? `<ul>${itineraryItems}</ul>` : '<div class="empty-state">No itinerary items added yet</div>'}
                </div>
            </div>

            <div class="card-section">
                <h3 class="section-title">
                    <i class="fas fa-utensils"></i> Restaurants
                </h3>
                <div class="section-content restaurants">
                    ${restaurantItems ? `<ul>${restaurantItems}</ul>` : '<div class="empty-state">No restaurants added yet</div>'}
                </div>
            </div>

            <div class="card-section">
                <h3 class="section-title">
                    <i class="fas fa-clipboard-check"></i> Things to Ensure
                </h3>
                <div class="section-content things-to-ensure">
                    ${thingsToEnsureItems ? `<ul>${thingsToEnsureItems}</ul>` : '<div class="empty-state">No items added yet</div>'}
                </div>
            </div>
        `;

        // Add route connector for all cards except the last one
        if (index < this.cards.length - 1) {
            const routeConnector = document.createElement('div');
            routeConnector.className = 'route-connector';
            routeConnector.innerHTML = '<i class="fas fa-chevron-down"></i>';
            cardDiv.appendChild(routeConnector);
        }

        return cardDiv;
    }

    // TODO functionality
    toggleTodoPanel() {
        const panel = document.getElementById('todoPanel');
        panel.classList.toggle('active');
        this.renderTodos();
    }

    openTodoModal() {
        this.editingTodoId = null; // Reset editing state
        document.getElementById('todoModal').classList.add('active');
        document.getElementById('todoText').focus();
        
        // Update modal title for adding
        document.querySelector('#todoModal .modal-header h3').textContent = 'Add TODO Item';
        document.querySelector('#todoForm button[type="submit"]').innerHTML = '<i class="fas fa-plus"></i> Add TODO';
    }

    editTodo(todoId) {
        const todo = this.todos.find(t => t.id === todoId);
        if (!todo) return;

        this.editingTodoId = todoId;
        document.getElementById('todoText').value = todo.text;
        document.getElementById('todoModal').classList.add('active');
        document.getElementById('todoText').focus();
        
        // Update modal title for editing
        document.querySelector('#todoModal .modal-header h3').textContent = 'Edit TODO Item';
        document.querySelector('#todoForm button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Save TODO';
    }

    closeTodoModal() {
        document.getElementById('todoModal').classList.remove('active');
        document.getElementById('todoForm').reset();
        this.editingTodoId = null; // Reset editing state
        
        // Reset modal title and button text
        document.querySelector('#todoModal .modal-header h3').textContent = 'Add TODO Item';
        document.querySelector('#todoForm button[type="submit"]').innerHTML = '<i class="fas fa-plus"></i> Add TODO';
    }

    handleAddTodo(e) {
        e.preventDefault();
        const todoText = document.getElementById('todoText').value.trim();
        
        if (todoText) {
            if (this.editingTodoId) {
                // Edit existing TODO
                const todo = this.todos.find(t => t.id === this.editingTodoId);
                if (todo) {
                    todo.text = todoText;
                }
            } else {
                // Add new TODO
                const newTodo = {
                    id: this.todoIdCounter++,
                    text: todoText,
                    completed: false,
                    createdAt: new Date().toISOString()
                };
                this.todos.push(newTodo);
            }

            this.renderTodos();
            this.closeTodoModal();
            this.saveToStorage();
            
            // Auto-save to Google Drive if connected
            this.autoSaveToGoogleDrive();
        }
    }

    toggleTodo(todoId) {
        const todo = this.todos.find(t => t.id === todoId);
        if (todo) {
            todo.completed = !todo.completed;
            this.renderTodos();
            this.saveToStorage();
            
            // Auto-save to Google Drive if connected
            this.autoSaveToGoogleDrive();
        }
    }

    deleteTodo(todoId) {
        const todoIndex = this.todos.findIndex(t => t.id === todoId);
        if (todoIndex !== -1) {
            this.todos.splice(todoIndex, 1);
            this.renderTodos();
            this.saveToStorage();
            
            // Auto-save to Google Drive if connected
            this.autoSaveToGoogleDrive();
        }
    }

    renderTodos() {
        const container = document.getElementById('todoList');
        
        if (this.todos.length === 0) {
            container.innerHTML = '<div class="empty-state">No TODO items yet</div>';
            return;
        }

        container.innerHTML = this.todos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                       onchange="app.toggleTodo(${todo.id})">
                <span>${todo.text}</span>
                <div class="todo-actions">
                    <button class="edit-todo" onclick="app.editTodo(${todo.id})" title="Edit TODO">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-todo" onclick="app.deleteTodo(${todo.id})" title="Delete TODO">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Local Storage
    saveToStorage() {
        const data = {
            cards: this.cards,
            todos: this.todos,
            cardIdCounter: this.cardIdCounter,
            todoIdCounter: this.todoIdCounter
        };
        localStorage.setItem('itineraryPlannerData', JSON.stringify(data));
    }

    loadFromStorage() {
        const data = localStorage.getItem('itineraryPlannerData');
        if (data) {
            try {
                const parsed = JSON.parse(data);
                this.cards = parsed.cards || [];
                this.todos = parsed.todos || [];
                this.cardIdCounter = parsed.cardIdCounter || 1;
                this.todoIdCounter = parsed.todoIdCounter || 1;
                
                this.renderCards();
                this.renderTodos();
            } catch (error) {
                console.error('Error loading data from storage:', error);
            }
        }
    }

    // Export/Import functionality
    exportData() {
        const data = this.getExportData();
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        // Create a more descriptive filename
        const date = new Date().toISOString().split('T')[0];
        const cities = data.metadata.cities.slice(0, 2).join('-') || 'itinerary';
        a.download = `${cities}-${date}.json`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Show success message
        this.showNotification(`Exported ${data.metadata.totalDays} days and ${data.metadata.totalTodos} todos successfully!`, 'success');
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Handle both old and new data formats
                const cards = data.cards || [];
                const todos = data.todos || [];
                
                // Validate the data structure
                if (!Array.isArray(cards) && !Array.isArray(todos)) {
                    throw new Error('Invalid file format');
                }
                
                const importMessage = data.metadata 
                    ? `Import ${data.metadata.totalDays || cards.length} days and ${data.metadata.totalTodos || todos.length} todos?`
                    : `Import ${cards.length} days and ${todos.length} todos?`;
                
                if (confirm(`${importMessage}\n\nThis will replace all current data. Are you sure?`)) {
                    this.cards = cards;
                    this.todos = todos;
                    
                    // Reset counters to prevent ID conflicts
                    if (this.cards.length > 0) {
                        this.cardIdCounter = Math.max(...this.cards.map(c => c.id), 0) + 1;
                    }
                    if (this.todos.length > 0) {
                        this.todoIdCounter = Math.max(...this.todos.map(t => t.id), 0) + 1;
                    }
                    
                    // If no cards exist after import, add a default one
                    if (this.cards.length === 0) {
                        this.addCard();
                    } else {
                        this.renderCards();
                    }
                    
                    this.renderTodos();
                    this.saveToStorage();
                    
                    const successMessage = data.metadata 
                        ? `Imported ${data.metadata.totalDays || cards.length} days and ${data.metadata.totalTodos || todos.length} todos successfully!`
                        : `Imported ${cards.length} days and ${todos.length} todos successfully!`;
                    
                    this.showNotification(successMessage, 'success');
                }
            } catch (error) {
                this.showNotification('Error importing data. Please check the file format.', 'error');
                console.error('Import error:', error);
            }
        };
        reader.readAsText(file);
        
        // Reset the file input
        event.target.value = '';
    }

    // Show notification to user
    showNotification(message, type = 'info') {
        // Remove any existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    getExportData() {
        const totalDays = this.cards.length;
        const totalTodos = this.todos.length;
        const completedTodos = this.todos.filter(todo => todo.completed).length;
        
        return {
            metadata: {
                appName: 'Itinerary Planner',
                version: '1.0',
                exportedAt: new Date().toISOString(),
                totalDays: totalDays,
                totalTodos: totalTodos,
                completedTodos: completedTodos,
                cities: this.cards.map(card => card.cityName).filter(city => city.trim() !== '')
            },
            cards: this.cards,
            todos: this.todos
        };
    }

    // Print functionality
    printItinerary() {
        const printWindow = window.open('', '_blank');
        const cards = this.cards.map(card => this.createPrintCard(card)).join('');
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Itinerary - ${new Date().toLocaleDateString()}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .card { margin-bottom: 30px; page-break-inside: avoid; }
                    .card-header { border-bottom: 2px solid #ddd; padding-bottom: 10px; margin-bottom: 15px; }
                    .day-number { color: #667eea; font-weight: bold; }
                    .city-name { font-size: 1.5em; margin: 5px 0; }
                    .section { margin-bottom: 15px; }
                    .section-title { font-weight: bold; color: #333; margin-bottom: 5px; }
                    ul { margin: 0; padding-left: 20px; }
                    li { margin-bottom: 3px; }
                </style>
            </head>
            <body>
                <h1>Travel Itinerary</h1>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
                ${cards}
            </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.print();
    }

    createPrintCard(card) {
        const itineraryItems = card.itinerary.map(item => `<li>${item}</li>`).join('');
        const restaurantItems = card.restaurants.map(item => `<li>${item}</li>`).join('');
        const thingsToEnsureItems = card.thingsToEnsure.map(item => `<li>${item}</li>`).join('');

        return `
            <div class="card">
                <div class="card-header">
                    <div class="day-number">${card.dayNumber}</div>
                    <h2 class="city-name">${card.cityName}</h2>
                </div>
                
                <div class="section">
                    <div class="section-title">Itinerary:</div>
                    ${itineraryItems ? `<ul>${itineraryItems}</ul>` : '<p>No items</p>'}
                </div>
                
                <div class="section">
                    <div class="section-title">Restaurants:</div>
                    ${restaurantItems ? `<ul>${restaurantItems}</ul>` : '<p>No restaurants</p>'}
                </div>
                
                <div class="section">
                    <div class="section-title">Things to Ensure:</div>
                    ${thingsToEnsureItems ? `<ul>${thingsToEnsureItems}</ul>` : '<p>No items</p>'}
                </div>
            </div>
        `;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ItineraryPlanner();
});

// Add some helpful keyboard shortcuts info
document.addEventListener('DOMContentLoaded', () => {
    console.log('Itinerary Planner Keyboard Shortcuts:');
    console.log('• Ctrl/Cmd + Plus: Add new card');
    console.log('• Ctrl/Cmd + S: Export data');
    console.log('• Escape: Close modals');
});
