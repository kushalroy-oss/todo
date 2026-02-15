// Todo List Application with Local Storage
class TodoApp {
    constructor() {
        this.todos = [];
        this.todoIdCounter = 1;
        
        // Get DOM elements
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        
        // Load todos from local storage
        this.loadFromLocalStorage();
        
        // Bind event listeners
        this.bindEvents();
        
        // Render initial todos
        this.render();
    }
    
    // Bind event listeners
    bindEvents() {
        // Add new todo
        this.addBtn.addEventListener('click', () => this.addTodo());
        
        // Add todo on Enter key press
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
        
        // Clear all todos
        this.clearAllBtn.addEventListener('click', () => this.clearAllTodos());
    }
    
    // Add new todo
    addTodo() {
        const text = this.todoInput.value.trim();
        
        if (text === '') {
            alert('Please enter a task!');
            return;
        }
        
        const newTodo = {
            id: this.todoIdCounter++,
            text: text,
            completed: false
        };
        
        this.todos.push(newTodo);
        this.todoInput.value = '';
        this.todoInput.focus();
        
        this.saveToLocalStorage();
        this.render();
    }
    
    // Delete todo
    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveToLocalStorage();
            this.render();
        }
    }
    
    // Toggle todo completion
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToLocalStorage();
            this.render();
        }
    }
    
    // Edit todo
    editTodo(id, newText) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo && newText.trim() !== '') {
            todo.text = newText.trim();
            this.saveToLocalStorage();
            this.render();
        }
    }
    
    // Clear all todos
    clearAllTodos() {
        if (this.todos.length === 0) {
            alert('No tasks to clear!');
            return;
        }
        
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.todos = [];
            this.saveToLocalStorage();
            this.render();
        }
    }
    
    // Save todos to local storage
    saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
        localStorage.setItem('todoIdCounter', this.todoIdCounter.toString());
    }
    
    // Load todos from local storage
    loadFromLocalStorage() {
        const savedTodos = localStorage.getItem('todos');
        const savedCounter = localStorage.getItem('todoIdCounter');
        
        if (savedTodos) {
            this.todos = JSON.parse(savedTodos);
        }
        
        if (savedCounter) {
            this.todoIdCounter = parseInt(savedCounter);
        }
    }
    
    // Render todos to the DOM
    render() {
        // Clear current list
        this.todoList.innerHTML = '';
        
        // Show empty state if no todos
        if (this.todos.length === 0) {
            this.todoList.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
            return;
        }
        
        // Create todo items
        this.todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <span class="todo-text" onclick="todoApp.toggleTodo(${todo.id})">${this.escapeHtml(todo.text)}</span>
                <div class="todo-buttons">
                    <button class="edit-btn" onclick="todoApp.startEdit(${todo.id})">Edit</button>
                    <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})">Delete</button>
                </div>
            `;
            this.todoList.appendChild(li);
        });
    }
    
    // Start editing a todo
    startEdit(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) return;
        
        const todoItem = event.target.closest('.todo-item');
        const textSpan = todoItem.querySelector('.todo-text');
        
        // Create input field
        const input = document.createElement('input');
        input.type = 'text';
        input.value = todo.text;
        input.className = 'todo-text editing';
        input.maxLength = 100;
        
        // Replace text with input
        textSpan.replaceWith(input);
        input.focus();
        input.select();
        
        // Handle save on Enter or blur
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                this.editTodo(id, newText);
            } else {
                this.render(); // Cancel edit if empty
            }
        };
        
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveEdit();
            }
            if (e.key === 'Escape') {
                this.render(); // Cancel edit
            }
        });
    }
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

// Add some helpful console messages
console.log('📝 Todo List App Loaded!');
console.log('💡 Tip: Your todos are automatically saved to browser storage');