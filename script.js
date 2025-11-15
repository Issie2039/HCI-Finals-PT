// Navigation
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            navMenu.classList.remove('active');
        } else {
            // If target doesn't exist (like #about, #documentation, #contact), scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
});

// Modal functionality
const modal = document.getElementById('visualization-modal');
const closeModal = document.querySelector('.close-modal');
const visualizationContainer = document.getElementById('visualization-container');

// Open modal when clicking on cards
document.querySelectorAll('.ds-card, .algo-card').forEach(card => {
    card.addEventListener('click', () => {
        const dsType = card.getAttribute('data-ds');
        const algoType = card.getAttribute('data-algo');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Reset animation state
        animationState.isPlaying = false;
        animationState.currentStep = 0;
        playPauseBtn.textContent = 'Play';
        
        if (dsType) {
            initializeDataStructure(dsType);
            // Hide play controls for specific data structures that don't use the play overlay
            if (['linked-list', 'tree', 'stack', 'queue', 'hash-table'].includes(dsType)) {
                playPauseBtn.style.display = 'none';
                stepBtn.style.display = 'none';
                speedSlider.style.display = 'none';
                const speedLabel = document.querySelector('label[for="speed-slider"]');
                if (speedLabel) speedLabel.style.display = 'none';
            } else {
                // Ensure controls are visible for other data structures
                playPauseBtn.style.display = '';
                stepBtn.style.display = '';
                speedSlider.style.display = '';
                const speedLabel = document.querySelector('label[for="speed-slider"]');
                if (speedLabel) speedLabel.style.display = '';
            }
        } else if (algoType) {
            initializeAlgorithm(algoType);
            // Ensure controls are visible for algorithms
            playPauseBtn.style.display = '';
            stepBtn.style.display = '';
            speedSlider.style.display = '';
            const speedLabel = document.querySelector('label[for="speed-slider"]');
            if (speedLabel) speedLabel.style.display = '';
            // Create play overlay for algorithms (csvitools style)
            createPlayOverlay();
        }
    });
});

closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    stopAnimation();
    // Restore play controls visibility when closing modal
    playPauseBtn.style.display = '';
    stepBtn.style.display = '';
    speedSlider.style.display = '';
    const speedLabel = document.querySelector('label[for="speed-slider"]');
    if (speedLabel) speedLabel.style.display = '';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        stopAnimation();
        // Restore play controls visibility when clicking outside to close
        playPauseBtn.style.display = '';
        stepBtn.style.display = '';
        speedSlider.style.display = '';
        const speedLabel = document.querySelector('label[for="speed-slider"]');
        if (speedLabel) speedLabel.style.display = '';
    }
});

// Animation state
let animationState = {
    isPlaying: false,
    currentStep: 0,
    steps: [],
    speed: 5,
    intervalId: null
};

// Control buttons
const playPauseBtn = document.getElementById('play-pause-btn');
const resetBtn = document.getElementById('reset-btn');
const stepBtn = document.getElementById('step-btn');
const speedSlider = document.getElementById('speed-slider');

playPauseBtn.addEventListener('click', () => {
    // Hide play overlay if visible
    const overlay = visualizationContainer.querySelector('.play-overlay');
    if (overlay && !overlay.classList.contains('hidden')) {
        overlay.classList.add('hidden');
    }
    
    if (animationState.isPlaying) {
        pauseAnimation();
    } else {
        playAnimation();
    }
});

resetBtn.addEventListener('click', () => {
    resetAnimation();
    // Hide play overlay if visible
    const overlay = visualizationContainer.querySelector('.play-overlay');
    if (overlay && !overlay.classList.contains('hidden')) {
        overlay.classList.add('hidden');
    }
});

stepBtn.addEventListener('click', () => {
    // Hide play overlay if visible
    const overlay = visualizationContainer.querySelector('.play-overlay');
    if (overlay && !overlay.classList.contains('hidden')) {
        overlay.classList.add('hidden');
    }
    stepAnimation();
});

speedSlider.addEventListener('input', (e) => {
    animationState.speed = parseInt(e.target.value);
    if (animationState.isPlaying) {
        pauseAnimation();
        playAnimation();
    }
});

function playAnimation() {
    if (animationState.currentStep >= animationState.steps.length) {
        resetAnimation();
    }
    animationState.isPlaying = true;
    playPauseBtn.textContent = 'Pause';
    
    const delay = 1100 - (animationState.speed * 100);
    animationState.intervalId = setInterval(() => {
        if (animationState.currentStep >= animationState.steps.length) {
            pauseAnimation();
            return;
        }
        stepAnimation();
    }, delay);
}

function pauseAnimation() {
    animationState.isPlaying = false;
    playPauseBtn.textContent = 'Play';
    if (animationState.intervalId) {
        clearInterval(animationState.intervalId);
        animationState.intervalId = null;
    }
}

function stopAnimation() {
    pauseAnimation();
    animationState.currentStep = 0;
    animationState.steps = [];
    animationState.resetCallback = null;
}

