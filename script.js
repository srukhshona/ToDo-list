// Store all todo lists
let todoLists = JSON.parse(localStorage.getItem('todoLists')) || [];
let currentTodoItems = [];

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    showWelcome();
});

// Show welcome section
function showWelcome() {
    hideAllSections();
    document.getElementById('welcomeSection').classList.remove('hidden');
}

// Show add todo section
function showAddTodo() {
    hideAllSections();
    document.getElementById('addTodoSection').classList.remove('hidden');
    
    // Clear input and current todos
    document.getElementById('todoInput').value = '';
    currentTodoItems = [];
    renderCurrentTodos();
}

// Show my lists section
function showMyLists() {
    hideAllSections();
    document.getElementById('myListsSection').classList.remove('hidden');
    renderMyLists();
}

// Hide all sections
function hideAllSections() {
    document.getElementById('welcomeSection').classList.add('hidden');
    document.getElementById('addTodoSection').classList.add('hidden');
    document.getElementById('myListsSection').classList.add('hidden');
}

// Handle enter key press
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addTodoItem();
    }
}

// Add todo item to current list
function addTodoItem() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    
    if (text === '') {
        showAlert('Please write something!', 'warning');
        return;
    }
    
    // Add new todo item
    const newTodo = {
        id: Date.now() + Math.random(),
        text: text,
        completed: false
    };
    
    currentTodoItems.push(newTodo);
    renderCurrentTodos();
    
    // Clear input
    input.value = '';
    
    // Show success message
    showAlert('Todo added!', 'success');
}

// Toggle todo completion
function toggleTodo(id, event) {
    if (event) {
        event.stopPropagation();
    }
    
    // Find and toggle the todo in current items
    const todoIndex = currentTodoItems.findIndex(item => item.id === id);
    if (todoIndex !== -1) {
        currentTodoItems[todoIndex].completed = !currentTodoItems[todoIndex].completed;
        renderCurrentTodos();
        return;
    }
    
    // If not in current items, check if we're in my lists section
    const section = document.getElementById('myListsSection');
    if (!section.classList.contains('hidden')) {
        // Find which list contains this todo
        for (let list of todoLists) {
            const itemIndex = list.items.findIndex(item => item.id === id);
            if (itemIndex !== -1) {
                list.items[itemIndex].completed = !list.items[itemIndex].completed;
                saveToLocalStorage();
                renderMyLists();
                break;
            }
        }
    }
}

// Delete todo from current list
function deleteTodo(id, event) {
    if (event) {
        event.stopPropagation();
    }
    
    currentTodoItems = currentTodoItems.filter(item => item.id !== id);
    renderCurrentTodos();
    showAlert('Todo deleted!', 'info');
}

// Render current todos
function renderCurrentTodos() {
    const todoList = document.getElementById('todoList');
    
    if (currentTodoItems.length === 0) {
        todoList.innerHTML = `
            <li class="empty-state">
                <i>📝</i>
                <p>No items yet. Add your first task!</p>
            </li>
        `;
        return;
    }
    
    todoList.innerHTML = currentTodoItems.map(todo => {
        return `
            <li>
                <div class="checkbox-circle ${todo.completed ? 'completed' : ''}" 
                     onclick="toggleTodo(${todo.id}, event)">
                    <span>✓</span>
                </div>
                <span class="todo-text ${todo.completed ? 'completed' : ''}" 
                      onclick="toggleTodo(${todo.id}, event)">${escapeHtml(todo.text)}</span>
                <button class="delete-todo" onclick="deleteTodo(${todo.id}, event)" title="Delete">
                    🗑️
                </button>
            </li>
        `;
    }).join('');
}

// Create todo list
function createTodoList() {
    if (currentTodoItems.length === 0) {
        showAlert('Add some tasks first!', 'warning');
        return;
    }
    
    // Create new list
    const newList = {
        id: Date.now(),
        title: `Collection ${todoLists.length + 1}`,
        date: new Date().toLocaleString(),
        items: currentTodoItems.map(item => ({
            id: item.id,
            text: item.text,
            completed: item.completed
        }))
    };
    
    todoLists.push(newList);
    saveToLocalStorage();
    
    // Show success message
    showAlert('✨ Your todo list is ready!', 'success');
    
    // Clear current items and redirect to my lists
    currentTodoItems = [];
    showMyLists();
}

// Use existing list
function useList(listId, event) {
    if (event) {
        event.stopPropagation();
    }
    
    const list = todoLists.find(l => l.id === listId);
    if (list) {
        currentTodoItems = list.items.map(item => ({
            id: item.id,
            text: item.text,
            completed: item.completed
        }));
        showAddTodo();
        renderCurrentTodos();
        
        showAlert(`"${list.title}" loaded!`, 'success');
    }
}

