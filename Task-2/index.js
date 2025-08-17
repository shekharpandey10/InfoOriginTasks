
        let seatData = {
            rows: 0,
            columns: 0,
            totalSeats: 0,
            seats: [],
            bookedCount: 0,
            blockedIndices: new Set()
        };

        function showMessage(text, type) {
            const messageArea = document.getElementById('messageArea');
            messageArea.innerHTML = `<div class="message ${type}">${text}</div>`;
            setTimeout(() => {
                messageArea.innerHTML = '';
            }, 4000);
        }

        function validateInputs() {
            const matrixInput = document.getElementById('matrixInput').value.trim();
            const blockedSeatsInput = document.getElementById('blockedSeats').value;

            const matrixRegex = /^\d+\*\d+$/;
            if (!matrixRegex.test(matrixInput)) {
                showMessage('Matrix input must be in format: rows*columns (e.g., 5*8)', 'error');
                return false;
            }

            const [rows, columns] = matrixInput.split('*').map(num => parseInt(num));
            
            if (rows <= 0 || columns <= 0) {
                showMessage('Rows and columns must be positive numbers!', 'error');
                return false;
            }

            if (rows > 20 || columns > 20) {
                showMessage('Maximum 20 rows and 20 columns allowed for better display!', 'error');
                return false;
            }

            const totalSeats = rows * columns;
            const blockedCount = parseInt(blockedSeatsInput);

            if (isNaN(blockedCount) || blockedCount < 0) {
                showMessage('Number of blocked seats must be a non-negative number!', 'error');
                return false;
            }

            if (blockedCount > totalSeats) {
                showMessage('Number of blocked seats cannot exceed total seats!', 'error');
                return false;
            }

            return { rows, columns, totalSeats, blockedCount };
        }

        function generateRandomBlockedSeats(totalSeats, blockedCount) {
            const blockedIndices = new Set();
            
            while (blockedIndices.size < blockedCount) {
                const randomIndex = Math.floor(Math.random() * totalSeats);
                blockedIndices.add(randomIndex);
            }
            
            return blockedIndices;
        }

        function createSeatElement(index, isBlocked) {
            const seat = document.createElement('div');
            seat.className = `seat ${isBlocked ? 'blocked' : 'available'}`;
            seat.dataset.index = index;
            seat.textContent = index + 1;
            
            if (!isBlocked) {
                seat.addEventListener('click', () => toggleSeat(index));
            }
            
            return seat;
        }

        function toggleSeat(index) {
            const seatElement = document.querySelector(`[data-index="${index}"]`);
            
            if (seatElement.classList.contains('blocked')) {
                return;
            }
            
            if (seatElement.classList.contains('available')) {
                seatElement.classList.remove('available');
                seatElement.classList.add('booked');
                seatData.bookedCount++;
            } else if (seatElement.classList.contains('booked')) {
                seatElement.classList.remove('booked');
                seatElement.classList.add('available');
                seatData.bookedCount--;
            }
            
            updateStats();
        }

        function updateStats() {
            const availableCount = seatData.totalSeats - seatData.bookedCount - seatData.blockedIndices.size;
            
            document.getElementById('totalSeats').textContent = seatData.totalSeats;
            document.getElementById('availableSeats').textContent = availableCount;
            document.getElementById('bookedSeats').textContent = seatData.bookedCount;
            document.getElementById('blockedSeatsCount').textContent = seatData.blockedIndices.size;
        }

        function generateSeats() {
            const validation = validateInputs();
            if (!validation) return;
            
            const { rows, columns, totalSeats, blockedCount } = validation;
            
            seatData.rows = rows;
            seatData.columns = columns;
            seatData.totalSeats = totalSeats;
            seatData.bookedCount = 0;
            seatData.blockedIndices = generateRandomBlockedSeats(totalSeats, blockedCount);
            
            const seatGrid = document.getElementById('seatGrid');
            seatGrid.innerHTML = '';
            seatGrid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
            
            for (let i = 0; i < totalSeats; i++) {
                const isBlocked = seatData.blockedIndices.has(i);
                const seatElement = createSeatElement(i, isBlocked);
                seatGrid.appendChild(seatElement);
            }
            
            document.getElementById('seatArea').classList.remove('hidden');
            updateStats();
            
            showMessage(
                `Seat layout generated! ${rows} rows × ${columns} columns = ${totalSeats} total seats (${blockedCount} blocked)`, 
                'success'
            );
        }

        function resetBooking() {
            const bookedSeats = document.querySelectorAll('.seat.booked');
            bookedSeats.forEach(seat => {
                seat.classList.remove('booked');
                seat.classList.add('available');
            });
            
            seatData.bookedCount = 0;
            updateStats();
            
            showMessage('All bookings have been reset!', 'success');
        }

        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(() => {
                generateSeats();
            }, 500);
        });

        document.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                const focusedElement = document.activeElement;
                if (focusedElement.id === 'matrixInput' || focusedElement.id === 'blockedSeats') {
                    generateSeats();
                }
            }
        });
   