// Create play overlay button (csvitools style)
function createPlayOverlay() {
    // Remove existing overlay if any
    const existingOverlay = visualizationContainer.querySelector('.play-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }
    
    // Only create overlay if there are animation steps
    if (animationState.steps.length === 0) {
        return;
    }
    
    // Use setTimeout to ensure visualization is rendered first
    setTimeout(() => {
        const overlay = document.createElement('div');
        overlay.className = 'play-overlay';
        
        const playButton = document.createElement('div');
        playButton.className = 'play-button-large';
        overlay.appendChild(playButton);
        
        overlay.addEventListener('click', () => {
            overlay.classList.add('hidden');
            // Auto-start animation when play button is clicked (csvitools style)
            setTimeout(() => {
                playAnimation();
            }, 300);
        });
        
        visualizationContainer.appendChild(overlay);
    }, 100);
}

// Update reset to show play overlay again
function resetAnimation() {
    pauseAnimation();
    animationState.currentStep = 0;
    if (animationState.resetCallback) {
        animationState.resetCallback();
    }
    // Show play overlay again after reset (only for algorithms with steps)
    if (animationState.steps.length > 0) {
        createPlayOverlay();
    }
}

function stepAnimation() {
    if (animationState.currentStep < animationState.steps.length) {
        const step = animationState.steps[animationState.currentStep];
        if (step.callback) {
            step.callback();
        }
        animationState.currentStep++;
    } else {
        pauseAnimation();
    }
}

// Data Structure Visualizations

function initializeDataStructure(type) {
    visualizationContainer.innerHTML = '';
    animationState.steps = [];
    animationState.currentStep = 0;
    animationState.isPlaying = false;
    
    switch(type) {
        case 'linked-list':
            createLinkedListVisualization();
            break;
        case 'tree':
            createTreeVisualization();
            break;
        case 'graph':
            createGraphVisualization();
            break;
        case 'stack':
            createStackVisualization();
            break;
        case 'queue':
            createQueueVisualization();
            break;
        case 'hash-table':
            createHashTableVisualization();
            break;
    }
    
    // Ensure no play overlay is created for data structures (except hash-table which has animations)
    if (type !== 'hash-table') {
        // Remove any existing overlay
        const existingOverlay = visualizationContainer.querySelector('.play-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }
    }
}

function createLinkedListVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Linked List Visualization';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const listContainer = document.createElement('div');
    listContainer.id = 'linked-list-container';
    listContainer.style.cssText = 'display: flex; align-items: center; gap: 20px; flex-wrap: wrap; justify-content: center; min-height: 200px; width: 100%; max-width: 100%;';
    container.appendChild(listContainer);
    
    const controls = document.createElement('div');
    controls.style.cssText = 'margin-top: 2rem; display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;';
    
    const insertBtn = document.createElement('button');
    insertBtn.textContent = 'Insert (5)';
    insertBtn.className = 'control-btn';
    insertBtn.onclick = () => insertLinkedListNode(5);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'control-btn';
    deleteBtn.onclick = () => deleteLinkedListNode();
    
    controls.appendChild(insertBtn);
    controls.appendChild(deleteBtn);
    container.appendChild(controls);
    
    addExplainButton(container, 'linked-list');
    
    visualizationContainer.appendChild(container);
    
    let nodes = [1, 2, 3, 4];
    renderLinkedList(nodes);
    
    function renderLinkedList(nodeValues) {
        listContainer.innerHTML = '';
        nodeValues.forEach((val, idx) => {
            const node = document.createElement('div');
            node.className = 'linked-list-node';
            node.style.cssText = `
                display: flex;
                align-items: center;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 10px;
                font-weight: bold;
                font-size: 1.2rem;
                box-shadow: 0 4px 10px rgba(0,0,0,0.2);
                transition: all 0.3s ease;
            `;
            node.textContent = val;
            
            if (idx < nodeValues.length - 1) {
                const arrow = document.createElement('div');
                arrow.textContent = '→';
                arrow.style.cssText = 'font-size: 2rem; color: #cbd5e1; margin: 0 10px;';
                listContainer.appendChild(node);
                listContainer.appendChild(arrow);
            } else {
                listContainer.appendChild(node);
            }
        });
        
        const nullNode = document.createElement('div');
        nullNode.textContent = 'NULL';
        nullNode.style.cssText = 'color: #cbd5e1; font-size: 1.2rem; margin-left: 10px;';
        listContainer.appendChild(nullNode);
    }
    
    function insertLinkedListNode(value) {
        nodes.push(value);
        renderLinkedList(nodes);
        animateInsert();
    }
    
    function deleteLinkedListNode() {
        if (nodes.length > 0) {
            nodes.pop();
            renderLinkedList(nodes);
            animateDelete();
        }
    }
    
    function animateInsert() {
        const nodeElements = listContainer.querySelectorAll('.linked-list-node');
        if (nodeElements.length > 0) {
            const lastNode = nodeElements[nodeElements.length - 1];
            lastNode.style.transform = 'scale(0)';
            setTimeout(() => {
                lastNode.style.transition = 'transform 0.5s ease';
                lastNode.style.transform = 'scale(1)';
            }, 10);
        }
    }
    
    function animateDelete() {
        listContainer.style.opacity = '0.5';
        setTimeout(() => {
            listContainer.style.transition = 'opacity 0.3s ease';
            listContainer.style.opacity = '1';
        }, 300);
    }
    
    animationState.resetCallback = () => {
        nodes = [1, 2, 3, 4];
        renderLinkedList(nodes);
    };
    
    // Clear animation steps for linked list (no play button needed)
    animationState.steps = [];
}

function createTreeVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Binary Tree Visualization';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const treeContainer = document.createElement('div');
    treeContainer.id = 'tree-container';
    treeContainer.style.cssText = 'min-height: 400px; width: 100%; display: flex; justify-content: center; align-items: center;';
    container.appendChild(treeContainer);
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', 'auto');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'background: var(--bg-dark); border-radius: 10px; max-width: 100%; height: auto;';
    treeContainer.appendChild(svg);
    
    addExplainButton(container, 'tree');

    visualizationContainer.appendChild(container);
    
    // Binary tree structure
    const tree = {
        value: 10,
        left: { value: 5, left: { value: 3 }, right: { value: 7 } },
        right: { value: 15, left: { value: 12 }, right: { value: 20 } }
    };
    
    renderTree(svg, tree, 400, 50, 150);
    
    // No animation steps for tree (no play button needed)
    animationState.steps = [];
    
    animationState.resetCallback = () => {
        svg.innerHTML = '';
        renderTree(svg, tree, 400, 50, 150);
        animationState.steps = [];
        animationState.currentStep = 0;
    };
    
    function renderTree(svg, node, x, y, offset) {
        if (!node) return;
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', 25);
        circle.setAttribute('class', 'node');
        circle.setAttribute('data-value', node.value);
        circle.setAttribute('fill', '#6366f1');
        circle.setAttribute('stroke', 'white');
        circle.setAttribute('stroke-width', '2');
        svg.appendChild(circle);
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', 'white');
        text.setAttribute('font-size', '16');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('data-value', node.value);
        text.textContent = node.value;
        svg.appendChild(text);
        
        if (node.left) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x);
            line.setAttribute('y1', y + 25);
            line.setAttribute('x2', x - offset);
            line.setAttribute('y2', y + 100);
            line.setAttribute('stroke', '#cbd5e1');
            line.setAttribute('stroke-width', '2');
            svg.insertBefore(line, circle);
            renderTree(svg, node.left, x - offset, y + 100, offset * 0.6);
        }
        
        if (node.right) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x);
            line.setAttribute('y1', y + 25);
            line.setAttribute('x2', x + offset);
            line.setAttribute('y2', y + 100);
            line.setAttribute('stroke', '#cbd5e1');
            line.setAttribute('stroke-width', '2');
            svg.insertBefore(line, circle);
            renderTree(svg, node.right, x + offset, y + 100, offset * 0.6);
        }
    }
    
    animationState.resetCallback = () => {
        svg.innerHTML = '';
        renderTree(svg, tree, 400, 50, 150);
    };
}

function createGraphVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Graph Visualization';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const graphContainer = document.createElement('div');
    graphContainer.id = 'graph-container';
    graphContainer.style.cssText = 'min-height: 400px; width: 100%; display: flex; justify-content: center; align-items: center;';
    container.appendChild(graphContainer);
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', 'auto');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'background: var(--bg-dark); border-radius: 10px; max-width: 100%; height: auto;';
    graphContainer.appendChild(svg);
    
    addExplainButton(container, 'graph');
    
    visualizationContainer.appendChild(container);
    
    // Graph structure
    const nodes = [
        { id: 'A', x: 200, y: 150 },
        { id: 'B', x: 400, y: 100 },
        { id: 'C', x: 600, y: 150 },
        { id: 'D', x: 300, y: 300 },
        { id: 'E', x: 500, y: 300 }
    ];
    
    const edges = [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
        { from: 'A', to: 'D' },
        { from: 'B', to: 'E' },
        { from: 'C', to: 'E' },
        { from: 'D', to: 'E' }
    ];
    
    const graph = {
        'A': ['B', 'D'],
        'B': ['A', 'C', 'E'],
        'C': ['B', 'E'],
        'D': ['A', 'E'],
        'E': ['B', 'C', 'D']
    };
    
    renderGraph(svg, nodes, edges);
    
    // Create animation steps - simple traversal visualization
    const visited = new Set();
    function traverseGraph(node, parent = null) {
        if (visited.has(node)) return;
        visited.add(node);
        
        if (parent !== null) {
            animationState.steps.push({
                callback: () => {
                    highlightEdge(svg, parent, node);
                }
            });
        }
        
        animationState.steps.push({
            callback: () => {
                highlightNode(svg, node);
            }
        });
        
        graph[node].forEach(neighbor => {
            if (!visited.has(neighbor)) {
                traverseGraph(neighbor, node);
            }
        });
    }
    
    traverseGraph('A');
    
    animationState.resetCallback = () => {
        renderGraph(svg, nodes, edges);
        visited.clear();
        animationState.steps = [];
        traverseGraph('A');
        animationState.currentStep = 0;
    };
}

function createStackVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Stack Visualization (LIFO)';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const stackContainer = document.createElement('div');
    stackContainer.id = 'stack-container';
    stackContainer.style.cssText = 'display: flex; flex-direction: column-reverse; align-items: center; gap: 5px; min-height: 300px; width: 200px; max-width: 100%; border: 2px solid #6366f1; border-radius: 10px; padding: 1rem; background: rgba(99, 102, 241, 0.1);';
    container.appendChild(stackContainer);
    
    const controls = document.createElement('div');
    controls.style.cssText = 'margin-top: 2rem; display: flex; gap: 1rem;';
    
    const pushBtn = document.createElement('button');
    pushBtn.textContent = 'Push';
    pushBtn.className = 'control-btn';
    
    const popBtn = document.createElement('button');
    popBtn.textContent = 'Pop';
    popBtn.className = 'control-btn';
    
    let stack = [1, 2, 3];
    renderStack(stack);
    
    pushBtn.onclick = () => {
        stack.push(stack.length + 1);
        renderStack(stack);
        animatePush();
    };
    
    popBtn.onclick = () => {
        if (stack.length > 0) {
            stack.pop();
            renderStack(stack);
            animatePop();
        }
    };
    
    controls.appendChild(pushBtn);
    controls.appendChild(popBtn);
    container.appendChild(controls);
    
    addExplainButton(container, 'stack');
    
    visualizationContainer.appendChild(container);
    
    function renderStack(stack) {
        stackContainer.innerHTML = '';
        stack.forEach((val, idx) => {
            const element = document.createElement('div');
            element.className = 'stack-element';
            element.style.cssText = `
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 1rem;
                width: 100%;
                text-align: center;
                font-weight: bold;
                font-size: 1.2rem;
                border-radius: 5px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                transition: all 0.3s ease;
            `;
            element.textContent = val;
            stackContainer.appendChild(element);
        });
    }
    
    function animatePush() {
        const elements = stackContainer.querySelectorAll('.stack-element');
        if (elements.length > 0) {
            const lastElement = elements[elements.length - 1];
            lastElement.style.transform = 'translateY(-50px)';
            lastElement.style.opacity = '0';
            setTimeout(() => {
                lastElement.style.transition = 'all 0.5s ease';
                lastElement.style.transform = 'translateY(0)';
                lastElement.style.opacity = '1';
            }, 10);
        }
    }
    
    function animatePop() {
        stackContainer.style.opacity = '0.7';
        setTimeout(() => {
            stackContainer.style.transition = 'opacity 0.3s ease';
            stackContainer.style.opacity = '1';
        }, 300);
    }
    
    animationState.resetCallback = () => {
        stack = [1, 2, 3];
        renderStack(stack);
    };
    
    // Clear animation steps for stack (no play button needed)
    animationState.steps = [];
}

function createQueueVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Queue Visualization (FIFO)';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const queueContainer = document.createElement('div');
    queueContainer.id = 'queue-container';
    queueContainer.style.cssText = 'display: flex; align-items: center; gap: 10px; min-height: 150px; padding: 1rem; background: rgba(99, 102, 241, 0.1); border-radius: 10px; border: 2px solid #6366f1; flex-wrap: wrap; width: 100%; max-width: 100%;';
    container.appendChild(queueContainer);
    
    const controls = document.createElement('div');
    controls.style.cssText = 'margin-top: 2rem; display: flex; gap: 1rem;';
    
    const enqueueBtn = document.createElement('button');
    enqueueBtn.textContent = 'Enqueue';
    enqueueBtn.className = 'control-btn';
    
    const dequeueBtn = document.createElement('button');
    dequeueBtn.textContent = 'Dequeue';
    dequeueBtn.className = 'control-btn';
    
    let queue = [1, 2, 3];
    renderQueue(queue);
    
    enqueueBtn.onclick = () => {
        queue.push(queue.length + 1);
        renderQueue(queue);
        animateEnqueue();
    };
    
    dequeueBtn.onclick = () => {
        if (queue.length > 0) {
            queue.shift();
            renderQueue(queue);
            animateDequeue();
        }
    };
    
    controls.appendChild(enqueueBtn);
    controls.appendChild(dequeueBtn);
    container.appendChild(controls);
    
    addExplainButton(container, 'queue');
    
    visualizationContainer.appendChild(container);
    
    function renderQueue(queue) {
        queueContainer.innerHTML = '';
        queue.forEach((val) => {
            const element = document.createElement('div');
            element.className = 'queue-element';
            element.style.cssText = `
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 1rem 1.5rem;
                text-align: center;
                font-weight: bold;
                font-size: 1.2rem;
                border-radius: 5px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                transition: all 0.3s ease;
            `;
            element.textContent = val;
            queueContainer.appendChild(element);
        });
    }
    
    function animateEnqueue() {
        const elements = queueContainer.querySelectorAll('.queue-element');
        if (elements.length > 0) {
            const lastElement = elements[elements.length - 1];
            lastElement.style.transform = 'translateX(-50px)';
            lastElement.style.opacity = '0';
            setTimeout(() => {
                lastElement.style.transition = 'all 0.5s ease';
                lastElement.style.transform = 'translateX(0)';
                lastElement.style.opacity = '1';
            }, 10);
        }
    }
    
    function animateDequeue() {
        queueContainer.style.opacity = '0.7';
        setTimeout(() => {
            queueContainer.style.transition = 'opacity 0.3s ease';
            queueContainer.style.opacity = '1';
        }, 300);
    }
    
    animationState.resetCallback = () => {
        queue = [1, 2, 3];
        renderQueue(queue);
    };
    
    // Clear animation steps for queue (no play button needed)
    animationState.steps = [];
}

function createHashTableVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Hash Table Visualization';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const hashContainer = document.createElement('div');
    hashContainer.id = 'hash-container';
    hashContainer.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 10px; width: 100%; max-width: 600px;';
    container.appendChild(hashContainer);
    
    visualizationContainer.appendChild(container);
    
    let hashTable = Array(5).fill(null);
    const originalTable = Array(5).fill(null);
    
    // Hash function: key % tableSize
    function hashFunction(key, tableSize) {
        return key % tableSize;
    }
    
    function renderHashTable(table) {
        hashContainer.innerHTML = '';
        table.forEach((value, index) => {
            const cell = document.createElement('div');
            cell.className = 'hash-cell';
            cell.dataset.index = index;
            cell.style.cssText = `
                background: ${value ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'rgba(99, 102, 241, 0.1)'};
                color: white;
                padding: 1.5rem;
                text-align: center;
                border-radius: 10px;
                border: 2px solid #6366f1;
                min-height: 80px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                transition: all 0.3s ease;
            `;
            
            const indexLabel = document.createElement('div');
            indexLabel.textContent = `Index ${index}`;
            indexLabel.style.cssText = 'font-size: 0.8rem; color: #cbd5e1; margin-bottom: 0.5rem;';
            cell.appendChild(indexLabel);
            
            const valueLabel = document.createElement('div');
            valueLabel.className = 'hash-value';
            valueLabel.textContent = value || 'Empty';
            valueLabel.style.cssText = 'font-size: 1.2rem; font-weight: bold;';
            cell.appendChild(valueLabel);
            
            hashContainer.appendChild(cell);
        });
    }
    
    // Initialize with empty table
    renderHashTable(hashTable);
    
    // Create animation steps to demonstrate hashing flow
    function generateHashTableSteps() {
        animationState.steps = [];
        
        // Step 1: Show hash function explanation
        animationState.steps.push({
            callback: () => {
                // Highlight all cells to show we're starting
                const cells = hashContainer.querySelectorAll('.hash-cell');
                cells.forEach(cell => {
                    cell.style.border = '2px solid #6366f1';
                    cell.style.boxShadow = 'none';
                });
            }
        });
        
        // Insert key 10
        const key1 = 10;
        const index1 = hashFunction(key1, 5);
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                cells.forEach(cell => {
                    cell.style.border = '2px solid #6366f1';
                    cell.style.boxShadow = 'none';
                });
            }
        });
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                if (cells[index1]) {
                    cells[index1].style.border = '3px solid #fbbf24';
                    cells[index1].style.boxShadow = '0 0 20px rgba(251, 191, 36, 0.6)';
                }
            }
        });
        animationState.steps.push({
            callback: () => {
                hashTable[index1] = key1;
                renderHashTable(hashTable);
                const cells = hashContainer.querySelectorAll('.hash-cell');
                if (cells[index1]) {
                    cells[index1].style.border = '3px solid #10b981';
                    cells[index1].style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.6)';
                }
            }
        });
        
        // Insert key 22
        const key2 = 22;
        const index2 = hashFunction(key2, 5);
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                cells.forEach(cell => {
                    cell.style.border = '2px solid #6366f1';
                    cell.style.boxShadow = 'none';
                });
            }
        });
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                if (cells[index2]) {
                    cells[index2].style.border = '3px solid #fbbf24';
                    cells[index2].style.boxShadow = '0 0 20px rgba(251, 191, 36, 0.6)';
                }
            }
        });
        animationState.steps.push({
            callback: () => {
                hashTable[index2] = key2;
                renderHashTable(hashTable);
                const cells = hashContainer.querySelectorAll('.hash-cell');
                if (cells[index2]) {
                    cells[index2].style.border = '3px solid #10b981';
                    cells[index2].style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.6)';
                }
            }
        });
        
        // Insert key 14
        const key3 = 14;
        const index3 = hashFunction(key3, 5);
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                cells.forEach(cell => {
                    cell.style.border = '2px solid #6366f1';
                    cell.style.boxShadow = 'none';
                });
            }
        });
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                if (cells[index3]) {
                    cells[index3].style.border = '3px solid #fbbf24';
                    cells[index3].style.boxShadow = '0 0 20px rgba(251, 191, 36, 0.6)';
                }
            }
        });
        animationState.steps.push({
            callback: () => {
                hashTable[index3] = key3;
                renderHashTable(hashTable);
                const cells = hashContainer.querySelectorAll('.hash-cell');
                if (cells[index3]) {
                    cells[index3].style.border = '3px solid #10b981';
                    cells[index3].style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.6)';
                }
            }
        });
        
        // Final step: Reset all highlights
        animationState.steps.push({
            callback: () => {
                const cells = hashContainer.querySelectorAll('.hash-cell');
                cells.forEach(cell => {
                    cell.style.border = '2px solid #6366f1';
                    cell.style.boxShadow = 'none';
                });
            }
        });
    }
    
    // Generate initial animation steps
    generateHashTableSteps();
    
    // Create play overlay for hash table since it has animation steps
    // Use setTimeout to ensure DOM is ready
    setTimeout(() => {
        createPlayOverlay();
    }, 150);
    
    animationState.resetCallback = () => {
        hashTable = Array(5).fill(null);
        renderHashTable(hashTable);
        generateHashTableSteps();
        animationState.currentStep = 0;
        // Show play overlay again after reset
        setTimeout(() => {
            createPlayOverlay();
        }, 150);
    };
    
    addExplainButton(container, 'hash-table');
}

// Algorithm Visualizations

function initializeAlgorithm(type) {
    visualizationContainer.innerHTML = '';
    animationState.steps = [];
    animationState.currentStep = 0;
    
    switch(type) {
        case 'bubble-sort':
            createBubbleSortVisualization();
            break;
        case 'quick-sort':
            createQuickSortVisualization();
            break;
        case 'merge-sort':
            createMergeSortVisualization();
            break;
        case 'dfs':
            createDFSVisualization();
            break;
        case 'bfs':
            createBFSVisualization();
            break;
        case 'dijkstra':
            createDijkstraVisualization();
            break;
    }
}

function createBubbleSortVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Bubble Sort Algorithm';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const arrayContainer = document.createElement('div');
    arrayContainer.className = 'array-container';
    arrayContainer.id = 'bubble-sort-array';
    container.appendChild(arrayContainer);
    
    addExplainButton(container, 'bubble-sort');
    
    visualizationContainer.appendChild(container);
    
    let array = [64, 34, 25, 12, 22, 11, 90];
    let originalArray = [...array];
    renderArray(arrayContainer, array);
    
    // Generate animation steps
    generateBubbleSortSteps(array);
    
    animationState.resetCallback = () => {
        array = [...originalArray];
        renderArray(arrayContainer, array);
        generateBubbleSortSteps(array);
        animationState.currentStep = 0;
    };
    
    function generateBubbleSortSteps(arr) {
        animationState.steps = [];
        const n = arr.length;
        const arrCopy = [...arr];
        
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                animationState.steps.push({
                    callback: () => {
                        highlightElements(arrayContainer, j, j + 1, 'comparing');
                    }
                });
                
                if (arrCopy[j] > arrCopy[j + 1]) {
                    [arrCopy[j], arrCopy[j + 1]] = [arrCopy[j + 1], arrCopy[j]];
                    animationState.steps.push({
                        callback: () => {
                            swapElements(arrayContainer, j, j + 1);
                            const temp = array[j];
                            array[j] = array[j + 1];
                            array[j + 1] = temp;
                        }
                    });
                }
            }
            animationState.steps.push({
                callback: () => {
                    markSorted(arrayContainer, n - i - 1);
                }
            });
        }
        animationState.steps.push({
            callback: () => {
                markSorted(arrayContainer, 0);
            }
        });
    }
}

function createQuickSortVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Quick Sort Algorithm';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const arrayContainer = document.createElement('div');
    arrayContainer.className = 'array-container';
    arrayContainer.id = 'quick-sort-array';
    container.appendChild(arrayContainer);
    
    addExplainButton(container, 'quick-sort');
    
    visualizationContainer.appendChild(container);
    
    let array = [64, 34, 25, 12];
    let originalArray = [...array];
    renderArray(arrayContainer, array);
    
    animationState.resetCallback = () => {
        array = [...originalArray];
        renderArray(arrayContainer, array);
        animationState.steps = [];
        generateQuickSortSteps(0, array.length - 1);
        
        // Mark all as sorted at the end
        animationState.steps.push({
            callback: () => {
                for (let i = 0; i < array.length; i++) {
                    const elements = arrayContainer.querySelectorAll('.array-element');
                    if (elements[i]) {
                        elements[i].classList.add('sorted');
                    }
                }
            }
        });
        animationState.currentStep = 0;
    };
    
    function generateQuickSortSteps(low, high) {
        if (low < high) {
            const pivotIndex = partition(low, high);
            generateQuickSortSteps(low, pivotIndex - 1);
            generateQuickSortSteps(pivotIndex + 1, high);
        } else if (low === high) {
            // Mark single element as sorted
            animationState.steps.push({
                callback: () => {
                    const elements = arrayContainer.querySelectorAll('.array-element');
                    if (elements[low]) {
                        elements[low].classList.add('sorted');
                    }
                }
            });
        }
    }
    
    function partition(low, high) {
        const pivot = array[high];
        let i = low - 1;
        
        for (let j = low; j < high; j++) {
            const stepJ = j;
            const stepHigh = high;
            animationState.steps.push({
                callback: () => {
                    highlightElements(arrayContainer, stepJ, stepHigh, 'comparing');
                }
            });
            
            if (array[j] < pivot) {
                i++;
                const stepI = i;
                const stepJ = j;
                // Only animate and perform a swap if the indices are different
                if (stepI !== stepJ) {
                    // Perform swap immediately to maintain correct array state for recursive calls
                    const temp = array[stepI];
                    array[stepI] = array[stepJ];
                    array[stepJ] = temp;
                    
                    animationState.steps.push({
                        callback: () => {
                            swapElements(arrayContainer, stepI, stepJ);
                        }
                    });
                } else {
                    // If indices are equal, mark element as placed (no visual swap)
                    animationState.steps.push({
                        callback: () => {
                            const elements = arrayContainer.querySelectorAll('.array-element');
                            if (elements[stepI]) elements[stepI].classList.add('sorted');
                        }
                    });
                }
            }
        }
        
        const stepI = i + 1;
        const stepHigh = high;
        // Only swap pivot into place if it's not already there
        if (stepI !== stepHigh) {
            // Perform swap immediately to maintain correct array state for recursive calls
            const temp = array[stepI];
            array[stepI] = array[stepHigh];
            array[stepHigh] = temp;
            
            animationState.steps.push({
                callback: () => {
                    swapElements(arrayContainer, stepI, stepHigh);
                    // Mark pivot as sorted
                    const elements = arrayContainer.querySelectorAll('.array-element');
                    if (elements[stepI]) {
                        elements[stepI].classList.add('sorted');
                    }
                }
            });
        } else {
            // Pivot is already in correct place; just mark it sorted
            animationState.steps.push({
                callback: () => {
                    const elements = arrayContainer.querySelectorAll('.array-element');
                    if (elements[stepI]) {
                        elements[stepI].classList.add('sorted');
                    }
                }
            });
        }
        
        return i + 1;
    }
    
    generateQuickSortSteps(0, array.length - 1);
    
    // Mark all as sorted at the end
    animationState.steps.push({
        callback: () => {
            for (let i = 0; i < array.length; i++) {
                const elements = arrayContainer.querySelectorAll('.array-element');
                if (elements[i]) {
                    elements[i].classList.add('sorted');
                }
            }
        }
    });
}

function createMergeSortVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Merge Sort Algorithm';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const arrayContainer = document.createElement('div');
    arrayContainer.className = 'array-container';
    arrayContainer.id = 'merge-sort-array';
    container.appendChild(arrayContainer);
    
    addExplainButton(container, 'merge-sort');
    
    visualizationContainer.appendChild(container);
    
    let array = [64, 34, 25, 12];
    let originalArray = [...array];
    renderArray(arrayContainer, array);
    
    // Simplified merge sort visualization
    generateMergeSortSteps(array);
    
    animationState.resetCallback = () => {
        array = [...originalArray];
        renderArray(arrayContainer, array);
        animationState.steps = [];
        generateMergeSortSteps(array);
        animationState.currentStep = 0;
    };
    
    function generateMergeSortSteps(arr) {
        animationState.steps = [];
        
        // Merge sort implementation with proper step-by-step visualization
        function mergeSort(left, right) {
            if (left < right) {
                const mid = Math.floor((left + right) / 2);
                
                // Recursively sort left and right halves
                mergeSort(left, mid);
                mergeSort(mid + 1, right);
                
                // Merge the sorted halves
                merge(left, mid, right);
            }
        }
        
        function merge(left, mid, right) {
            // Create temporary arrays for left and right subarrays
            // Capture the array state at the time of merge call
            const leftArray = [];
            const rightArray = [];
            
            for (let idx = left; idx <= mid; idx++) {
                leftArray.push(array[idx]);
            }
            for (let idx = mid + 1; idx <= right; idx++) {
                rightArray.push(array[idx]);
            }
            
            let i = 0; // Index in leftArray
            let j = 0; // Index in rightArray
            let k = left; // Index in merged array
            
            // Perform the merge operation immediately to maintain correct array state
            // Build animation steps to show the process
            while (i < leftArray.length && j < rightArray.length) {
                const stepI = left + i;
                const stepJ = mid + 1 + j;
                const stepK = k;
                
                animationState.steps.push({
                    callback: () => {
                        highlightElements(arrayContainer, stepI, stepJ, 'comparing');
                    }
                });
                
                if (leftArray[i] <= rightArray[j]) {
                    const val = leftArray[i];
                    // Update array immediately
                    array[stepK] = val;
                    
                    animationState.steps.push({
                        callback: () => {
                            renderArray(arrayContainer, array);
                            highlightElements(arrayContainer, stepK, -1, 'sorted');
                        }
                    });
                    i++;
                } else {
                    const val = rightArray[j];
                    // Update array immediately
                    array[stepK] = val;
                    
                    animationState.steps.push({
                        callback: () => {
                            renderArray(arrayContainer, array);
                            highlightElements(arrayContainer, stepK, -1, 'sorted');
                        }
                    });
                    j++;
                }
                k++;
            }
            
            // Copy remaining elements from leftArray
            while (i < leftArray.length) {
                const stepK = k;
                const val = leftArray[i];
                // Update array immediately
                array[stepK] = val;
                
                animationState.steps.push({
                    callback: () => {
                        renderArray(arrayContainer, array);
                        highlightElements(arrayContainer, stepK, -1, 'sorted');
                    }
                });
                i++;
                k++;
            }
            
            // Copy remaining elements from rightArray
            while (j < rightArray.length) {
                const stepK = k;
                const val = rightArray[j];
                // Update array immediately
                array[stepK] = val;
                
                animationState.steps.push({
                    callback: () => {
                        renderArray(arrayContainer, array);
                        highlightElements(arrayContainer, stepK, -1, 'sorted');
                    }
                });
                j++;
                k++;
            }
        }
        
        mergeSort(0, arr.length - 1);
        
        // Mark all as sorted at the end
        animationState.steps.push({
            callback: () => {
                for (let i = 0; i < array.length; i++) {
                    const elements = arrayContainer.querySelectorAll('.array-element');
                    if (elements[i]) {
                        elements[i].classList.add('sorted');
                    }
                }
            }
        });
    }
}

function createDFSVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Depth-First Search (DFS)';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const graphContainer = document.createElement('div');
    graphContainer.id = 'dfs-container';
    graphContainer.style.cssText = 'min-height: 400px; width: 100%; display: flex; justify-content: center; align-items: center;';
    container.appendChild(graphContainer);
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', 'auto');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'background: var(--bg-dark); border-radius: 10px; max-width: 100%; height: auto;';
    graphContainer.appendChild(svg);
    
    addExplainButton(container, 'dfs');
    
    visualizationContainer.appendChild(container);
    
    const nodes = [
        { id: 'A', x: 200, y: 150 },
        { id: 'B', x: 400, y: 100 },
        { id: 'C', x: 600, y: 150 },
        { id: 'D', x: 300, y: 300 },
        { id: 'E', x: 500, y: 300 }
    ];
    
    const edges = [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
        { from: 'A', to: 'D' },
        { from: 'B', to: 'E' },
        { from: 'C', to: 'E' },
        { from: 'D', to: 'E' }
    ];
    
    const graph = {
        'A': ['B', 'D'],
        'B': ['A', 'C', 'E'],
        'C': ['B', 'E'],
        'D': ['A', 'E'],
        'E': ['B', 'C', 'D']
    };
    
    renderGraph(svg, nodes, edges);
    
    // Generate DFS steps
    const visited = new Set();
    let previousNode = null;
    
    function dfs(node, parent = null) {
        visited.add(node);
        
        // Highlight edge from parent to current node
        if (parent !== null) {
            animationState.steps.push({
                callback: () => {
                    highlightEdge(svg, parent, node);
                }
            });
        }
        
        // Highlight current node
        animationState.steps.push({
            callback: () => {
                highlightNode(svg, node);
            }
        });
        
        graph[node].forEach(neighbor => {
            if (!visited.has(neighbor)) {
                dfs(neighbor, node);
            }
        });
    }
    
    dfs('A');
    
    animationState.resetCallback = () => {
        renderGraph(svg, nodes, edges);
        visited.clear();
        animationState.steps = [];
        previousNode = null;
        dfs('A');
        animationState.currentStep = 0;
    };
}

function createBFSVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = 'Breadth-First Search (BFS)';
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const graphContainer = document.createElement('div');
    graphContainer.id = 'bfs-container';
    graphContainer.style.cssText = 'min-height: 400px; width: 100%; display: flex; justify-content: center; align-items: center;';
    container.appendChild(graphContainer);
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', 'auto');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'background: var(--bg-dark); border-radius: 10px; max-width: 100%; height: auto;';
    graphContainer.appendChild(svg);
    
    addExplainButton(container, 'bfs');
    
    visualizationContainer.appendChild(container);
    
    const nodes = [
        { id: 'A', x: 200, y: 150 },
        { id: 'B', x: 400, y: 100 },
        { id: 'C', x: 600, y: 150 },
        { id: 'D', x: 300, y: 300 },
        { id: 'E', x: 500, y: 300 }
    ];
    
    const edges = [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
        { from: 'A', to: 'D' },
        { from: 'B', to: 'E' },
        { from: 'C', to: 'E' },
        { from: 'D', to: 'E' }
    ];
    
    const graph = {
        'A': ['B', 'D'],
        'B': ['A', 'C', 'E'],
        'C': ['B', 'E'],
        'D': ['A', 'E'],
        'E': ['B', 'C', 'D']
    };
    
    renderGraph(svg, nodes, edges);
    
    // Generate BFS steps
    const visited = new Set();
    const queue = [{ node: 'A', parent: null }];
    visited.add('A');
    
    while (queue.length > 0) {
        const { node, parent } = queue.shift();
        
        // Highlight edge from parent to current node
        if (parent !== null) {
            animationState.steps.push({
                callback: () => {
                    highlightEdge(svg, parent, node);
                }
            });
        }
        
        // Highlight current node
        animationState.steps.push({
            callback: () => {
                highlightNode(svg, node);
            }
        });
        
        graph[node].forEach(neighbor => {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push({ node: neighbor, parent: node });
            }
        });
    }
    
    animationState.resetCallback = () => {
        renderGraph(svg, nodes, edges);
        visited.clear();
        animationState.steps = [];
        const resetQueue = [{ node: 'A', parent: null }];
        visited.add('A');
        while (resetQueue.length > 0) {
            const { node, parent } = resetQueue.shift();
            
            if (parent !== null) {
                animationState.steps.push({
                    callback: () => {
                        highlightEdge(svg, parent, node);
                    }
                });
            }
            
            animationState.steps.push({
                callback: () => {
                    highlightNode(svg, node);
                }
            });
            
            graph[node].forEach(neighbor => {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    resetQueue.push({ node: neighbor, parent: node });
                }
            });
        }
        animationState.currentStep = 0;
    };
}

function createDijkstraVisualization() {
    const container = document.createElement('div');
    container.className = 'visualization';
    container.style.cssText = 'display: flex; flex-direction: column; align-items: center; padding: 2rem; width: 100%;';
    
    const title = document.createElement('h2');
    title.textContent = "Dijkstra's Algorithm";
    title.style.cssText = 'margin-bottom: 2rem; text-align: center; width: 100%;';
    container.appendChild(title);
    
    const graphContainer = document.createElement('div');
    graphContainer.id = 'dijkstra-container';
    graphContainer.style.cssText = 'min-height: 400px; width: 100%; display: flex; justify-content: center; align-items: center;';
    container.appendChild(graphContainer);
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', 'auto');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.style.cssText = 'background: var(--bg-dark); border-radius: 10px; max-width: 100%; height: auto;';
    graphContainer.appendChild(svg);
    
    addExplainButton(container, 'dijkstra');
    
    visualizationContainer.appendChild(container);
    
    const nodes = [
        { id: 'A', x: 200, y: 150 },
        { id: 'B', x: 400, y: 100 },
        { id: 'C', x: 600, y: 150 },
        { id: 'D', x: 300, y: 300 },
        { id: 'E', x: 500, y: 300 }
    ];
    
    const edges = [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
        { from: 'A', to: 'D' },
        { from: 'B', to: 'E' },
        { from: 'C', to: 'E' },
        { from: 'D', to: 'E' }
    ];
    
    const graph = {
        'A': ['B', 'D'],
        'B': ['A', 'C', 'E'],
        'C': ['B', 'E'],
        'D': ['A', 'E'],
        'E': ['B', 'C', 'D']
    };
    
    renderGraph(svg, nodes, edges);
    
    // Simplified Dijkstra's algorithm visualization
    const distances = { 'A': 0, 'B': Infinity, 'C': Infinity, 'D': Infinity, 'E': Infinity };
    const visited = new Set();
    const unvisited = new Set(['A', 'B', 'C', 'D', 'E']);
    
    // Start with node A
    animationState.steps.push({
        callback: () => {
            highlightNode(svg, 'A');
        }
    });
    
    while (unvisited.size > 0) {
        // Find unvisited node with minimum distance
        let minNode = null;
        let minDist = Infinity;
        
        unvisited.forEach(node => {
            if (distances[node] < minDist) {
                minDist = distances[node];
                minNode = node;
            }
        });
        
        if (minNode === null) break;
        
        visited.add(minNode);
        unvisited.delete(minNode);
        
        animationState.steps.push({
            callback: () => {
                highlightNode(svg, minNode);
            }
        });
        
        // Update distances to neighbors
        graph[minNode].forEach(neighbor => {
            if (!visited.has(neighbor)) {
                const newDist = distances[minNode] + 1; // Simplified: all edges have weight 1
                if (newDist < distances[neighbor]) {
                    distances[neighbor] = newDist;
                    animationState.steps.push({
                        callback: () => {
                            highlightEdge(svg, minNode, neighbor);
                        }
                    });
                }
            }
        });
    }
    
    animationState.resetCallback = () => {
        renderGraph(svg, nodes, edges);
        Object.keys(distances).forEach(key => {
            distances[key] = key === 'A' ? 0 : Infinity;
        });
        visited.clear();
        unvisited.clear();
        ['A', 'B', 'C', 'D', 'E'].forEach(n => unvisited.add(n));
        animationState.steps = [];
        
        animationState.steps.push({
            callback: () => {
                highlightNode(svg, 'A');
            }
        });
        
        const resetVisited = new Set();
        const resetUnvisited = new Set(['A', 'B', 'C', 'D', 'E']);
        const resetDistances = { 'A': 0, 'B': Infinity, 'C': Infinity, 'D': Infinity, 'E': Infinity };
        
        while (resetUnvisited.size > 0) {
            let minNode = null;
            let minDist = Infinity;
            
            resetUnvisited.forEach(node => {
                if (resetDistances[node] < minDist) {
                    minDist = resetDistances[node];
                    minNode = node;
                }
            });
            
            if (minNode === null) break;
            
            resetVisited.add(minNode);
            resetUnvisited.delete(minNode);
            
            animationState.steps.push({
                callback: () => {
                    highlightNode(svg, minNode);
                }
            });
            
            graph[minNode].forEach(neighbor => {
                if (!resetVisited.has(neighbor)) {
                    const newDist = resetDistances[minNode] + 1;
                    if (newDist < resetDistances[neighbor]) {
                        resetDistances[neighbor] = newDist;
                        animationState.steps.push({
                            callback: () => {
                                highlightEdge(svg, minNode, neighbor);
                            }
                        });
                    }
                }
            });
        }
        
        animationState.currentStep = 0;
    };
}

