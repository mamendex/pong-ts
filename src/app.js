(function () {
    "use strict";

    var canvas = document.getElementById("canvas");
    var context = canvas.getContext("2d");
    var overlay = document.getElementById("overlay");
    var overlayKicker = document.getElementById("overlay-kicker");
    var overlayTitle = document.getElementById("overlay-title");
    var overlayCopy = document.getElementById("overlay-copy");
    var startButton = document.getElementById("start-button");
    var playerScore = document.getElementById("player-score");
    var cpuScore = document.getElementById("cpu-score");
    var rallyScore = document.getElementById("rally-score");

    var keys = {};
    var lastFrame = 0;
    var winningScore = 7;
    var state = "menu";
    var serveDelay = 0;
    var rally = 0;
    var flash = 0;

    var player = {
        x: 34,
        y: canvas.height / 2 - 58,
        width: 18,
        height: 116,
        speed: 560,
        score: 0,
        dy: 0
    };

    var cpu = {
        x: canvas.width - 52,
        y: canvas.height / 2 - 58,
        width: 18,
        height: 116,
        speed: 420,
        score: 0,
        dy: 0
    };

    var ball = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: 10,
        vx: 0,
        vy: 0,
        speed: 430,
        maxSpeed: 760,
        trail: []
    };

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function showOverlay(kicker, title, copy, button) {
        overlayKicker.textContent = kicker;
        overlayTitle.textContent = title;
        overlayCopy.textContent = copy;
        startButton.textContent = button;
        overlay.classList.remove("is-hidden");
    }

    function hideOverlay() {
        overlay.classList.add("is-hidden");
    }

    function updateHud() {
        playerScore.textContent = String(player.score);
        cpuScore.textContent = String(cpu.score);
        rallyScore.textContent = String(rally);
    }

    function resetBall(direction) {
        ball.x = canvas.width / 2;
        ball.y = canvas.height / 2;
        ball.speed = 430;
        ball.trail = [];
        ball.vx = direction * ball.speed;
        ball.vy = (Math.random() * 220) - 110;
        serveDelay = 0.8;
    }

    function resetMatch() {
        player.score = 0;
        cpu.score = 0;
        rally = 0;
        player.y = canvas.height / 2 - player.height / 2;
        cpu.y = canvas.height / 2 - cpu.height / 2;
        resetBall(Math.random() > 0.5 ? 1 : -1);
        updateHud();
    }

    function startGame() {
        if (state === "matchOver") {
            resetMatch();
        }
        state = "playing";
        hideOverlay();
    }

    function pauseGame() {
        if (state !== "playing") {
            return;
        }
        state = "paused";
        showOverlay("Paused", "Rally held", "Press P, Esc, or the button to continue.", "Continue");
    }

    function resumeGame() {
        if (state !== "paused") {
            return;
        }
        state = "playing";
        hideOverlay();
    }

    function scorePoint(side) {
        if (side === "player") {
            player.score += 1;
        } else {
            cpu.score += 1;
        }

        rally = 0;
        updateHud();

        if (player.score >= winningScore || cpu.score >= winningScore) {
            state = "matchOver";
            showOverlay(
                "Match complete",
                player.score > cpu.score ? "You win" : "CPU wins",
                "Final score: " + player.score + " - " + cpu.score + ". Press R for a clean rematch.",
                "Play Again"
            );
            return;
        }

        resetBall(side === "player" ? -1 : 1);
    }

    function paddleHit(paddle) {
        var paddleCenter = paddle.y + paddle.height / 2;
        var offset = (ball.y - paddleCenter) / (paddle.height / 2);
        var direction = paddle === player ? 1 : -1;
        ball.speed = Math.min(ball.speed + 34, ball.maxSpeed);
        ball.vx = direction * ball.speed;
        ball.vy = clamp(offset, -1, 1) * 430 + (paddle.dy || 0) * 0.22;
        ball.x = direction > 0 ? paddle.x + paddle.width + ball.radius : paddle.x - ball.radius;
        rally += 1;
        flash = 0.18;
        updateHud();
    }

    function intersects(paddle) {
        return ball.x + ball.radius > paddle.x &&
            ball.x - ball.radius < paddle.x + paddle.width &&
            ball.y + ball.radius > paddle.y &&
            ball.y - ball.radius < paddle.y + paddle.height;
    }

    function updatePlayer(dt) {
        var movement = 0;
        if (keys.ArrowUp || keys.KeyW) {
            movement -= 1;
        }
        if (keys.ArrowDown || keys.KeyS) {
            movement += 1;
        }
        player.dy = movement * player.speed;
        player.y = clamp(player.y + player.dy * dt, 16, canvas.height - player.height - 16);
    }

    function updateCpu(dt) {
        var ballComing = ball.vx > 0;
        var target = ballComing ? ball.y : canvas.height / 2;
        var center = cpu.y + cpu.height / 2;
        var error = Math.sin(performance.now() * 0.002) * 24;
        var delta = target + error - center;
        var move = clamp(delta, -cpu.speed * dt, cpu.speed * dt);
        cpu.dy = move / dt;
        cpu.y = clamp(cpu.y + move, 16, canvas.height - cpu.height - 16);
    }

    function updateBall(dt) {
        if (serveDelay > 0) {
            serveDelay -= dt;
            return;
        }

        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.trail.unshift({ x: ball.x, y: ball.y });
        ball.trail = ball.trail.slice(0, 14);

        if (ball.y - ball.radius <= 14 || ball.y + ball.radius >= canvas.height - 14) {
            ball.y = clamp(ball.y, 14 + ball.radius, canvas.height - 14 - ball.radius);
            ball.vy *= -1;
        }

        if (ball.vx < 0 && intersects(player)) {
            paddleHit(player);
        } else if (ball.vx > 0 && intersects(cpu)) {
            paddleHit(cpu);
        }

        if (ball.x < -ball.radius) {
            scorePoint("cpu");
        } else if (ball.x > canvas.width + ball.radius) {
            scorePoint("player");
        }
    }

    function update(dt) {
        if (state !== "playing") {
            return;
        }
        updatePlayer(dt);
        updateCpu(dt);
        updateBall(dt);
        flash = Math.max(0, flash - dt);
    }

    function drawCourt() {
        var gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, "#07090f");
        gradient.addColorStop(1, "#101522");
        context.fillStyle = gradient;
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.strokeStyle = flash > 0 ? "#ffd166" : "#2f3645";
        context.lineWidth = 3;
        context.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

        context.setLineDash([16, 18]);
        context.beginPath();
        context.moveTo(canvas.width / 2, 24);
        context.lineTo(canvas.width / 2, canvas.height - 24);
        context.strokeStyle = "#303849";
        context.stroke();
        context.setLineDash([]);
    }

    function drawPaddle(paddle, color, glow) {
        context.shadowBlur = 18;
        context.shadowColor = glow;
        context.fillStyle = color;
        context.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
        context.shadowBlur = 0;
    }

    function drawBall() {
        for (var i = ball.trail.length - 1; i >= 0; i -= 1) {
            var point = ball.trail[i];
            var alpha = 1 - i / ball.trail.length;
            context.fillStyle = "rgba(54, 241, 255, " + (alpha * 0.18) + ")";
            context.beginPath();
            context.arc(point.x, point.y, ball.radius * alpha, 0, Math.PI * 2);
            context.fill();
        }

        context.shadowBlur = 22;
        context.shadowColor = "#ffd166";
        context.fillStyle = "#fff4b8";
        context.beginPath();
        context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
    }

    function drawServeCountdown() {
        if (serveDelay <= 0 || state !== "playing") {
            return;
        }
        context.fillStyle = "rgba(255, 255, 255, 0.84)";
        context.font = "700 48px Arial, sans-serif";
        context.textAlign = "center";
        context.fillText(String(Math.ceil(serveDelay)), canvas.width / 2, canvas.height / 2 - 48);
    }

    function render() {
        drawCourt();
        drawPaddle(player, "#36f1ff", "#36f1ff");
        drawPaddle(cpu, "#ff5a6a", "#ff5a6a");
        drawBall();
        drawServeCountdown();
    }

    function frame(timestamp) {
        var dt = Math.min(0.033, (timestamp - lastFrame) / 1000 || 0);
        lastFrame = timestamp;
        update(dt);
        render();
        requestAnimationFrame(frame);
    }

    document.addEventListener("keydown", function (event) {
        keys[event.code] = true;
        if (event.code === "KeyP" || event.code === "Escape") {
            state === "paused" ? resumeGame() : pauseGame();
        }
        if (event.code === "KeyR") {
            resetMatch();
            state = "playing";
            hideOverlay();
        }
        if ((event.code === "Enter" || event.code === "Space") && state !== "playing") {
            state === "paused" ? resumeGame() : startGame();
        }
    });

    document.addEventListener("keyup", function (event) {
        keys[event.code] = false;
    });

    startButton.addEventListener("click", function () {
        state === "paused" ? resumeGame() : startGame();
    });

    resetMatch();
    render();
    requestAnimationFrame(frame);
}());
