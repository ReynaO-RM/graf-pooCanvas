// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

class Ball {
    constructor(x, y, radius, speedX, speedY, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = speedX;
        this.speedY = speedY;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Colisión con la parte superior e inferior
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.speedY = -this.speedY;
        }
    }

    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.speedX = -this.speedX; // Cambia dirección al resetear
    }
}

class Paddle {
    constructor(x, y, width, height, isPlayerControlled = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isPlayerControlled = isPlayerControlled;
        this.speed = 5;
    }

    draw(color, sumLarge) {
        ctx.fillStyle = color;
        ctx.fillRect(this.x, this.y, this.width, this.height + sumLarge);
    }

    move(direction, sumLarge) {
        if (direction === 'up' && this.y > 0) {
            this.y -= this.speed;
        } else if (direction === 'down' && this.y + this.height + sumLarge < canvas.height) {
            this.y += this.speed;
        }
    }

    autoMove(ball) {
        if (ball.y < this.y + this.height / 2) {
            this.y -= this.speed;
        } else if (ball.y > this.y + this.height / 2) {
            this.y += this.speed;
        }
    }
}

class Game {
    constructor() {
        this.balls = [
            new Ball(canvas.width / 2, canvas.height / 2, 15, 4, 4, 'white'),
            new Ball(canvas.width / 2, canvas.height / 2, 25, 3, 3, 'hotpink'),
            new Ball(canvas.width / 2, canvas.height / 2, 10, 2, 2, 'gold'),
            new Ball(canvas.width / 2, canvas.height / 2, 20, 1, 1, 'deepskyblue'),
            new Ball(canvas.width / 2, canvas.height / 2, 30, 4, 2, 'limegreen'),
            new Ball(canvas.width / 2, canvas.height / 2, 18, 2, 4, 'violet'),
            new Ball(canvas.width / 2, canvas.height / 2, 12, 5, 3, 'orange')
        ];

        this.paddle1 = new Paddle(0, canvas.height / 2 - 50, 10, 100, true); 
        this.paddle2 = new Paddle(canvas.width - 10, canvas.height / 2 - 50, 10, 100); 
        this.keys = {}; 
    }

    draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Dibujar todas las pelotas
        this.balls.forEach(ball => ball.draw());

        this.paddle1.draw('green', 100);
        this.paddle2.draw('red', 0);
    }

    update() {
        // Mover todas las pelotas
        this.balls.forEach(ball => {
            ball.move();

            // Colisión con paddle 1
            if (ball.x - ball.radius <= this.paddle1.x + this.paddle1.width &&
                ball.y >= this.paddle1.y && ball.y <= this.paddle1.y + this.paddle1.height + 50) {
                ball.speedX = -ball.speedX;
            }

            // Colisión con paddle 2
            if (ball.x + ball.radius >= this.paddle2.x &&
                ball.y >= this.paddle2.y && ball.y <= this.paddle2.y + this.paddle2.height) {
                ball.speedX = -ball.speedX;
            }

            // Si sale de la pantalla → resetear
            if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
                ball.reset();
            }
        });

        // Movimiento jugador
        if (this.keys['ArrowUp']) {
            this.paddle1.move('up', 50);
        }
        if (this.keys['ArrowDown']) {
            this.paddle1.move('down', 50);
        }

        // Movimiento automático paddle2 (sigue a la primera pelota)
        this.paddle2.autoMove(this.balls[0]);
    }

    handleInput() {
        window.addEventListener('keydown', (event) => {
            this.keys[event.key] = true;
        });
        window.addEventListener('keyup', (event) => {
            this.keys[event.key] = false;
        });
    }

    run() {
        this.handleInput();
        const gameLoop = () => {
            this.update();
            this.draw();
            requestAnimationFrame(gameLoop);
        };
        gameLoop();
    }
}

const game = new Game();
game.run();