// Helper functions
function renderGraph(svg, nodes, edges) {
    svg.innerHTML = '';
    
    // Draw edges
    edges.forEach(edge => {
        const fromNode = nodes.find(n => n.id === edge.from);
        const toNode = nodes.find(n => n.id === edge.to);
        if (fromNode && toNode) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', fromNode.x);
            line.setAttribute('y1', fromNode.y);
            line.setAttribute('x2', toNode.x);
            line.setAttribute('y2', toNode.y);
            line.setAttribute('class', 'edge');
            line.setAttribute('data-from', edge.from);
            line.setAttribute('data-to', edge.to);
            line.setAttribute('stroke', '#cbd5e1');
            line.setAttribute('stroke-width', '2');
            svg.appendChild(line);
        }
    });
    
    // Draw nodes
    nodes.forEach(node => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', node.x);
        circle.setAttribute('cy', node.y);
        circle.setAttribute('r', 30);
        circle.setAttribute('class', 'node');
        circle.setAttribute('data-node-id', node.id);
        circle.setAttribute('fill', '#6366f1');
        circle.setAttribute('stroke', 'white');
        circle.setAttribute('stroke-width', '2');
        svg.appendChild(circle);
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', node.x);
        text.setAttribute('y', node.y + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', 'white');
        text.setAttribute('font-size', '18');
        text.setAttribute('font-weight', 'bold');
        text.textContent = node.id;
        svg.appendChild(text);
    });
}

function renderArray(container, array) {
    container.innerHTML = '';
    array.forEach((val, idx) => {
        const element = document.createElement('div');
        element.className = 'array-element';
        element.textContent = val === -1 ? '' : val;
        element.dataset.index = idx;
        container.appendChild(element);
    });
}

function highlightElements(container, idx1, idx2, className) {
    const elements = container.querySelectorAll('.array-element');
    elements.forEach(el => {
        el.classList.remove('comparing', 'swapping', 'sorted');
    });
    if (idx1 >= 0 && elements[idx1]) {
        elements[idx1].classList.add(className);
    }
    if (idx2 >= 0 && elements[idx2]) {
        elements[idx2].classList.add(className);
    }
}

function swapElements(container, idx1, idx2) {
    const elements = container.querySelectorAll('.array-element');
    if (elements[idx1] && elements[idx2]) {
        const el1 = elements[idx1];
        const el2 = elements[idx2];
        el1.classList.add('swapping');
        el2.classList.add('swapping');
        setTimeout(() => {
            const parent = el1.parentNode;
            const placeholder = document.createElement('div');

            // Swap nodes in DOM so their classes and other attributes move with the value
            parent.replaceChild(placeholder, el1);
            parent.replaceChild(el1, el2);
            parent.replaceChild(el2, placeholder);

            el1.classList.remove('swapping');
            el2.classList.remove('swapping');
        }, 300);
    }
}

function markSorted(container, idx) {
    const elements = container.querySelectorAll('.array-element');
    if (elements[idx]) {
        elements[idx].classList.add('sorted');
    }
}

function highlightNode(svg, nodeId) {
    const circles = svg.querySelectorAll('circle');
    const texts = svg.querySelectorAll('text');
    
    circles.forEach((circle, idx) => {
        const text = texts[idx];
        if (text && text.textContent === nodeId) {
            circle.setAttribute('fill', '#ec4899');
            circle.setAttribute('stroke', '#ec4899');
            circle.setAttribute('stroke-width', '3');
        }
    });
}

function highlightTreeNode(svg, value) {
    // Find circle by data-value attribute
    const circles = svg.querySelectorAll('circle[data-value]');
    circles.forEach(circle => {
        const circleValue = parseInt(circle.getAttribute('data-value'));
        if (circleValue === value) {
            circle.setAttribute('fill', '#ec4899');
            circle.setAttribute('stroke', '#ec4899');
            circle.setAttribute('stroke-width', '3');
        }
    });
}

function highlightEdge(svg, fromNodeId, toNodeId) {
    const edges = svg.querySelectorAll('.edge');
    edges.forEach(edge => {
        const from = edge.getAttribute('data-from');
        const to = edge.getAttribute('data-to');
        if ((from === fromNodeId && to === toNodeId) || (from === toNodeId && to === fromNodeId)) {
            edge.setAttribute('class', 'edge edge-active');
        }
    });
}

