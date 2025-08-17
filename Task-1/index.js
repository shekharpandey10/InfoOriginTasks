let gameState = {
            cards: [],
            flippedCards: [],
            matchedPairs: 0,
            totalPairs: 0,
            moves: 0,
            gameStarted: false,
            startTime: null,
            timerInterval: null
        };

        function showMessage(text, type) {
            const messageArea = document.getElementById('messageArea');
            messageArea.innerHTML = `<div class="message ${type}">${text}</div>`;
            setTimeout(() => {
                messageArea.innerHTML = '';
            }, 3000);
        }

        function validateInput() {
            const cardCount = parseInt(document.getElementById('cardCount').value);
            
            if (isNaN(cardCount)) {
                showMessage('Please enter a valid number!', 'error');
                return false;
            }
            
            if (cardCount < 4 || cardCount > 100) {
                showMessage('Number of cards must be between 4 and 100!', 'error');
                return false;
            }
            
            if (cardCount % 2 !== 0) {
                showMessage('Number of cards must be even!', 'error');
                return false;
            }
            
            return true;
        }

        function generateCardValues(totalCards) {
            const pairs = totalCards / 2;
            const values = [];
            
            const usedValues = new Set();
            
            for (let i = 0; i < pairs; i++) {
                let value;
                do {
                    value = Math.floor(Math.random() * 100) + 1;
                } while (usedValues.has(value));
                
                usedValues.add(value);
                values.push(value, value);
            }
            
            for (let i = values.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [values[i], values[j]] = [values[j], values[i]];
            }
            
            return values;
        }

        function createGameBoard(cardValues) {
            const gameBoard = document.getElementById('gameBoard');
            gameBoard.innerHTML = '';
            
            const totalCards = cardValues.length;
            const columns = Math.ceil(Math.sqrt(totalCards));
            gameBoard.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
            
            cardValues.forEach((value, index) => {
                const card = document.createElement('div');
                card.className = 'card';
                card.dataset.value = value;
                card.dataset.index = index;
                
                const cardBack = document.createElement('div');
                cardBack.className = 'card-face card-back';
                cardBack.textContent = '?';
                
                const cardFront = document.createElement('div');
                cardFront.className = 'card-face card-front';
                cardFront.textContent = value;
                
                card.appendChild(cardBack);
                card.appendChild(cardFront);
                card.addEventListener('click', () => flipCard(index));
                
                gameBoard.appendChild(card);
            });
        }

        function flipCard(index) {
            if (!gameState.gameStarted) return;
            
            const card = document.querySelector(`[data-index="${index}"]`);
            
            if (card.classList.contains('flipped') || 
                card.classList.contains('matched') || 
                gameState.flippedCards.length >= 2) {
                return;
            }
            
            card.classList.add('flipped');
            gameState.flippedCards.push({
                index: index,
                value: parseInt(card.dataset.value),
                element: card
            });
            
            if (gameState.flippedCards.length === 2) {
                gameState.moves++;
                document.getElementById('moveCount').textContent = gameState.moves;
                
                setTimeout(() => {
                    checkMatch();
                }, 1000);
            }
        }

        function checkMatch() {
            const [card1, card2] = gameState.flippedCards;
            
            if (card1.value === card2.value) {
                card1.element.classList.add('matched');
                card2.element.classList.add('matched');
                card1.element.classList.remove('flipped');
                card2.element.classList.remove('flipped');
                
                gameState.matchedPairs++;
                document.getElementById('matchCount').textContent = gameState.matchedPairs;
                
                if (gameState.matchedPairs === gameState.totalPairs) {
                    endGame();
                }
            } else {
                card1.element.classList.remove('flipped');
                card2.element.classList.remove('flipped');
            }
            
            gameState.flippedCards = [];
        }

        function startTimer() {
            gameState.startTime = Date.now();
            gameState.timerInterval = setInterval(updateTimer, 1000);
        }

        function updateTimer() {
            const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const seconds = (elapsed % 60).toString().padStart(2, '0');
            document.getElementById('timeCount').textContent = `${minutes}:${seconds}`;
        }

        function startGame() {
            if (!validateInput()) return;
            
            const cardCount = parseInt(document.getElementById('cardCount').value);
            gameState.totalPairs = cardCount / 2;
            gameState.matchedPairs = 0;
            gameState.moves = 0;
            gameState.flippedCards = [];
            gameState.gameStarted = true;
            
            const cardValues = generateCardValues(cardCount);
            gameState.cards = cardValues;
            
            document.getElementById('setupSection').classList.add('hidden');
            document.getElementById('gameArea').classList.remove('hidden');
            document.getElementById('totalPairs').textContent = gameState.totalPairs;
            document.getElementById('matchCount').textContent = '0';
            document.getElementById('moveCount').textContent = '0';
            
            createGameBoard(cardValues);
            
            startTimer();
            
            showMessage(`Game started! Find ${gameState.totalPairs} matching pairs.`, 'success');
        }

        function endGame() {
            gameState.gameStarted = false;
            clearInterval(gameState.timerInterval);
            
            const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            
            showMessage(
                `🎉 Congratulations! You completed the game in ${gameState.moves} moves and ${minutes}:${seconds.toString().padStart(2, '0')}!`, 
                'success'
            );
        }

        function resetGame() {
            clearInterval(gameState.timerInterval);
            gameState = {
                cards: [],
                flippedCards: [],
                matchedPairs: 0,
                totalPairs: 0,
                moves: 0,
                gameStarted: false,
                startTime: null,
                timerInterval: null
            };
            
            document.getElementById('setupSection').classList.remove('hidden');
            document.getElementById('gameArea').classList.add('hidden');
            document.getElementById('messageArea').innerHTML = '';
        }