// Delete list
function deleteList(listId, event) {
    if (event) {
        event.stopPropagation();
    }
    
    if (confirm('Are you sure you want to delete this collection?')) {
        todoLists = todoLists.filter(list => list.id !== listId);
        saveToLocalStorage();
        renderMyLists();
        
        showAlert('Collection deleted!', 'info');
    }
}

// Toggle todo in saved list
function toggleSavedTodo(listId, todoId, event) {
    if (event) {
        event.stopPropagation();
    }
    
    const list = todoLists.find(l => l.id === listId);
    if (list) {
        const todo = list.items.find(item => item.id === todoId);
        if (todo) {
            todo.completed = !todo.completed;
            saveToLocalStorage();
            renderMyLists();
        }
    }
}

// Render my lists
function renderMyLists() {
    const container = document.getElementById('listsContainer');
    
    if (todoLists.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i>📚</i>
                <h3>No Collections Yet</h3>
                <p>Create your first collection to get started!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = todoLists.map(list => `
        <div class="todo-list-card">
            <div class="list-header">
                <span class="list-title">${escapeHtml(list.title)}</span>
                <span class="list-date">${list.date}</span>
            </div>
            
            <div class="list-items">
                ${list.items.slice(0, 4).map(item => `
                    <div class="list-item">
                        <div class="small-checkbox ${item.completed ? 'completed' : ''}" 
                             onclick="toggleSavedTodo(${list.id}, ${item.id}, event)">
                            <span>✓</span>
                        </div>
                        <span class="item-text ${item.completed ? 'completed' : ''}" 
                              onclick="toggleSavedTodo(${list.id}, ${item.id}, event)">
                            ${escapeHtml(item.text)}
                        </span>
                    </div>
                `).join('')}
                ${list.items.length > 4 ? `
                    <div style="color: rgba(255,255,255,0.3); margin-top: 10px; font-size: 0.9em;">
                        +${list.items.length - 4} more items
                    </div>
                ` : ''}
            </div>
            
            <div class="list-actions">
                <button class="list-action-btn use" onclick="useList(${list.id}, event)">
                    <span>📋</span> Use
                </button>
                <button class="list-action-btn delete" onclick="deleteList(${list.id}, event)">
                    <span>🗑️</span> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Save to localStorage
function saveToLocalStorage() {
    localStorage.setItem('todoLists', JSON.stringify(todoLists));
}

// Show alert message
function showAlert(message, type = 'info') {
    // Remove any existing alerts
    const existingAlert = document.querySelector('.custom-alert');
    if (existingAlert) {
        document.body.removeChild(existingAlert);
    }
    
    // Create alert element
    const alert = document.createElement('div');
    alert.className = 'custom-alert';
    
    // Set background color based on type
    let bgColor = 'rgba(66, 153, 225, 0.3)';
    if (type === 'success') bgColor = 'rgba(72, 187, 120, 0.3)';
    if (type === 'warning') bgColor = 'rgba(236, 201, 75, 0.3)';
    if (type === 'info') bgColor = 'rgba(66, 153, 225, 0.3)';
    
    alert.style.background = bgColor;
    alert.innerHTML = message;
    
    document.body.appendChild(alert);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (document.body.contains(alert)) {
            alert.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(alert)) {
                    document.body.removeChild(alert);
                }
            }, 300);
        }
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add slide out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
// Add this function to script.js
function createDoveParticles(event) {
    const dove = document.querySelector('.floating-icon');
    if (!dove) return;
    
    // Create multiple dove particles
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'dove-particle';
            particle.innerHTML = '🕊️';
            particle.style.left = (event?.clientX || window.innerWidth / 2) + 'px';
            particle.style.top = (event?.clientY || window.innerHeight / 2) + 'px';
            particle.style.position = 'fixed';
            particle.style.fontSize = Math.random() * 20 + 20 + 'px';
            particle.style.zIndex = '9999';
            
            // Random direction
            const angle = (Math.random() * 360) * (Math.PI / 180);
            const velocity = 2;
            particle.style.setProperty('--dx', Math.cos(angle) * velocity);
            particle.style.setProperty('--dy', Math.sin(angle) * velocity);
            
            document.body.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (document.body.contains(particle)) {
                    document.body.removeChild(particle);
                }
            }, 4000);
        }, i * 100);
    }
}

// Add click event listener to the dove
document.addEventListener('DOMContentLoaded', function() {
    showWelcome();
    
    // Add click event to white dove
    const dove = document.querySelector('.floating-icon');
    if (dove) {
        dove.addEventListener('click', createDoveParticles);
    }
});

// Also add to create button dove
document.addEventListener('click', function(event) {
    if (event.target.closest('.btn-create .btn-icon')?.textContent.includes('🕊️')) {
        createDoveParticles(event);
    }
});