// Explanation System
const explanations = {
    // Data Structures
    'linked-list': {
        title: 'Linked List - How It Works',
        content: `
            <h3>Overview</h3>
            <p>A Linked List is a linear data structure where elements are stored in nodes, and each node points to the next node in the sequence.</p>
            
            <h3>Key Concepts</h3>
            <ul>
                <li><strong>Node:</strong> Contains data and a reference (pointer) to the next node</li>
                <li><strong>Head:</strong> The first node in the list</li>
                <li><strong>Tail:</strong> The last node (points to null)</li>
            </ul>
            
            <h3>Operations</h3>
            <ul>
                <li><strong>Insert:</strong> Creates a new node and links it to the list</li>
                <li><strong>Delete:</strong> Removes a node by breaking links and connecting adjacent nodes</li>
                <li><strong>Traverse:</strong> Visit each node by following the pointers</li>
            </ul>
            
            <h3>How It Works</h3>
            <ol>
                <li>Each node stores a value and a pointer to the next node</li>
                <li>Insertion: Create a new node, point it to the current head, update head</li>
                <li>Deletion: Find the node, update the previous node's pointer to skip it</li>
                <li>The list grows and shrinks dynamically</li>
            </ol>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Access: O(n)</li>
                <li>Search: O(n)</li>
                <li>Insert/Delete: O(1) at head, O(n) elsewhere</li>
            </ul>
        `
    },
    'tree': {
        title: 'Binary Tree - How It Works',
        content: `
            <h3>Overview</h3>
            <p>A Binary Tree is a hierarchical data structure where each node has at most two children: left and right.</p>
            
            <h3>Key Concepts</h3>
            <ul>
                <li><strong>Root:</strong> The topmost node</li>
                <li><strong>Leaf:</strong> Nodes with no children</li>
                <li><strong>Parent/Child:</strong> Nodes above/below in the hierarchy</li>
                <li><strong>Subtree:</strong> A tree formed by a node and its descendants</li>
            </ul>
            
            <h3>Traversal Methods</h3>
            <ul>
                <li><strong>Inorder:</strong> Left → Root → Right (gives sorted order in BST)</li>
                <li><strong>Preorder:</strong> Root → Left → Right (useful for copying trees)</li>
                <li><strong>Postorder:</strong> Left → Right → Root (useful for deleting trees)</li>
            </ul>
            
            <h3>How It Works</h3>
            <ol>
                <li>Start from the root node</li>
                <li>Each node can have 0, 1, or 2 children</li>
                <li>Traversal follows a specific order (inorder, preorder, postorder)</li>
                <li>Visited nodes are processed in the traversal sequence</li>
            </ol>
            
            <h3>Applications</h3>
            <ul>
                <li>Expression parsing and evaluation</li>
                <li>Binary Search Trees for fast searching</li>
                <li>Huffman coding</li>
                <li>Hierarchical data representation</li>
            </ul>
        `
    },
    'graph': {
        title: 'Graph - How It Works',
        content: `
            <h3>Overview</h3>
            <p>A Graph is a collection of nodes (vertices) connected by edges. It represents relationships between entities.</p>
            
            <h3>Key Concepts</h3>
            <ul>
                <li><strong>Vertex/Node:</strong> An entity in the graph</li>
                <li><strong>Edge:</strong> Connection between two vertices</li>
                <li><strong>Directed/Undirected:</strong> Edges with or without direction</li>
                <li><strong>Weighted:</strong> Edges with associated values (costs, distances)</li>
            </ul>
            
            <h3>Representations</h3>
            <ul>
                <li><strong>Adjacency List:</strong> Each vertex stores its neighbors</li>
                <li><strong>Adjacency Matrix:</strong> 2D array showing connections</li>
            </ul>
            
            <h3>Common Operations</h3>
            <ul>
                <li><strong>Add Vertex:</strong> Insert a new node</li>
                <li><strong>Add Edge:</strong> Connect two vertices</li>
                <li><strong>Traverse:</strong> Visit all vertices (DFS, BFS)</li>
                <li><strong>Path Finding:</strong> Find route between vertices</li>
            </ul>
            
            <h3>Applications</h3>
            <ul>
                <li>Social networks (friends, followers)</li>
                <li>Maps and navigation</li>
                <li>Web page linking</li>
                <li>Dependency management</li>
            </ul>
        `
    },
    'stack': {
        title: 'Stack - How It Works',
        content: `
            <h3>Overview</h3>
            <p>A Stack is a LIFO (Last In, First Out) data structure where elements are added and removed from the same end (top).</p>
            
            <h3>Key Concepts</h3>
            <ul>
                <li><strong>Top:</strong> The only accessible element</li>
                <li><strong>Push:</strong> Add element to the top</li>
                <li><strong>Pop:</strong> Remove element from the top</li>
                <li><strong>Peek:</strong> View top element without removing</li>
            </ul>
            
            <h3>How It Works</h3>
            <ol>
                <li>Elements are stacked on top of each other</li>
                <li>Push: Adds new element to the top</li>
                <li>Pop: Removes and returns the top element</li>
                <li>Last element added is the first one removed</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Think of a stack of plates: you can only add/remove from the top!</p>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Push: O(1)</li>
                <li>Pop: O(1)</li>
                <li>Peek: O(1)</li>
            </ul>
            
            <h3>Applications</h3>
            <ul>
                <li>Function call management (call stack)</li>
                <li>Expression evaluation</li>
                <li>Undo/Redo operations</li>
                <li>Browser back button</li>
            </ul>
        `
    },
    'queue': {
        title: 'Queue - How It Works',
        content: `
            <h3>Overview</h3>
            <p>A Queue is a FIFO (First In, First Out) data structure where elements are added at the rear and removed from the front.</p>
            
            <h3>Key Concepts</h3>
            <ul>
                <li><strong>Front:</strong> Where elements are removed</li>
                <li><strong>Rear:</strong> Where elements are added</li>
                <li><strong>Enqueue:</strong> Add element to the rear</li>
                <li><strong>Dequeue:</strong> Remove element from the front</li>
            </ul>
            
            <h3>How It Works</h3>
            <ol>
                <li>Elements enter from the rear (back)</li>
                <li>Elements exit from the front</li>
                <li>First element added is the first one removed</li>
                <li>Maintains order of insertion</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Think of a line at a store: first person in line is first served!</p>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Enqueue: O(1)</li>
                <li>Dequeue: O(1)</li>
                <li>Peek: O(1)</li>
            </ul>
            
            <h3>Applications</h3>
            <ul>
                <li>Task scheduling</li>
                <li>Breadth-First Search (BFS)</li>
                <li>Request handling in servers</li>
                <li>Print queue management</li>
            </ul>
        `
    },
    'hash-table': {
        title: 'Hash Table - How It Works',
        content: `
            <h3>Overview</h3>
            <p>A Hash Table stores key-value pairs using a hash function to compute an index into an array of buckets.</p>
            
            <h3>Key Concepts</h3>
            <ul>
                <li><strong>Key:</strong> Unique identifier for the value</li>
                <li><strong>Value:</strong> Data associated with the key</li>
                <li><strong>Hash Function:</strong> Converts key to array index</li>
                <li><strong>Collision:</strong> When two keys hash to the same index</li>
            </ul>
            
            <h3>How It Works</h3>
            <ol>
                <li>Key is passed through a hash function</li>
                <li>Hash function returns an index (bucket location)</li>
                <li>Value is stored at that index</li>
                <li>On retrieval, hash function finds the index quickly</li>
                <li>Collisions are handled using chaining or open addressing</li>
            </ol>
            
            <h3>Collision Resolution</h3>
            <ul>
                <li><strong>Chaining:</strong> Store multiple items in the same bucket (linked list)</li>
                <li><strong>Open Addressing:</strong> Find next available slot</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Average: O(1) for insert, delete, search</li>
                <li>Worst case: O(n) due to collisions</li>
            </ul>
            
            <h3>Applications</h3>
            <ul>
                <li>Database indexing</li>
                <li>Caching (Redis, Memcached)</li>
                <li>Associative arrays</li>
                <li>Symbol tables in compilers</li>
            </ul>
        `
    },
    // Algorithms
    'bubble-sort': {
        title: 'Bubble Sort - How It Works',
        content: `
            <h3>Overview</h3>
            <p>Bubble Sort repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order.</p>
            
            <h3>How It Works</h3>
            <ol>
                <li>Start from the beginning of the array</li>
                <li>Compare each pair of adjacent elements</li>
                <li>If they are in wrong order (larger before smaller), swap them</li>
                <li>Continue until the end of the array</li>
                <li>After each pass, the largest unsorted element "bubbles" to the end</li>
                <li>Repeat for remaining unsorted portion</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Like bubbles rising to the surface, larger elements gradually move to the end in each pass.</p>
            
            <h3>Step-by-Step Example</h3>
            <p><code>[64, 34, 25, 12]</code></p>
            <ul>
                <li>Pass 1: Compare 64-34 (swap) → 34-25 (swap) → 25-12 (swap) → [34, 25, 12, 64]</li>
                <li>Pass 2: Compare 34-25 (swap) → 25-12 (swap) → [25, 12, 34, 64]</li>
                <li>Pass 3: Compare 25-12 (swap) → [12, 25, 34, 64] ✓</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Best case: O(n) - already sorted</li>
                <li>Average case: O(n²)</li>
                <li>Worst case: O(n²)</li>
            </ul>
            
            <h3>Space Complexity</h3>
            <p>O(1) - in-place sorting algorithm</p>
        `
    },
    'quick-sort': {
        title: 'Quick Sort - How It Works',
        content: `
            <h3>Overview</h3>
            <p>Quick Sort is a divide-and-conquer algorithm that picks a pivot element and partitions the array around it.</p>
            
            <h3>How It Works</h3>
            <ol>
                <li><strong>Choose Pivot:</strong> Select an element (usually last) as pivot</li>
                <li><strong>Partition:</strong> Rearrange array so elements less than pivot are on left, greater on right</li>
                <li><strong>Recurse:</strong> Apply Quick Sort to left and right sub-arrays</li>
                <li><strong>Combine:</strong> Pivot is in correct position, arrays are sorted</li>
            </ol>
            
            <h3>Partition Process</h3>
            <ol>
                <li>Set pivot = last element</li>
                <li>Initialize pointer i = low - 1</li>
                <li>For each element from low to high-1:</li>
                <li>If element < pivot: increment i and swap with element at i</li>
                <li>Finally, swap pivot with element at i+1</li>
                <li>Return i+1 as pivot position</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Elements are sorted around pivot: smaller elements move left, larger move right. Then recursively sort each side.</p>
            
            <h3>Example Flow</h3>
            <p><code>[64, 34, 25, 12]</code> with pivot=12</p>
            <ul>
                <li>After partition: [12, 34, 25, 64] - pivot 12 in place</li>
                <li>Sort left (empty) and right [34, 25, 64]</li>
                <li>Recursive sorting continues until sorted</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Best case: O(n log n)</li>
                <li>Average case: O(n log n)</li>
                <li>Worst case: O(n²) - when pivot is always smallest/largest</li>
            </ul>
            
            <h3>Space Complexity</h3>
            <p>O(log n) - recursion stack space</p>
        `
    },
    'merge-sort': {
        title: 'Merge Sort - How It Works',
        content: `
            <h3>Overview</h3>
            <p>Merge Sort divides the array into halves, sorts them recursively, and then merges the sorted halves.</p>
            
            <h3>How It Works</h3>
            <ol>
                <li><strong>Divide:</strong> Split array into two halves</li>
                <li><strong>Conquer:</strong> Recursively sort both halves</li>
                <li><strong>Merge:</strong> Combine two sorted halves into one sorted array</li>
            </ol>
            
            <h3>Merge Process</h3>
            <ol>
                <li>Create temporary arrays for left and right halves</li>
                <li>Compare elements from both arrays</li>
                <li>Take smaller element and place in original array</li>
                <li>Continue until one array is exhausted</li>
                <li>Copy remaining elements from non-empty array</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Array splits into smaller parts (down to single elements), then merges back together in sorted order.</p>
            
            <h3>Example Flow</h3>
            <p><code>[64, 34, 25, 12]</code></p>
            <ul>
                <li>Split: [64, 34] and [25, 12]</li>
                <li>Split further: [64], [34], [25], [12]</li>
                <li>Merge [64] and [34] → [34, 64]</li>
                <li>Merge [25] and [12] → [12, 25]</li>
                <li>Merge [34, 64] and [12, 25] → [12, 25, 34, 64]</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>Best case: O(n log n)</li>
                <li>Average case: O(n log n)</li>
                <li>Worst case: O(n log n) - always divides evenly</li>
            </ul>
            
            <h3>Space Complexity</h3>
            <p>O(n) - requires temporary arrays for merging</p>
        `
    },
    'dfs': {
        title: 'Depth-First Search (DFS) - How It Works',
        content: `
            <h3>Overview</h3>
            <p>DFS explores as far as possible along each branch before backtracking. Uses a stack (recursive or iterative).</p>
            
            <h3>How It Works</h3>
            <ol>
                <li>Start from a source vertex</li>
                <li>Mark current vertex as visited</li>
                <li>Visit an unvisited neighbor</li>
                <li>Recursively apply DFS to that neighbor</li>
                <li>When no unvisited neighbors, backtrack</li>
                <li>Continue until all reachable vertices are visited</li>
            </ol>
            
            <h3>Algorithm Steps</h3>
            <ol>
                <li>Create a visited set (initially empty)</li>
                <li>Pick starting vertex</li>
                <li>For current vertex:</li>
                <li>&nbsp;&nbsp;- Mark as visited</li>
                <li>&nbsp;&nbsp;- For each unvisited neighbor: recursively call DFS</li>
                <li>Continue until stack is empty</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Goes deep into the graph before exploring wide. Like exploring a maze - follow one path as far as possible before trying another.</p>
            
            <h3>Applications</h3>
            <ul>
                <li>Finding connected components</li>
                <li>Detecting cycles</li>
                <li>Topological sorting</li>
                <li>Solving puzzles (mazes, sudoku)</li>
                <li>Finding paths between nodes</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <p>O(V + E) where V = vertices, E = edges</p>
            
            <h3>Space Complexity</h3>
            <p>O(V) - for recursion stack and visited set</p>
        `
    },
    'bfs': {
        title: 'Breadth-First Search (BFS) - How It Works',
        content: `
            <h3>Overview</h3>
            <p>BFS explores all neighbors at the current depth level before moving to the next level. Uses a queue.</p>
            
            <h3>How It Works</h3>
            <ol>
                <li>Start from a source vertex</li>
                <li>Add source to queue and mark as visited</li>
                <li>While queue is not empty:</li>
                <li>&nbsp;&nbsp;- Dequeue a vertex</li>
                <li>&nbsp;&nbsp;- Visit all its unvisited neighbors</li>
                <li>&nbsp;&nbsp;- Add neighbors to queue and mark as visited</li>
                <li>Continue until queue is empty</li>
            </ol>
            
            <h3>Algorithm Steps</h3>
            <ol>
                <li>Create queue and visited set</li>
                <li>Enqueue starting vertex, mark visited</li>
                <li>While queue not empty:</li>
                <li>&nbsp;&nbsp;- Dequeue vertex v</li>
                <li>&nbsp;&nbsp;- For each unvisited neighbor of v:</li>
                <li>&nbsp;&nbsp;&nbsp;&nbsp;- Mark as visited and enqueue</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Explores level by level. First visits all vertices at distance 1, then distance 2, etc. Like ripples in water.</p>
            
            <h3>Key Property</h3>
            <p>BFS finds the shortest path in unweighted graphs (minimum number of edges).</p>
            
            <h3>Applications</h3>
            <ul>
                <li>Shortest path in unweighted graphs</li>
                <li>Level-order tree traversal</li>
                <li>Social network friend suggestions</li>
                <li>Finding connected components</li>
                <li>Web crawling</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <p>O(V + E) where V = vertices, E = edges</p>
            
            <h3>Space Complexity</h3>
            <p>O(V) - for queue and visited set</p>
        `
    },
    'dijkstra': {
        title: "Dijkstra's Algorithm - How It Works",
        content: `
            <h3>Overview</h3>
            <p>Dijkstra's algorithm finds the shortest path from a source vertex to all other vertices in a weighted graph with non-negative weights.</p>
            
            <h3>How It Works</h3>
            <ol>
                <li>Initialize distances: source = 0, all others = infinity</li>
                <li>Create a priority queue with all vertices</li>
                <li>While queue is not empty:</li>
                <li>&nbsp;&nbsp;- Extract vertex with minimum distance</li>
                <li>&nbsp;&nbsp;- For each neighbor of this vertex:</li>
                <li>&nbsp;&nbsp;&nbsp;&nbsp;- Calculate new distance = current + edge weight</li>
                <li>&nbsp;&nbsp;&nbsp;&nbsp;- If new distance < existing distance, update it</li>
                <li>Continue until all vertices are processed</li>
            </ol>
            
            <h3>Algorithm Steps</h3>
            <ol>
                <li>Set distance[source] = 0, all others = ∞</li>
                <li>Add all vertices to priority queue</li>
                <li>While queue not empty:</li>
                <li>&nbsp;&nbsp;- u = vertex with min distance</li>
                <li>&nbsp;&nbsp;- Remove u from queue</li>
                <li>&nbsp;&nbsp;- For each neighbor v of u:</li>
                <li>&nbsp;&nbsp;&nbsp;&nbsp;- alt = distance[u] + weight(u, v)</li>
                <li>&nbsp;&nbsp;&nbsp;&nbsp;- If alt < distance[v]: update distance[v] = alt</li>
            </ol>
            
            <h3>Visual Flow</h3>
            <p>Greedy approach: always picks the closest unvisited vertex. Gradually expands the "frontier" of known shortest distances.</p>
            
            <h3>Key Property</h3>
            <p>Once a vertex is processed (removed from queue), its shortest distance is final. This is why it doesn't work with negative weights.</p>
            
            <h3>Applications</h3>
            <ul>
                <li>GPS navigation systems</li>
                <li>Network routing protocols</li>
                <li>Finding shortest routes on maps</li>
                <li>Social network analysis</li>
                <li>Robotics path planning</li>
            </ul>
            
            <h3>Time Complexity</h3>
            <ul>
                <li>With binary heap: O((V + E) log V)</li>
                <li>With Fibonacci heap: O(E + V log V)</li>
            </ul>
            
            <h3>Space Complexity</h3>
            <p>O(V) - for distance array and priority queue</p>
        `
    }
};

