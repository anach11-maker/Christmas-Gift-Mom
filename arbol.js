document.addEventListener("DOMContentLoaded", () => {

    // =================================
    // 1. ELEMENTOS HTML
    // =================================

    const canvas = document.getElementById("christmasCanvas");
    const button = document.getElementById("startMagic");
    const message = document.getElementById("magicMessage");

    if (!canvas || !button) {
        console.error("No se encontró el canvas o el botón.");
        return;
    }

    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let rotation = 0;
    let magicStarted = false;
    let lastFirework = 0;

    const lights = [];
    const particles = [];
    const snowflakes = [];

    const colors = [
        "#D8C4AA",
        "#F5E9DC",
        "#C99B83",
        "#8B3035",
        "#B58A55",
        "#78836A"
    ];


    // =================================
    // 2. CONFIGURACIÓN DEL CANVAS
    // =================================

    function resizeCanvas() {

        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        width = rect.width;
        height = rect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);


    // =================================
    // 3. CREAR LAS LUCES DEL ÁRBOL
    // =================================

    for (let i = 0; i < 700; i++) {

        const level = Math.random();
        const angle = Math.random() * Math.PI * 2;

        const radius = level * 145;

        lights.push({

            x: Math.cos(angle) * radius,
            y: level * 340,
            z: Math.sin(angle) * radius,

            size: Math.random() * 2.5 + 1.5,

            phase: Math.random() * Math.PI * 2,

            color: colors[
                Math.floor(Math.random() * colors.length)
            ]

        });
    }


    // =================================
    // 4. CREAR LA GUIRNALDA
    // =================================

    const garland = [];

    for (let i = 0; i < 300; i++) {

        const level = i / 300;
        const angle = level * Math.PI * 14;

        garland.push({

            x: Math.cos(angle) * level * 145,
            y: level * 340,
            z: Math.sin(angle) * level * 145

        });
    }


    // =================================
    // 5. CREAR LA NIEVE
    // =================================

    function createSnow() {

        snowflakes.length = 0;

        for (let i = 0; i < 120; i++) {

            snowflakes.push({

                x: Math.random() * width,
                y: Math.random() * height,

                size: Math.random() * 2.5 + 0.5,

                speed: Math.random() * 1.2 + 0.3,

                opacity: Math.random() * 0.6 + 0.3

            });
        }
    }

    createSnow();


    // =================================
    // 6. DIBUJAR EL ÁRBOL
    // =================================

    function drawTree() {

        rotation += 0.006;

        const centerX = width / 2;
        const centerY = height / 2 - 140;

        // Dibujar las luces

        lights.forEach(light => {

            const x =
                light.x * Math.cos(rotation) -
                light.z * Math.sin(rotation);

            const z =
                light.x * Math.sin(rotation) +
                light.z * Math.cos(rotation);

            const perspective = 400 / (400 + z);

            const screenX = centerX + x * perspective;
            const screenY = centerY + light.y * perspective;

            const brightness =
                0.5 +
                Math.sin(Date.now() * 0.002 + light.phase) * 0.5;

            ctx.globalAlpha = brightness;

            ctx.beginPath();

            ctx.arc(
                screenX,
                screenY,
                light.size * perspective,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = light.color;

            ctx.shadowBlur = 15;
            ctx.shadowColor = light.color;

            ctx.fill();

        });

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;


        // Dibujar la guirnalda

        ctx.beginPath();

        garland.forEach((point, index) => {

            const x =
                point.x * Math.cos(rotation) -
                point.z * Math.sin(rotation);

            const z =
                point.x * Math.sin(rotation) +
                point.z * Math.cos(rotation);

            const perspective = 400 / (400 + z);

            const screenX = centerX + x * perspective;
            const screenY = centerY + point.y * perspective;

            if (index === 0) {

                ctx.moveTo(screenX, screenY);

            } else {

                ctx.lineTo(screenX, screenY);

            }

        });

        ctx.strokeStyle = "#D8C4AA";
        ctx.lineWidth = 2;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#D8C4AA";

        ctx.stroke();

        ctx.shadowBlur = 0;

    }


    // =================================
    // 7. ESTRELLA DEL ÁRBOL
    // =================================

    function drawStar() {

        const x = width / 2;
        const y = height / 2 - 155;

        ctx.save();

        ctx.translate(x, y);

        ctx.rotate(Date.now() * 0.0003);

        ctx.beginPath();

        for (let i = 0; i < 10; i++) {

            const radius = i % 2 === 0 ? 24 : 10;

            const angle =
                i * Math.PI / 5 - Math.PI / 2;

            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius;

            if (i === 0) {

                ctx.moveTo(px, py);

            } else {

                ctx.lineTo(px, py);

            }

        }

        ctx.closePath();

        ctx.fillStyle = "#F5E9DC";

        ctx.shadowColor = "#D8C4AA";
        ctx.shadowBlur = 35;

        ctx.fill();

        ctx.restore();

    }


    // =================================
    // 8. FUEGOS ARTIFICIALES
    // =================================

    function createFirework(x, y) {

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        for (let i = 0; i < 90; i++) {

            const angle = Math.random() * Math.PI * 2;

            const speed = Math.random() * 5 + 1;

            particles.push({

                x: x,
                y: y,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                life: 1,

                color: color,

                size: Math.random() * 2 + 1

            });

        }

    }


    function drawFireworks() {

        for (let i = particles.length - 1; i >= 0; i--) {

            const p = particles[i];

            p.x += p.vx;
            p.y += p.vy;

            p.vx *= 0.98;
            p.vy *= 0.98;

            p.vy += 0.025;

            p.life -= 0.012;

            if (p.life <= 0) {

                particles.splice(i, 1);

                continue;

            }

            ctx.globalAlpha = p.life;

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = p.color;

            ctx.shadowBlur = 15;
            ctx.shadowColor = p.color;

            ctx.fill();

        }

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

    }


    // =================================
    // 9. NIEVE EN MOVIMIENTO
    // =================================

    function drawSnow() {

        snowflakes.forEach(snow => {

            snow.y += snow.speed;

            snow.x += Math.sin(snow.y * 0.01) * 0.5;

            if (snow.y > height) {

                snow.y = 0;

                snow.x = Math.random() * width;

            }

            if (snow.x > width) {
                snow.x = 0;
            }

            if (snow.x < 0) {
                snow.x = width;
            }

            ctx.globalAlpha = snow.opacity;

            ctx.beginPath();

            ctx.arc(
                snow.x,
                snow.y,
                snow.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#F5E9DC";

            ctx.fill();

        });

        ctx.globalAlpha = 1;

    }


    // =================================
    // 10. ANIMACIÓN PRINCIPAL
    // =================================

    function animate(timestamp) {

        ctx.clearRect(0, 0, width, height);

        drawSnow();

        drawTree();

        drawStar();

        if (magicStarted) {

            drawFireworks();

            if (timestamp - lastFirework > 850) {

                const x = Math.random() * width;

                const y = Math.random() * height * 0.65;

                createFirework(x, y);

                lastFirework = timestamp;

            }

        }

        requestAnimationFrame(animate);

    }


    // =================================
    // 11. BOTÓN DE INICIO
    // =================================

    button.addEventListener("click", function () {

        if (magicStarted) return;

        magicStarted = true;

        button.textContent = "✨ La magia ha comenzado ✨";

        if (message) {

            message.textContent =
                "Porque contigo, hasta los momentos más pequeños brillan.";

        }

        // Primeros fuegos artificiales inmediatos

        createFirework(width * 0.25, height * 0.3);

        createFirework(width * 0.75, height * 0.25);

        createFirework(width * 0.5, height * 0.15);

    });


    // =================================
    // 12. INICIAR TODO
    // =================================

    animate(0);

    console.log("✨ Navidad Mágica está funcionando.");

});


// =================================
// ÚLTIMO REGALO: CARTA ANIMADA
// =================================

const openGiftButton = document.getElementById("openGift");

const giftBox = document.querySelector(".gift-box");

const letter = document.getElementById("letter");

const typedLetter = document.getElementById("typedLetter");

const letterEnding = document.getElementById("letterEnding");

const letterText = `Mi mami preciosa:

¿Pensabas que el regalo terminaba aquí?
¡Pues todavía hay una sorpresa esperándote!

Quería hacer algo diferente este año, así que preparé una pequeña búsqueda del tesoro para ti.

No será necesario ir muy lejos, solamente seguir las pistas y dejarte sorprender.

PRIMERA PISTA ✧

Tu sorpresa esta donde pones los zapatos.

SEGUNDA PISTA ✧

Ese lugar esta hecho de madera.

ÚLTIMA PISTA ✧

Escondite perfecto para evitar a Sulley jeje.

Espero que disfrutes esta pequeña aventura tanto como yo disfruté preparándola.

Te amo infinitamente y espero que sigamos creando miles de recuerdos juntas.

`;

let typingInterval;


// Abrir regalo

openGiftButton.addEventListener("click", () => {

    giftBox.classList.add("open");

    openGiftButton.textContent = "💗 Tu sorpresa está aquí...";

    openGiftButton.disabled = true;

    setTimeout(() => {

        letter.classList.add("show");

        letter.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        startTyping();

    }, 1200);

});


// Escribir carta

function startTyping() {

    let index = 0;

    typingInterval = setInterval(() => {

        typedLetter.textContent += letterText.charAt(index);

        index++;

        if (index >= letterText.length) {

            clearInterval(typingInterval);

            letterEnding.classList.add("show");

        }

    }, 35);

}