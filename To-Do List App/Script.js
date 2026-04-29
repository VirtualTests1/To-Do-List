// 生成唯一ID
const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 获取分类名称
const getCategoryName = (category) => {
    const categories = {
        'work': '工作',
        'life': '生活',
        'study': '学习'
    };
    return categories[category] || category;
};

// 获取优先级名称
const getPriorityName = (priority) => {
    const priorities = {
        'high': '高',
        'medium': '中',
        'low': '低'
    };
    return priorities[priority] || priority;
};

// 检查任务是否过期
const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
};

// 格式化日期显示
const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// 数据迁移：将旧格式数据转换为新格式
const migrateLocalTodos = () => {
    const rawTodos = localStorage.getItem("todos");
    if (!rawTodos) return;
    
    try {
        const todos = JSON.parse(rawTodos);
        
        // 检查是否是旧格式（字符串数组）
        if (Array.isArray(todos) && todos.length > 0 && typeof todos[0] === 'string') {
            console.log('检测到旧格式数据，开始迁移...');
            
            // 转换为新格式
            const migratedTodos = todos.map((todoText, index) => ({
                id: generateId(),
                text: todoText,
                category: 'work',
                priority: 'medium',
                dueDate: null,
                notes: null,
                completed: false,
                createdAt: new Date().toISOString()
            }));
            
            // 保存迁移后的数据
            localStorage.setItem("todos", JSON.stringify(migratedTodos));
            console.log(`已迁移 ${migratedTodos.length} 条数据`);
        }
        // 检查是否是对象数组但缺少id字段
        else if (Array.isArray(todos) && todos.length > 0 && typeof todos[0] === 'object') {
            let needsUpdate = false;
            const updatedTodos = todos.map(todo => {
                if (!todo.id) {
                    needsUpdate = true;
                    return {
                        ...todo,
                        id: generateId(),
                        category: todo.category || 'work',
                        priority: todo.priority || 'medium',
                        dueDate: todo.dueDate || null,
                        notes: todo.notes || null,
                        completed: todo.completed || false,
                        createdAt: todo.createdAt || new Date().toISOString()
                    };
                }
                return todo;
            });
            
            if (needsUpdate) {
                localStorage.setItem("todos", JSON.stringify(updatedTodos));
                console.log('已更新缺失id的任务数据');
            }
        }
    } catch (error) {
        console.error('数据迁移失败:', error);
    }
};

// 获取本地存储中的所有任务
const getLocalTodos = () => {
    let todos;
    if (localStorage.getItem("todos") === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem("todos"));
    }
    return todos;
};

// 保存任务到本地存储
const saveLocalTodos = (todo) => {
    let todos = getLocalTodos();
    todos.push(todo);
    localStorage.setItem("todos", JSON.stringify(todos));
};

// 更新本地存储中的任务
const updateLocalTodo = (updatedTodo) => {
    let todos = getLocalTodos();
    const index = todos.findIndex(todo => todo.id === updatedTodo.id);
    if (index !== -1) {
        todos[index] = updatedTodo;
        localStorage.setItem("todos", JSON.stringify(todos));
    }
};