// Create explanation modal
function createExplanationModal() {
    const modal = document.createElement('div');
    modal.id = 'explanation-modal';
    modal.className = 'explanation-modal';
    
    const modalContent = document.createElement('div');
    modalContent.className = 'explanation-modal-content';
    
    const header = document.createElement('div');
    header.className = 'explanation-modal-header';
    
    const title = document.createElement('h2');
    title.id = 'explanation-title';
    title.className = 'explanation-title';
    
    const closeBtn = document.createElement('span');
    closeBtn.className = 'explanation-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.onclick = () => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    };
    
    header.appendChild(title);
    header.appendChild(closeBtn);
    
    const body = document.createElement('div');
    body.id = 'explanation-body';
    body.className = 'explanation-modal-body';
    
    modalContent.appendChild(header);
    modalContent.appendChild(body);
    modal.appendChild(modalContent);
    
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    };
    
    document.body.appendChild(modal);
    return modal;
}

// Initialize explanation modal
let explanationModal = null;
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            explanationModal = createExplanationModal();
        });
    } else {
        // DOM already loaded
        explanationModal = createExplanationModal();
    }
}

// Show explanation
function showExplanation(type) {
    if (!explanationModal) {
        explanationModal = createExplanationModal();
    }
    
    const explanation = explanations[type];
    if (!explanation) {
        console.warn('No explanation found for type:', type);
        return;
    }
    
    document.getElementById('explanation-title').textContent = explanation.title;
    document.getElementById('explanation-body').innerHTML = explanation.content;
    
    explanationModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Add explain button to visualization
function addExplainButton(container, type) {
    const explainBtn = document.createElement('button');
    explainBtn.className = 'explain-btn';
    explainBtn.innerHTML = '📖 How It Works';
    explainBtn.style.cssText = `
        margin-top: 1rem;
        padding: 0.75rem 1.5rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 1rem;
        font-weight: 600;
        transition: all 0.3s ease;
        box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
    `;
    
    explainBtn.onmouseover = () => {
        explainBtn.style.transform = 'translateY(-2px)';
        explainBtn.style.boxShadow = '0 6px 15px rgba(102, 126, 234, 0.4)';
    };
    
    explainBtn.onmouseout = () => {
        explainBtn.style.transform = 'translateY(0)';
        explainBtn.style.boxShadow = '0 4px 10px rgba(102, 126, 234, 0.3)';
    };
    
    explainBtn.onclick = () => {
        showExplanation(type);
    };
    
    container.appendChild(explainBtn);
}

