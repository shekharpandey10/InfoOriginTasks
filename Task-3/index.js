let wallData = {
            heights: [],
            visibleFromLeft: [],
            visibleFromRight: [],
            leftCount: 0,
            rightCount: 0
        };

        function showMessage(text, type) {
            const messageArea = document.getElementById('messageArea');
            messageArea.innerHTML = `<div class="message ${type}">${text}</div>`;
            setTimeout(() => {
                messageArea.innerHTML = '';
            }, 5000);
        }

        function validateInputs() {
            const numWalls = parseInt(document.getElementById('numWalls').value);
            const heightsInput = document.getElementById('wallHeights').value.trim();

            if (isNaN(numWalls) || numWalls < 1) {
                showMessage('Number of walls must be a positive integer!', 'error');
                return false;
            }

            if (numWalls > 50) {
                showMessage('Maximum 50 walls allowed for better visualization!', 'error');
                return false;
            }

            if (!heightsInput) {
                showMessage('Please enter wall heights!', 'error');
                return false;
            }

            const heightStrings = heightsInput.split('#');
            
            if (heightStrings.length !== numWalls) {
                showMessage(`Number of heights (${heightStrings.length}) must match number of walls (${numWalls})!`, 'error');
                return false;
            }

            const heights = [];
            for (let i = 0; i < heightStrings.length; i++) {
                const height = parseFloat(heightStrings[i].trim());
                if (isNaN(height) || height <= 0) {
                    showMessage(`Invalid height at position ${i + 1}. Heights must be positive numbers!`, 'error');
                    return false;
                }
                if (height > 100) {
                    showMessage(`Height at position ${i + 1} is too large. Maximum height is 100!`, 'error');
                    return false;
                }
                heights.push(height);
            }

            return { numWalls, heights };
        }

        function calculateVisibility(heights) {
            const n = heights.length;
            const visibleFromLeft = new Array(n).fill(false);
            const visibleFromRight = new Array(n).fill(false);

            let maxHeightLeft = 0;
            for (let i = 0; i < n; i++) {
                if (heights[i] > maxHeightLeft) {
                    visibleFromLeft[i] = true;
                    maxHeightLeft = heights[i];
                }
            }

            let maxHeightRight = 0;
            for (let i = n - 1; i >= 0; i--) {
                if (heights[i] > maxHeightRight) {
                    visibleFromRight[i] = true;
                    maxHeightRight = heights[i];
                }
            }

            const leftCount = visibleFromLeft.filter(v => v).length;
            const rightCount = visibleFromRight.filter(v => v).length;

            return {
                visibleFromLeft,
                visibleFromRight,
                leftCount,
                rightCount
            };
        }

        function createWallElement(height, index, maxHeight, visibleFromLeft, visibleFromRight) {
            const wall = document.createElement('div');
            wall.className = 'wall';
            
            const heightPercentage = (height / maxHeight) * 100;
            const minHeight = 30;
            const scaledHeight = Math.max(minHeight, (heightPercentage / 100) * 200);
            
            wall.style.height = `${scaledHeight}px`;
            
            if (visibleFromLeft && visibleFromRight) {
                wall.classList.add('visible-both');
            } else if (visibleFromLeft) {
                wall.classList.add('visible-left');
            } else if (visibleFromRight) {
                wall.classList.add('visible-right');
            }
            
            const heightLabel = document.createElement('div');
            heightLabel.className = 'wall-height';
            heightLabel.textContent = height;
            wall.appendChild(heightLabel);
            
            const positionLabel = document.createElement('div');
            positionLabel.className = 'wall-label';
            positionLabel.textContent = index + 1;
            wall.appendChild(positionLabel);
            
            return wall;
        }

        function renderVisualization(heights, visibility) {
            const container = document.getElementById('wallContainer');
            
            container.innerHTML = '';
            
            const axisLabels = document.createElement('div');
            axisLabels.className = 'axis-labels';
            axisLabels.innerHTML = '<span>← Left</span><span>Right →</span>';
            container.appendChild(axisLabels);
            
            const wallRow = document.createElement('div');
            wallRow.className = 'wall-row';
            
            const maxHeight = Math.max(...heights);
            
            heights.forEach((height, index) => {
                const wall = createWallElement(
                    height, 
                    index, 
                    maxHeight, 
                    visibility.visibleFromLeft[index], 
                    visibility.visibleFromRight[index]
                );
                wallRow.appendChild(wall);
            });
            
            container.appendChild(wallRow);
        }

        function updateResults(visibility) {
            document.getElementById('leftVisible').textContent = visibility.leftCount;
            document.getElementById('rightVisible').textContent = visibility.rightCount;
        }

        function generateVisualization() {
            const validation = validateInputs();
            if (!validation) return;
            
            const { numWalls, heights } = validation;
            
            const visibility = calculateVisibility(heights);
            
            wallData = {
                heights,
                ...visibility
            };
            
            renderVisualization(heights, visibility);
            updateResults(visibility);
            
            document.getElementById('visualizationArea').classList.remove('hidden');
            
            showMessage(
                `Visualization generated! ${visibility.leftCount} walls visible from left, ${visibility.rightCount} from right.`,
                'success'
            );
            
            setTimeout(() => {
                const leftWalls = [];
                const rightWalls = [];
                
                heights.forEach((height, index) => {
                    if (visibility.visibleFromLeft[index]) {
                        leftWalls.push(`Wall ${index + 1} (${height})`);
                    }
                    if (visibility.visibleFromRight[index]) {
                        rightWalls.push(`Wall ${index + 1} (${height})`);
                    }
                });
                
                let detailMessage = 'Visibility Details:\n';
                detailMessage += `From Left: ${leftWalls.join(', ') || 'None'}\n`;
                detailMessage += `From Right: ${rightWalls.join(', ') || 'None'}`;
                
                showMessage(detailMessage, 'info');
            }, 2000);
        }

        function clearVisualization() {
            document.getElementById('visualizationArea').classList.add('hidden');
            document.getElementById('messageArea').innerHTML = '';
            
            document.getElementById('numWalls').value = '5';
            document.getElementById('wallHeights').value = '3#5#2#8#1';
            
            wallData = {
                heights: [],
                visibleFromLeft: [],
                visibleFromRight: [],
                leftCount: 0,
                rightCount: 0
            };
            
            showMessage('Visualization cleared!', 'success');
        }

        document.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                const focusedElement = document.activeElement;
                if (focusedElement.id === 'numWalls' || focusedElement.id === 'wallHeights') {
                    generateVisualization();
                }
            }
        });

        document.getElementById('numWalls').addEventListener('input', function() {
            const numWalls = parseInt(this.value);
            if (!isNaN(numWalls) && numWalls > 0 && numWalls <= 10) {
                const exampleHeights = [];
                for (let i = 0; i < numWalls; i++) {
                    exampleHeights.push(Math.floor(Math.random() * 10) + 1);
                }
                document.getElementById('wallHeights').placeholder = exampleHeights.join('#');
            }
        });

        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(() => {
                generateVisualization();
            }, 500);
        });