// 从本地存储删除任务
const deleteLocalTodo = (id) => {
    let todos = getLocalTodos();
    todos = todos.filter(todo => todo.id !== id);
    localStorage.setItem("todos", JSON.stringify(todos));
};

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    // 先执行数据迁移
    migrateLocalTodos();
    
    // 获取DOM元素
    const inputBox = document.getElementById('inputBox');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');
    const categorySelect = document.getElementById('categorySelect');
    const prioritySelect = document.getElementById('prioritySelect');
    const dueDateInput = document.getElementById('dueDate');
    const notesInput = document.getElementById('notes');
    const searchBox = document.getElementById('searchBox');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const totalTasksEl = document.getElementById('totalTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    const completionRateEl = document.getElementById('completionRate');

    let editTodoId = null;

    // 更新统计面板
    const updateStats = () => {
        const todos = getLocalTodos();
        const total = todos.length;
        const completed = todos.filter(todo => todo.completed).length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        totalTasksEl.textContent = total;
        completedTasksEl.textContent = completed;
        completionRateEl.textContent = `${completionRate}%`;
    };

    // 清空输入表单
    const clearInputForm = () => {
        inputBox.value = '';
        categorySelect.value = 'work';
        prioritySelect.value = 'medium';
        dueDateInput.value = '';
        notesInput.value = '';
        addBtn.value = '添加任务';
        editTodoId = null;
    };

    // 填充表单用于编辑
    const fillFormForEdit = (todo) => {
        inputBox.value = todo.text;
        categorySelect.value = todo.category || 'work';
        prioritySelect.value = todo.priority || 'medium';
        dueDateInput.value = todo.dueDate || '';
        notesInput.value = todo.notes || '';
        addBtn.value = '更新任务';
        editTodoId = todo.id;
        inputBox.focus();
    };

    // 创建任务元素
    const createTodoElement = (todo) => {
        // 确保todo对象有所有必要的字段
        const safeTodo = {
            id: todo.id || generateId(),
            text: todo.text || '',
            category: todo.category || 'work',
            priority: todo.priority || 'medium',
            dueDate: todo.dueDate || null,
            notes: todo.notes || null,
            completed: todo.completed || false,
            createdAt: todo.createdAt || new Date().toISOString()
        };

        const li = document.createElement('li');
        li.classList.add('todo-item');
        li.dataset.id = safeTodo.id;
        
        // 应用分类样式
        li.classList.add(`category-${safeTodo.category}`);
        
        // 应用优先级样式
        li.classList.add(`priority-${safeTodo.priority}`);
        
        // 检查是否过期
        if (isOverdue(safeTodo.dueDate) && !safeTodo.completed) {
            li.classList.add('overdue');
        }
        
        // 检查是否完成
        if (safeTodo.completed) {
            li.classList.add('completed');
        }

        // 任务内容容器
        const todoContent = document.createElement('div');
        todoContent.classList.add('todo-content');

        // 任务行容器（用于组织复选框、角标、星标、任务文本）
        const taskRow = document.createElement('div');
        taskRow.classList.add('task-row');

        // 完成复选框
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.classList.add('todo-checkbox');
        checkbox.checked = safeTodo.completed;
        taskRow.appendChild(checkbox);

        // 分类角标
        const categoryBadge = document.createElement('span');
        categoryBadge.classList.add('category-badge', `badge-${safeTodo.category}`);
        categoryBadge.textContent = getCategoryName(safeTodo.category);
        taskRow.appendChild(categoryBadge);

        // 优先级星标
        const priorityStar = document.createElement('span');
        priorityStar.classList.add('priority-star', `star-${safeTodo.priority}`);
        priorityStar.textContent = safeTodo.priority === 'high' ? '★★★' : 
                                    safeTodo.priority === 'medium' ? '★★' : '★';
        taskRow.appendChild(priorityStar);

        // 任务文本
        const taskText = document.createElement('p');
        taskText.classList.add('task-text');
        taskText.textContent = safeTodo.text;
        taskRow.appendChild(taskText);

        // 将任务行添加到内容容器
        todoContent.appendChild(taskRow);

        // 截止日期显示
        if (safeTodo.dueDate) {
            const dueDateSpan = document.createElement('span');
            dueDateSpan.classList.add('due-date');
            dueDateSpan.textContent = `截止: ${formatDate(safeTodo.dueDate)}`;
            todoContent.appendChild(dueDateSpan);
        }

        // 备注显示
        if (safeTodo.notes) {
            const notesSpan = document.createElement('span');
            notesSpan.classList.add('task-notes');
            notesSpan.textContent = `备注: ${safeTodo.notes}`;
            todoContent.appendChild(notesSpan);
        }

        li.appendChild(todoContent);

        // 按钮容器
        const buttonContainer = document.createElement('div');
        buttonContainer.classList.add('button-container');

        // 编辑按钮
        const editBtn = document.createElement('button');
        editBtn.innerText = '编辑';
        editBtn.classList.add('btn', 'editBtn');
        buttonContainer.appendChild(editBtn);

        // 删除按钮
        const deleteBtn = document.createElement('button');
        deleteBtn.innerText = '删除';
        deleteBtn.classList.add('btn', 'deleteBtn');
        buttonContainer.appendChild(deleteBtn);

        li.appendChild(buttonContainer);

        return li;
    };

    // 渲染任务列表
    const renderTodoList = (todos = null) => {
        // 清空现有列表
        todoList.innerHTML = '';
        
        // 如果没有提供任务列表，则使用本地存储中的所有任务
        if (todos === null) {
            todos = getLocalTodos();
        }
        
        // 如果有搜索词，则过滤任务
        const searchText = searchBox.value.trim().toLowerCase();
        if (searchText) {
            todos = todos.filter(todo => 
                todo.text.toLowerCase().includes(searchText) ||
                (todo.notes && todo.notes.toLowerCase().includes(searchText))
            );
        }
        
        // 渲染任务
        todos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
        
        // 更新统计
        updateStats();
    };

    // 切换任务完成状态
    const toggleTodoComplete = (id) => {
        const todos = getLocalTodos();
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            updateLocalTodo(todo);
            renderTodoList();
        }
    };

    // 编辑任务
    const editTodo = (id) => {
        const todos = getLocalTodos();
        const todo = todos.find(t => t.id === id);
        if (todo) {
            fillFormForEdit(todo);
        }
    };

    // 删除任务
    const deleteTodo = (id) => {
        deleteLocalTodo(id);
        renderTodoList();
    };

    // 清空已完成任务
    const clearCompletedTodos = () => {
        let todos = getLocalTodos();
        todos = todos.filter(todo => !todo.completed);
        localStorage.setItem("todos", JSON.stringify(todos));
        renderTodoList();
    };

    // 添加或更新任务
    const addTodo = () => {
        const inputText = inputBox.value.trim();
        if (inputText.length <= 0) {
            alert("请输入任务内容");
            return false;
        }

        const taskData = {
            text: inputText,
            category: categorySelect.value,
            priority: prioritySelect.value,
            dueDate: dueDateInput.value || null,
            notes: notesInput.value.trim() || null,
            completed: false,
            createdAt: new Date().toISOString()
        };

        if (editTodoId) {
            // 更新现有任务
            const todos = getLocalTodos();
            const index = todos.findIndex(todo => todo.id === editTodoId);
            if (index !== -1) {
                // 保留原始的创建时间和完成状态
                taskData.id = todos[index].id;
                taskData.completed = todos[index].completed;
                taskData.createdAt = todos[index].createdAt;
                
                todos[index] = taskData;
                localStorage.setItem("todos", JSON.stringify(todos));
            }
        } else {
            // 添加新任务
            taskData.id = generateId();
            saveLocalTodos(taskData);
        }

        // 清空表单并重新渲染
        clearInputForm();
        renderTodoList();
    };

    // 处理任务列表中的点击事件
    const updateTodo = (e) => {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;
        
        const todoId = todoItem.dataset.id;
        
        if (!todoId) {
            console.error('任务ID未找到');
            return;
        }
        
        // 点击复选框
        if (e.target.classList.contains('todo-checkbox')) {
            toggleTodoComplete(todoId);
            return;
        }
        
        // 点击删除按钮
        if (e.target.classList.contains('deleteBtn')) {
            if (confirm('确定要删除这个任务吗？')) {
                deleteTodo(todoId);
            }
            return;
        }
        
        // 点击编辑按钮
        if (e.target.classList.contains('editBtn')) {
            editTodo(todoId);
            return;
        }
    };

    // 处理搜索输入
    const handleSearch = () => {
        renderTodoList();
    };

    // 事件监听器
    addBtn.addEventListener('click', addTodo);
    todoList.addEventListener('click', updateTodo);
    searchBox.addEventListener('input', handleSearch);
    clearCompletedBtn.addEventListener('click', () => {
        if (confirm('确定要清空所有已完成的任务吗？')) {
            clearCompletedTodos();
        }
    });

    // 支持回车键添加任务
    inputBox.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    // 初始渲染
    renderTodoList();
});
